// "My Bookings" client portal.
//
// Clients sign in with a 6-digit code sent to their email (no passwords, no
// accounts to create). Their bookings come straight from Square, matched by the
// email on their Square customer profile, so phone bookings show up too.
//
// Sign-in is stateless: the code and the session are HMAC-signed tokens, so no
// new database tables are needed.

import { createHash, createHmac, randomInt, timingSafeEqual, randomBytes } from "crypto";
import type { Express, Request, Response } from "express";
import type { PrismaClient } from "@prisma/client";
import { z, ZodError } from "zod";
import { createSquareClient } from "../services/square.js";
import { resolveSquareAccessToken, resolveSquareLocationId } from "../services/squareAccess.js";
import { sendLoginCodeEmail, sendClientBookingChangeEmail } from "../services/email.js";

// ─── Rules ───────────────────────────────────────────────────────────────────

/** Clients can reschedule, cancel or change the address online until this many hours before. */
export const CUTOFF_HOURS = 48;
const CUTOFF_MS = CUTOFF_HOURS * 60 * 60 * 1000;
const CODE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const ENTRY_CODE_LABEL = "Entry / gate code:";
const ACTIVE_STATUSES = new Set(["ACCEPTED", "PENDING"]);

// ─── Signing ─────────────────────────────────────────────────────────────────

function signingKey(): Buffer | null {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SQUARE_APPLICATION_SECRET;
  if (!secret) return null;
  return createHash("sha256").update(`client-portal:${secret}`).digest();
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString("utf8");

function hmac(key: Buffer, data: string) {
  return createHmac("sha256", key).update(data).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function makeChallenge(key: Buffer, email: string, code: string) {
  const payload = b64(JSON.stringify({ e: email, x: Date.now() + CODE_TTL_MS, n: randomBytes(6).toString("hex") }));
  return `${payload}.${hmac(key, `otp|${payload}|${code}`)}`;
}

function checkChallenge(key: Buffer, challenge: string, email: string, code: string): boolean {
  const [payload, sig] = challenge.split(".");
  if (!payload || !sig) return false;
  try {
    const data = JSON.parse(unb64(payload));
    if (data.e !== email || typeof data.x !== "number" || Date.now() > data.x) return false;
  } catch {
    return false;
  }
  return safeEqual(sig, hmac(key, `otp|${payload}|${code}`));
}

function makeSession(key: Buffer, email: string) {
  const payload = b64(JSON.stringify({ e: email, x: Date.now() + SESSION_TTL_MS }));
  return `${payload}.${hmac(key, `sess|${payload}`)}`;
}

function readSession(req: Request): string | null {
  const key = signingKey();
  const header = req.headers.authorization;
  if (!key || !header?.startsWith("Bearer ")) return null;
  const [payload, sig] = header.slice(7).split(".");
  if (!payload || !sig || !safeEqual(sig, hmac(key, `sess|${payload}`))) return null;
  try {
    const data = JSON.parse(unb64(payload));
    if (typeof data.e !== "string" || typeof data.x !== "number" || Date.now() > data.x) return null;
    return data.e;
  } catch {
    return null;
  }
}

// ─── Rate limits (per server instance) ───────────────────────────────────────

const limits = new Map<string, { count: number; resetAt: number }>();
function limited(bucket: string, max: number, windowMs: number) {
  const now = Date.now();
  const entry = limits.get(bucket);
  if (!entry || now >= entry.resetAt) {
    limits.set(bucket, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

function clientIp(req: Request) {
  const fwd = req.headers["x-forwarded-for"];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  return (first?.split(",")[0].trim() || req.ip || "unknown").toString();
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function toE164(phone: string): string | undefined {
  const d = phone.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  if (d.length > 10) return `+${d}`;
  return undefined;
}

function prettyPhone(phone?: string | null) {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : phone;
}

/** Notes and the entry code share Square's booking note, as two labelled parts. */
function splitNote(note?: string | null) {
  const text = note ?? "";
  const idx = text.lastIndexOf(ENTRY_CODE_LABEL);
  if (idx === -1) return { notes: text.trim(), entryCode: "" };
  return {
    notes: text.slice(0, idx).trim(),
    entryCode: text.slice(idx + ENTRY_CODE_LABEL.length).split("\n")[0].trim(),
  };
}

function joinNote(notes: string, entryCode: string) {
  const parts = [notes.trim()];
  if (entryCode.trim()) parts.push(`${ENTRY_CODE_LABEL} ${entryCode.trim()}`);
  return parts.filter(Boolean).join("\n\n");
}

type Addr = { line1: string; city: string; state: string; zip: string };
const addrText = (a?: Addr | null) =>
  a && a.line1 ? `${a.line1}, ${a.city}${a.state ? `, ${a.state}` : ""} ${a.zip}`.trim() : "";

function squareAddr(a?: any): Addr | null {
  if (!a?.addressLine1) return null;
  return {
    line1: [a.addressLine1, a.addressLine2].filter(Boolean).join(" "),
    city: a.locality ?? "",
    state: a.administrativeDistrictLevel1 ?? "",
    zip: a.postalCode ?? "",
  };
}

function squareError(error: unknown) {
  const errs = (error as any)?.errors;
  return Array.isArray(errs) ? errs.map((e: any) => e?.detail || e?.code).filter(Boolean).join("; ") : "";
}

const durationMs = (b: any, fallbackMin = 120) => {
  const mins = (b?.appointmentSegments ?? []).reduce((s: number, seg: any) => s + Number(seg?.durationMinutes ?? 0), 0);
  return (mins > 0 ? mins : fallbackMin) * 60 * 1000;
};

// ─── Route registration ──────────────────────────────────────────────────────

export function registerAccountRoutes(app: Express, prisma: PrismaClient) {
  const squareReady = (res: Response) => {
    if (process.env.SQUARE_ENABLED !== "true") {
      res.status(503).json({ message: "Online booking management is not available right now. Please call (623) 432-1660." });
      return false;
    }
    return true;
  };

  async function square() {
    const accessToken = await resolveSquareAccessToken();
    const locationId = await resolveSquareLocationId(accessToken);
    return { client: createSquareClient(accessToken), locationId };
  }

  /** Every Square customer profile with this email (people sometimes have duplicates). */
  async function customersFor(client: any, email: string) {
    const found = new Map<string, any>();
    try {
      const resp = await client.customers.search({
        limit: BigInt(100),
        query: { filter: { emailAddress: { fuzzy: email } } },
      });
      for (const c of resp.customers ?? []) {
        if (c.id && normalizeEmail(c.emailAddress ?? "") === email) found.set(c.id, c);
      }
    } catch (error) {
      console.error("[Account] customers.search failed:", error);
    }
    // Website bookings also remember the Square customer id.
    const rows = await prisma.booking.findMany({
      where: { customerEmail: { equals: email, mode: "insensitive" }, customerId: { not: null } },
      select: { customerId: true },
      distinct: ["customerId"],
    });
    for (const r of rows) {
      if (r.customerId && !found.has(r.customerId)) {
        try {
          const c = (await client.customers.get({ customerId: r.customerId })).customer;
          if (c?.id) found.set(c.id, c);
        } catch {
          /* deleted customer, skip */
        }
      }
    }
    return Array.from(found.values());
  }

  /** Square only lists bookings in 31-day windows, so walk the range window by window. */
  async function bookingsFor(client: any, locationId: string, customerIds: string[]) {
    const DAY = 24 * 60 * 60 * 1000;
    const windows: [number, number][] = [];
    for (let start = Date.now() - 120 * DAY; start < Date.now() + 210 * DAY; start += 30 * DAY) {
      windows.push([start, start + 30 * DAY]);
    }
    const all = new Map<string, any>();
    await Promise.all(
      customerIds.flatMap((customerId) =>
        windows.map(async ([min, max]) => {
          try {
            const page = await client.bookings.list({
              customerId,
              locationId,
              startAtMin: new Date(min).toISOString(),
              startAtMax: new Date(max).toISOString(),
              limit: 100,
            });
            for (const b of page.data ?? []) if (b.id) all.set(b.id, b);
          } catch (error) {
            console.error("[Account] bookings.list failed:", squareError(error) || error);
          }
        }),
      ),
    );
    return Array.from(all.values());
  }

  async function serviceNames(client: any, variationIds: string[]) {
    const names = new Map<string, string>();
    if (!variationIds.length) return names;
    try {
      const resp = await client.catalog.batchGet({ objectIds: variationIds, includeRelatedObjects: true });
      const items = new Map<string, string>();
      for (const o of resp.relatedObjects ?? []) if (o.type === "ITEM" && o.id) items.set(o.id, o.itemData?.name ?? "");
      for (const o of resp.objects ?? []) {
        if (o.type !== "ITEM_VARIATION" || !o.id) continue;
        const item = items.get(o.itemVariationData?.itemId ?? "") ?? "";
        const variation = o.itemVariationData?.name ?? "";
        names.set(o.id, item && variation && !/regular/i.test(variation) ? `${item} — ${variation}` : item || variation || "Cleaning");
      }
    } catch (error) {
      console.error("[Account] catalog lookup failed:", error);
    }
    return names;
  }

  /** Load one booking and make sure it belongs to the signed-in client. */
  async function ownedBooking(client: any, email: string, bookingId: string) {
    const booking = (await client.bookings.get({ bookingId })).booking;
    if (!booking?.customerId) return null;
    const customers = await customersFor(client, email);
    const customer = customers.find((c) => c.id === booking.customerId);
    return customer ? { booking, customer } : null;
  }

  function shape(b: any, names: Map<string, string>, customer: any, record: any) {
    const start = b.startAt ? new Date(b.startAt).getTime() : 0;
    const now = Date.now();
    const active = ACTIVE_STATUSES.has(b.status ?? "");
    const insideCutoff = start - now < CUTOFF_MS;
    const segs = b.appointmentSegments ?? [];
    const note = splitNote(b.customerNote || b.sellerNote || record?.notes);
    const address =
      (record?.serviceAddress
        ? { line1: record.serviceAddress, city: record.serviceCity, state: record.serviceState, zip: record.serviceZip }
        : null) ??
      squareAddr(b.address) ??
      squareAddr(customer?.address);
    return {
      id: b.id as string,
      status: (b.status ?? "PENDING") as string,
      startAt: b.startAt as string,
      endAt: new Date(start + durationMs(b)).toISOString(),
      serviceName:
        segs.map((s: any) => names.get(s.serviceVariationId ?? "")).filter(Boolean).join(" + ") || "Cleaning",
      address,
      addressText: addrText(address),
      notes: note.notes,
      entryCode: note.entryCode,
      phone: prettyPhone(customer?.phoneNumber ?? record?.customerPhone),
      upcoming: start > now && active,
      canChange: active && start > now && !insideCutoff && segs.length === 1,
      insideCutoff: active && start > now && insideCutoff,
    };
  }

  // ── Sign in: send code ──
  app.post("/api/account/request-code", async (req, res) => {
    const key = signingKey();
    if (!key) {
      res.status(503).json({ message: "Sign-in isn't set up yet. Please call (623) 432-1660." });
      return;
    }
    try {
      const { email: raw } = z.object({ email: z.string().email().max(200) }).parse(req.body);
      const email = normalizeEmail(raw);
      if (limited(`code-ip:${clientIp(req)}`, 8, 15 * 60 * 1000) || limited(`code-email:${email}`, 4, 15 * 60 * 1000)) {
        res.status(429).json({ message: "Too many codes requested. Please wait a few minutes and try again." });
        return;
      }
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const sent = await sendLoginCodeEmail({ email, code });
      if (!sent) {
        res.status(503).json({ message: "We couldn't send the email right now. Please try again or call (623) 432-1660." });
        return;
      }
      res.json({ challenge: makeChallenge(key, email, code) });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Please enter a valid email address." });
        return;
      }
      console.error("[Account] request-code failed:", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  // ── Sign in: check code ──
  app.post("/api/account/verify-code", async (req, res) => {
    const key = signingKey();
    if (!key) {
      res.status(503).json({ message: "Sign-in isn't set up yet." });
      return;
    }
    try {
      const body = z
        .object({ email: z.string().email(), code: z.string().regex(/^\d{6}$/), challenge: z.string().min(10).max(500) })
        .parse(req.body);
      const email = normalizeEmail(body.email);
      if (limited(`verify-ip:${clientIp(req)}`, 15, 15 * 60 * 1000) || limited(`verify-ch:${body.challenge}`, 5, CODE_TTL_MS)) {
        res.status(429).json({ message: "Too many tries. Please request a new code." });
        return;
      }
      if (!checkChallenge(key, body.challenge, email, body.code)) {
        res.status(401).json({ message: "That code isn't right or has expired." });
        return;
      }
      res.json({ token: makeSession(key, email), email });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Please enter the 6-digit code from your email." });
        return;
      }
      console.error("[Account] verify-code failed:", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  // ── List my bookings ──
  app.get("/api/account/bookings", async (req, res) => {
    const email = readSession(req);
    if (!email) {
      res.status(401).json({ message: "Please sign in again." });
      return;
    }
    if (!squareReady(res)) return;
    try {
      const { client, locationId } = await square();
      const customers = await customersFor(client, email);
      const bookings = customers.length ? await bookingsFor(client, locationId, customers.map((c) => c.id)) : [];
      const names = await serviceNames(
        client,
        Array.from(new Set(bookings.flatMap((b) => (b.appointmentSegments ?? []).map((s: any) => s.serviceVariationId)).filter(Boolean))),
      );
      const records = await prisma.booking.findMany({ where: { squareBookingId: { in: bookings.map((b) => b.id) } } });
      const byId = new Map(records.map((r: any) => [r.squareBookingId, r]));
      const byCustomer = new Map(customers.map((c) => [c.id, c]));
      const shaped = bookings
        .map((b) => shape(b, names, byCustomer.get(b.customerId), byId.get(b.id)))
        .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
      const first = customers[0];
      res.json({
        email,
        name: [first?.givenName, first?.familyName].filter(Boolean).join(" "),
        cutoffHours: CUTOFF_HOURS,
        upcoming: shaped.filter((b) => b.upcoming),
        past: shaped.filter((b) => !b.upcoming).reverse().slice(0, 12),
      });
    } catch (error) {
      console.error("[Account] list bookings failed:", error);
      res.status(500).json({ message: "We couldn't load your bookings. Please try again." });
    }
  });

  // ── Open times for rescheduling ──
  app.get("/api/account/bookings/:id/availability", async (req, res) => {
    const email = readSession(req);
    if (!email) {
      res.status(401).json({ message: "Please sign in again." });
      return;
    }
    if (!squareReady(res)) return;
    try {
      const { from } = z.object({ from: z.string().datetime().optional() }).parse(req.query);
      const { client, locationId } = await square();
      const owned = await ownedBooking(client, email, req.params.id);
      if (!owned) {
        res.status(404).json({ message: "Booking not found." });
        return;
      }
      const seg = owned.booking.appointmentSegments?.[0];
      if (!seg?.serviceVariationId || (owned.booking.appointmentSegments?.length ?? 0) !== 1) {
        res.status(400).json({ message: "Please call us to reschedule this appointment." });
        return;
      }
      const earliest = Date.now() + CUTOFF_MS;
      const startMs = Math.max(earliest, from ? new Date(from).getTime() : 0);
      const endMs = startMs + 28 * 24 * 60 * 60 * 1000;

      const avail = await client.bookings.searchAvailability({
        query: {
          filter: {
            startAtRange: { startAt: new Date(startMs).toISOString(), endAt: new Date(endMs).toISOString() },
            locationId,
            segmentFilters: [{ serviceVariationId: seg.serviceVariationId }],
          },
        },
      });
      const slots = (avail.availabilities ?? []).filter((a: any) => a.startAt && new Date(a.startAt).getTime() >= earliest);

      // Both team members work together, so any other accepted booking blocks the slot.
      let free = slots;
      if (slots.length) {
        const SIX_H = 6 * 60 * 60 * 1000;
        const others: any[] = [];
        const firstMs = new Date(slots[0].startAt!).getTime() - SIX_H;
        const lastMs = new Date(slots[slots.length - 1].startAt!).getTime();
        for (let s = firstMs; s <= lastMs; s += 30 * 24 * 60 * 60 * 1000) {
          const page = await client.bookings.list({
            locationId,
            startAtMin: new Date(s).toISOString(),
            startAtMax: new Date(Math.min(s + 30 * 24 * 60 * 60 * 1000, lastMs + 1)).toISOString(),
            limit: 100,
          });
          others.push(...(page.data ?? []).filter((b: any) => b.status === "ACCEPTED" && b.id !== owned.booking.id));
        }
        free = slots.filter((slot: any) => {
          const s = new Date(slot.startAt).getTime();
          const e = s + Number(slot.appointmentSegments?.[0]?.durationMinutes ?? seg.durationMinutes ?? 120) * 60 * 1000;
          return !others.some((b) => {
            const bs = new Date(b.startAt).getTime();
            return s < bs + durationMs(b) && e > bs;
          });
        });
      }

      res.json({
        slots: free.map((a: any) => ({
          startAt: a.startAt,
          teamMemberId: a.appointmentSegments?.[0]?.teamMemberId ?? seg.teamMemberId ?? null,
        })),
      });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid request." });
        return;
      }
      console.error("[Account] availability failed:", squareError(error) || error);
      res.status(500).json({ message: "We couldn't load open times. Please try again." });
    }
  });

  // ── Reschedule ──
  app.post("/api/account/bookings/:id/reschedule", async (req, res) => {
    const email = readSession(req);
    if (!email) {
      res.status(401).json({ message: "Please sign in again." });
      return;
    }
    if (!squareReady(res)) return;
    try {
      const body = z.object({ startAt: z.string().datetime(), teamMemberId: z.string().min(1).nullable().optional() }).parse(req.body);
      const { client } = await square();
      const owned = await ownedBooking(client, email, req.params.id);
      if (!owned) {
        res.status(404).json({ message: "Booking not found." });
        return;
      }
      const { booking, customer } = owned;
      const now = Date.now();
      if (!ACTIVE_STATUSES.has(booking.status ?? "") || new Date(booking.startAt).getTime() - now < CUTOFF_MS) {
        res.status(400).json({ message: `Changes within ${CUTOFF_HOURS} hours need a call: (623) 432-1660.` });
        return;
      }
      if (new Date(body.startAt).getTime() - now < CUTOFF_MS) {
        res.status(400).json({ message: `Please pick a time at least ${CUTOFF_HOURS} hours away.` });
        return;
      }
      const seg = booking.appointmentSegments?.[0];
      if (!seg || booking.appointmentSegments.length !== 1) {
        res.status(400).json({ message: "Please call us to reschedule this appointment." });
        return;
      }

      const updated = await client.bookings.update({
        bookingId: booking.id,
        idempotencyKey: randomBytes(16).toString("hex"),
        booking: {
          version: booking.version,
          startAt: body.startAt,
          appointmentSegments: [
            {
              teamMemberId: body.teamMemberId || seg.teamMemberId,
              serviceVariationId: seg.serviceVariationId,
              serviceVariationVersion: seg.serviceVariationVersion,
              durationMinutes: seg.durationMinutes,
            },
          ],
        },
      });

      const newStart: string = updated.booking?.startAt ?? body.startAt;
      const record = await prisma.booking.findUnique({ where: { squareBookingId: booking.id } });
      if (record) {
        await prisma.booking.update({
          where: { id: record.id },
          data: { startAt: new Date(newStart), endAt: new Date(new Date(newStart).getTime() + durationMs(booking)) },
        });
      }

      const names = await serviceNames(client, [seg.serviceVariationId]);
      await sendClientBookingChangeEmail({
        action: "rescheduled",
        customerName: [customer.givenName, customer.familyName].filter(Boolean).join(" ") || email,
        customerEmail: email,
        customerPhone: prettyPhone(customer.phoneNumber),
        serviceName: names.get(seg.serviceVariationId) ?? "Cleaning",
        oldStartAt: booking.startAt,
        newStartAt: newStart,
      }).catch(() => false);

      res.json({ success: true, startAt: newStart });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid request." });
        return;
      }
      const detail = squareError(error);
      console.error("[Account] reschedule failed:", detail || error);
      res.status(500).json({ message: "That time couldn't be booked — it may have just been taken. Please pick another." });
    }
  });

  // ── Cancel ──
  app.post("/api/account/bookings/:id/cancel", async (req, res) => {
    const email = readSession(req);
    if (!email) {
      res.status(401).json({ message: "Please sign in again." });
      return;
    }
    if (!squareReady(res)) return;
    try {
      const { client } = await square();
      const owned = await ownedBooking(client, email, req.params.id);
      if (!owned) {
        res.status(404).json({ message: "Booking not found." });
        return;
      }
      const { booking, customer } = owned;
      if (!ACTIVE_STATUSES.has(booking.status ?? "") || new Date(booking.startAt).getTime() - Date.now() < CUTOFF_MS) {
        res.status(400).json({ message: `Cancellations within ${CUTOFF_HOURS} hours need a call: (623) 432-1660.` });
        return;
      }
      await client.bookings.cancel({
        bookingId: booking.id,
        idempotencyKey: randomBytes(16).toString("hex"),
        bookingVersion: booking.version,
      });
      await prisma.booking.updateMany({ where: { squareBookingId: booking.id }, data: { status: "CANCELLED_BY_CUSTOMER" } });

      const varId = booking.appointmentSegments?.[0]?.serviceVariationId;
      const names = await serviceNames(client, varId ? [varId] : []);
      await sendClientBookingChangeEmail({
        action: "cancelled",
        customerName: [customer.givenName, customer.familyName].filter(Boolean).join(" ") || email,
        customerEmail: email,
        customerPhone: prettyPhone(customer.phoneNumber),
        serviceName: (varId && names.get(varId)) || "Cleaning",
        oldStartAt: booking.startAt,
      }).catch(() => false);

      res.json({ success: true });
    } catch (error) {
      console.error("[Account] cancel failed:", squareError(error) || error);
      res.status(500).json({ message: "We couldn't cancel online. Please call (623) 432-1660." });
    }
  });

  // ── Edit details (notes, entry code, phone, address) ──
  app.patch("/api/account/bookings/:id", async (req, res) => {
    const email = readSession(req);
    if (!email) {
      res.status(401).json({ message: "Please sign in again." });
      return;
    }
    if (!squareReady(res)) return;
    try {
      const body = z
        .object({
          notes: z.string().max(1500).optional(),
          entryCode: z.string().max(120).optional(),
          phone: z.string().max(30).optional(),
          address: z
            .object({
              line1: z.string().min(3).max(200),
              city: z.string().min(2).max(100),
              state: z.string().min(2).max(50),
              zip: z.string().regex(/^\d{5}(-\d{4})?$/),
            })
            .optional(),
        })
        .parse(req.body);

      const { client } = await square();
      const owned = await ownedBooking(client, email, req.params.id);
      if (!owned) {
        res.status(404).json({ message: "Booking not found." });
        return;
      }
      const { booking, customer } = owned;
      const start = new Date(booking.startAt).getTime();
      if (!ACTIVE_STATUSES.has(booking.status ?? "") || start < Date.now()) {
        res.status(400).json({ message: "This appointment can't be changed anymore." });
        return;
      }
      const record = await prisma.booking.findUnique({ where: { squareBookingId: booking.id } });
      const changes: { label: string; before: string; after: string }[] = [];

      // Notes + entry code → the booking note your team sees in Square.
      const current = splitNote(booking.customerNote || booking.sellerNote || record?.notes);
      const nextNotes = body.notes ?? current.notes;
      const nextCode = body.entryCode ?? current.entryCode;
      if (nextNotes !== current.notes || nextCode !== current.entryCode) {
        const note = joinNote(nextNotes, nextCode);
        const useSellerNote = !booking.customerNote && !!booking.sellerNote;
        try {
          await client.bookings.update({
            bookingId: booking.id,
            idempotencyKey: randomBytes(16).toString("hex"),
            booking: { version: booking.version, ...(useSellerNote ? { sellerNote: note } : { customerNote: note }) },
          });
        } catch (error) {
          // Some bookings don't allow the customer note to change; fall back to the seller note.
          console.warn("[Account] customerNote update refused, using sellerNote:", squareError(error));
          await client.bookings.update({
            bookingId: booking.id,
            idempotencyKey: randomBytes(16).toString("hex"),
            booking: { version: booking.version, sellerNote: note },
          });
        }
        if (record) await prisma.booking.update({ where: { id: record.id }, data: { notes: note } });
        if (nextNotes !== current.notes) changes.push({ label: "Notes", before: current.notes, after: nextNotes });
        if (nextCode !== current.entryCode) changes.push({ label: "Entry / gate code", before: current.entryCode, after: nextCode });
      }

      // Phone + address → the client's Square profile.
      const customerUpdate: Record<string, unknown> = {};
      if (body.phone !== undefined) {
        const e164 = toE164(body.phone);
        if (!e164) {
          res.status(400).json({ message: "Please enter a valid phone number." });
          return;
        }
        if (e164 !== customer.phoneNumber) {
          customerUpdate.phoneNumber = e164;
          changes.push({ label: "Phone", before: prettyPhone(customer.phoneNumber), after: prettyPhone(e164) });
        }
      }
      if (body.address) {
        if (start - Date.now() < CUTOFF_MS) {
          res.status(400).json({ message: `Address changes within ${CUTOFF_HOURS} hours need a call: (623) 432-1660.` });
          return;
        }
        const before = record?.serviceAddress
          ? addrText({ line1: record.serviceAddress, city: record.serviceCity, state: record.serviceState, zip: record.serviceZip })
          : addrText(squareAddr(customer.address));
        const after = addrText(body.address);
        if (before !== after) {
          customerUpdate.address = {
            addressLine1: body.address.line1,
            locality: body.address.city,
            administrativeDistrictLevel1: body.address.state,
            postalCode: body.address.zip,
            country: "US",
          };
          changes.push({ label: "Service address", before, after });
          if (record) {
            await prisma.booking.update({
              where: { id: record.id },
              data: {
                serviceAddress: body.address.line1,
                serviceCity: body.address.city,
                serviceState: body.address.state,
                serviceZip: body.address.zip,
              },
            });
          }
        }
      }
      if (Object.keys(customerUpdate).length) {
        await client.customers.update({ customerId: customer.id, version: customer.version, ...customerUpdate });
        if (customerUpdate.phoneNumber && record) {
          await prisma.booking.update({ where: { id: record.id }, data: { customerPhone: body.phone } });
        }
      }

      if (changes.length) {
        const varId = booking.appointmentSegments?.[0]?.serviceVariationId;
        const names = await serviceNames(client, varId ? [varId] : []);
        await sendClientBookingChangeEmail({
          action: "updated",
          customerName: [customer.givenName, customer.familyName].filter(Boolean).join(" ") || email,
          customerEmail: email,
          customerPhone: prettyPhone((customerUpdate.phoneNumber as string) ?? customer.phoneNumber),
          serviceName: (varId && names.get(varId)) || "Cleaning",
          oldStartAt: booking.startAt,
          changes,
        }).catch(() => false);
      }

      res.json({ success: true, changed: changes.length });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Please check the details and try again.", errors: error.issues });
        return;
      }
      console.error("[Account] update failed:", squareError(error) || error);
      res.status(500).json({ message: "We couldn't save that. Please try again or call (623) 432-1660." });
    }
  });
}

/** For tests only. */
export const __test = { makeChallenge, checkChallenge, makeSession, readSession, signingKey, splitNote, joinNote };
