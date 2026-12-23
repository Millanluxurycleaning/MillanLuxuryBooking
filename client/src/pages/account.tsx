import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  Clock,
  MapPin,
  KeyRound,
  StickyNote,
  Phone,
  Loader2,
  LogOut,
  CalendarClock,
  Pencil,
  XCircle,
  CheckCircle2,
  Mail,
  ArrowLeft,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

// ─── Types ───────────────────────────────────────────────────────────────────

type Address = { line1: string; city: string; state: string; zip: string };
type Booking = {
  id: string;
  status: string;
  startAt: string;
  endAt: string;
  serviceName: string;
  address: Address | null;
  addressText: string;
  notes: string;
  entryCode: string;
  phone: string;
  upcoming: boolean;
  canChange: boolean;
  insideCutoff: boolean;
};
type BookingsResponse = { email: string; name: string; cutoffHours: number; upcoming: Booking[]; past: Booking[] };
type Slot = { startAt: string; teamMemberId: string | null };

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TZ = "America/Phoenix";
const PHONE = "(623) 432-1660";
const TOKEN_KEY = "mlc_account_token";

const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: TZ });
const fmtShortDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });

const storage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (v: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, v);
    } catch {
      /* private mode */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function api<T>(path: string, opts: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const res = await fetch(path, {
    method: opts.method ?? "GET",
    headers: {
      ...(opts.body ? { "Content-Type": "application/json" } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data?.message || "Something went wrong. Please try again.", res.status);
  return data as T;
}

const statusLabel = (s: string) =>
  s === "ACCEPTED"
    ? { text: "Confirmed", cls: "bg-emerald-100 text-emerald-800" }
    : s === "PENDING"
      ? { text: "Pending", cls: "bg-amber-100 text-amber-800" }
      : s.startsWith("CANCELLED") || s === "DECLINED"
        ? { text: "Cancelled", cls: "bg-stone-200 text-stone-600" }
        : s === "NO_SHOW"
          ? { text: "Missed", cls: "bg-stone-200 text-stone-600" }
          : { text: "Completed", cls: "bg-stone-200 text-stone-700" };

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AccountPage() {
  const [token, setToken] = useState<string | null>(() => storage.get());

  const signOut = () => {
    storage.clear();
    setToken(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PageSEO
        title="My Bookings"
        description="Sign in to see your upcoming cleanings, reschedule, cancel or update your details."
        path="/account"
        noindex
      />
      <Navigation />
      <header className="forest-luxe text-[#F2EBDD] pt-28 pb-10 md:pt-36 md:pb-14 px-5 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-3">Client portal</p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold">My Bookings</h1>
        <p className="mt-3 text-[#F2EBDD]/75 max-w-md mx-auto text-sm md:text-base">
          See your upcoming cleanings, reschedule, or update your details — anytime.
        </p>
      </header>
      <main className="flex-1 container mx-auto max-w-3xl px-4 md:px-6 py-8 md:py-12">
        {token ? (
          <Dashboard token={token} onSignOut={signOut} />
        ) : (
          <SignIn
            onSignedIn={(t) => {
              storage.set(t);
              setToken(t);
            }}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

// ─── Sign in ─────────────────────────────────────────────────────────────────

function SignIn({ onSignedIn }: { onSignedIn: (token: string) => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ challenge: string }>("/api/account/request-code", { method: "POST", body: { email } });
      setChallenge(r.challenge);
      setCode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ token: string }>("/api/account/verify-code", {
        method: "POST",
        body: { email, code, challenge },
      });
      trackEvent("account_sign_in");
      onSignedIn(r.token);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
        {!challenge ? (
          <form onSubmit={sendCode} className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold">Sign in</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter the email you booked with. We'll send you a 6-digit code — no password needed.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="acct-email">Email</Label>
              <Input
                id="acct-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 text-base"
              />
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={busy || !email}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              Email me a code
            </Button>
          </form>
        ) : (
          <form onSubmit={verify} className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold">Check your email</h2>
              <p className="text-sm text-muted-foreground mt-1">
                We sent a 6-digit code to <strong className="text-foreground">{email}</strong>. It expires in 10 minutes.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="acct-code">Code</Label>
              <Input
                id="acct-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="h-14 text-center text-2xl tracking-[0.5em] font-semibold"
              />
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={busy || code.length !== 6}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign in
            </Button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setChallenge(null);
                  setError(null);
                }}
              >
                <ArrowLeft className="w-4 h-4" /> Different email
              </button>
              <button type="button" className="text-[#7a5f12] font-medium hover:underline" onClick={() => sendCode()} disabled={busy}>
                Send a new code
              </button>
            </div>
          </form>
        )}
      </div>
      <p className="text-center text-sm text-muted-foreground mt-6">
        Booked by phone? Use the email we have on file, or call{" "}
        <a href="tel:6234321660" className="text-[#7a5f12] font-medium">
          {PHONE}
        </a>
        .
      </p>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

function Dashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [data, setData] = useState<BookingsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Booking | null>(null);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await api<BookingsResponse>("/api/account/bookings", { token }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onSignOut();
      else setError((err as Error).message);
    }
  }, [token, onSignOut]);

  useEffect(() => {
    load();
  }, [load]);

  const done = (msg: string) => {
    setNotice(msg);
    setRescheduling(null);
    setEditing(null);
    setCancelling(null);
    load();
  };

  if (error) {
    return (
      <div className="text-center space-y-4">
        <p className="text-red-700">{error}</p>
        <Button onClick={load}>Try again</Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        Loading your bookings…
      </div>
    );
  }

  const firstName = data.name.split(" ")[0];
  const none = !data.upcoming.length && !data.past.length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl md:text-3xl font-semibold">{firstName ? `Hi, ${firstName}` : "Welcome back"}</h2>
          <p className="text-sm text-muted-foreground mt-1 break-all">{data.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onSignOut} className="shrink-0">
          <LogOut className="w-4 h-4" /> Sign out
        </Button>
      </div>

      {notice && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span className="flex-1">{notice}</span>
          <button className="text-emerald-700 font-medium" onClick={() => setNotice(null)}>
            OK
          </button>
        </div>
      )}

      <section>
        <h3 className="text-xs uppercase tracking-[0.2em] text-[#7a5f12] font-semibold mb-3">Upcoming cleanings</h3>
        {data.upcoming.length ? (
          <div className="space-y-4">
            {data.upcoming.map((b) => (
              <UpcomingCard
                key={b.id}
                b={b}
                cutoffHours={data.cutoffHours}
                onReschedule={() => setRescheduling(b)}
                onEdit={() => setEditing(b)}
                onCancel={() => setCancelling(b)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="font-medium">{none ? "We couldn't find any bookings for this email." : "No upcoming cleanings."}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {none
                ? `If you booked by phone with a different email, call ${PHONE} and we'll link it.`
                : "Ready for your next sparkle?"}
            </p>
            <Button asChild className="mt-5 font-semibold">
              <a href="/book">Book a cleaning</a>
            </Button>
          </div>
        )}
      </section>

      {data.past.length > 0 && (
        <section>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#7a5f12] font-semibold mb-3">Past cleanings</h3>
          <div className="rounded-2xl border border-border bg-card divide-y divide-border">
            {data.past.map((b) => {
              const st = statusLabel(b.status === "ACCEPTED" ? "COMPLETED" : b.status);
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{b.serviceName}</p>
                    <p className="text-xs text-muted-foreground">
                      {fmtShortDay(b.startAt)} · {fmtTime(b.startAt)}
                    </p>
                  </div>
                  <span className={`text-[11px] font-semibold rounded-full px-2.5 py-1 shrink-0 ${st.cls}`}>{st.text}</span>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-4">
            <Button asChild variant="outline">
              <a href="/book">Book again</a>
            </Button>
          </div>
        </section>
      )}

      {rescheduling && (
        <RescheduleDialog
          token={token}
          booking={rescheduling}
          onClose={() => setRescheduling(null)}
          onDone={(startAt) => done(`You're all set for ${fmtDay(startAt)} at ${fmtTime(startAt)}. We've been notified.`)}
        />
      )}
      {editing && (
        <EditDialog token={token} booking={editing} onClose={() => setEditing(null)} onDone={() => done("Your details were saved. Thank you!")} />
      )}
      {cancelling && (
        <CancelDialog
          token={token}
          booking={cancelling}
          onClose={() => setCancelling(null)}
          onDone={() => done("Your cleaning was cancelled. We hope to see you again soon!")}
        />
      )}
    </div>
  );
}

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function UpcomingCard({
  b,
  cutoffHours,
  onReschedule,
  onEdit,
  onCancel,
}: {
  b: Booking;
  cutoffHours: number;
  onReschedule: () => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  const st = statusLabel(b.status);
  return (
    <article className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="forest-luxe text-[#F2EBDD] px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-serif text-xl md:text-2xl font-semibold leading-tight">{fmtDay(b.startAt)}</p>
          <p className="text-sm text-[#F2EBDD]/80 flex items-center gap-1.5 mt-0.5">
            <Clock className="w-3.5 h-3.5" /> {fmtTime(b.startAt)} – {fmtTime(b.endAt)}
          </p>
        </div>
        <span className={`text-[11px] font-semibold rounded-full px-2.5 py-1 shrink-0 ${st.cls}`}>{st.text}</span>
      </div>
      <div className="p-5 space-y-2.5">
        <p className="font-semibold">{b.serviceName}</p>
        {b.addressText && <Row icon={<MapPin className="w-4 h-4" />}>{b.addressText}</Row>}
        {b.entryCode && <Row icon={<KeyRound className="w-4 h-4" />}>Entry code: {b.entryCode}</Row>}
        {b.notes && <Row icon={<StickyNote className="w-4 h-4" />}>{b.notes}</Row>}

        {b.insideCutoff && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-900">
            It's less than {cutoffHours} hours away, so to reschedule or cancel please call{" "}
            <a href="tel:6234321660" className="font-semibold underline">
              {PHONE}
            </a>
            . You can still update notes and the entry code.
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 pt-2">
          <Button variant="outline" size="sm" className="h-auto py-2.5 flex-col gap-1 text-xs" onClick={onReschedule} disabled={!b.canChange}>
            <CalendarClock className="w-4 h-4" /> Reschedule
          </Button>
          <Button variant="outline" size="sm" className="h-auto py-2.5 flex-col gap-1 text-xs" onClick={onEdit}>
            <Pencil className="w-4 h-4" /> Edit details
          </Button>
          {b.canChange ? (
            <Button
              variant="outline"
              size="sm"
              className="h-auto py-2.5 flex-col gap-1 text-xs text-red-700 hover:text-red-800"
              onClick={onCancel}
            >
              <XCircle className="w-4 h-4" /> Cancel
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm" className="h-auto py-2.5 flex-col gap-1 text-xs">
              <a href="tel:6234321660">
                <Phone className="w-4 h-4" /> Call us
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

// ─── Reschedule ──────────────────────────────────────────────────────────────

function RescheduleDialog({
  token,
  booking,
  onClose,
  onDone,
}: {
  token: string;
  booking: Booking;
  onClose: () => void;
  onDone: (startAt: string) => void;
}) {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [picked, setPicked] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ slots: Slot[] }>(`/api/account/bookings/${encodeURIComponent(booking.id)}/availability`, { token })
      .then((r) => {
        setSlots(r.slots);
        if (r.slots[0]) setDay(dayKey(r.slots[0].startAt));
      })
      .catch((err) => setError((err as Error).message));
  }, [booking.id, token]);

  const days = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots ?? []) {
      const k = dayKey(s.startAt);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return Array.from(map.entries());
  }, [slots]);

  const confirm = async () => {
    if (!picked) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ startAt: string }>(`/api/account/bookings/${encodeURIComponent(booking.id)}/reschedule`, {
        method: "POST",
        token,
        body: { startAt: picked.startAt, teamMemberId: picked.teamMemberId },
      });
      trackEvent("booking_rescheduled", { service: booking.serviceName });
      onDone(r.startAt);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Pick a new time</DialogTitle>
          <DialogDescription>
            Currently {fmtDay(booking.startAt)} at {fmtTime(booking.startAt)}.
          </DialogDescription>
        </DialogHeader>

        {!slots && !error && (
          <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-primary" /> Finding open times…
          </div>
        )}
        {slots && !slots.length && (
          <p className="text-sm text-muted-foreground py-4">
            No open times in the next few weeks. Please call{" "}
            <a href="tel:6234321660" className="text-[#7a5f12] font-semibold">
              {PHONE}
            </a>{" "}
            and we'll find one for you.
          </p>
        )}
        {days.length > 0 && (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
              {days.map(([k, list]) => (
                <button
                  key={k}
                  onClick={() => {
                    setDay(k);
                    setPicked(null);
                  }}
                  className={`snap-start shrink-0 rounded-xl border px-3 py-2 text-center transition-colors ${
                    day === k ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"
                  }`}
                >
                  <span className="block text-[11px] uppercase tracking-wide opacity-80">
                    {new Date(list[0].startAt).toLocaleDateString("en-US", { weekday: "short", timeZone: TZ })}
                  </span>
                  <span className="block font-semibold">
                    {new Date(list[0].startAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ })}
                  </span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(days.find(([k]) => k === day)?.[1] ?? []).map((s: Slot) => (
                <button
                  key={s.startAt}
                  onClick={() => setPicked(s)}
                  className={`rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                    picked?.startAt === s.startAt ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"
                  }`}
                >
                  {fmtTime(s.startAt)}
                </button>
              ))}
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>
            Keep current time
          </Button>
          <Button onClick={confirm} disabled={!picked || busy} className="font-semibold">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {picked ? `Move to ${fmtShortDay(picked.startAt)}, ${fmtTime(picked.startAt)}` : "Choose a time"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit details ────────────────────────────────────────────────────────────

function EditDialog({ token, booking, onClose, onDone }: { token: string; booking: Booking; onClose: () => void; onDone: () => void }) {
  const [notes, setNotes] = useState(booking.notes);
  const [entryCode, setEntryCode] = useState(booking.entryCode);
  const [phone, setPhone] = useState(booking.phone);
  const [addr, setAddr] = useState<Address>(booking.address ?? { line1: "", city: "", state: "AZ", zip: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const addressLocked = booking.insideCutoff;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body: Record<string, unknown> = {};
    if (notes !== booking.notes) body.notes = notes;
    if (entryCode !== booking.entryCode) body.entryCode = entryCode;
    if (phone !== booking.phone) body.phone = phone;
    const a0 = booking.address;
    if (!addressLocked && addr.line1 && (!a0 || a0.line1 !== addr.line1 || a0.city !== addr.city || a0.state !== addr.state || a0.zip !== addr.zip)) {
      body.address = addr;
    }
    if (!Object.keys(body).length) {
      onClose();
      return;
    }
    try {
      await api(`/api/account/bookings/${encodeURIComponent(booking.id)}`, { method: "PATCH", token, body });
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <form onSubmit={save} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Edit details</DialogTitle>
            <DialogDescription>
              {booking.serviceName} · {fmtShortDay(booking.startAt)}, {fmtTime(booking.startAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="ed-notes">Notes for our team</Label>
            <Textarea
              id="ed-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pets, focus areas, parking, anything we should know"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="ed-code">Gate / door code</Label>
              <Input id="ed-code" value={entryCode} onChange={(e) => setEntryCode(e.target.value)} placeholder="e.g. #4521" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ed-phone">Phone</Label>
              <Input id="ed-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <fieldset className="space-y-2" disabled={addressLocked}>
            <Label htmlFor="ed-line1">Service address</Label>
            <Input
              id="ed-line1"
              autoComplete="address-line1"
              value={addr.line1}
              onChange={(e) => setAddr({ ...addr, line1: e.target.value })}
              placeholder="Street address"
            />
            <div className="grid grid-cols-[1fr_70px_90px] gap-2">
              <Input aria-label="City" autoComplete="address-level2" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder="City" />
              <Input aria-label="State" autoComplete="address-level1" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} placeholder="AZ" />
              <Input aria-label="ZIP" inputMode="numeric" autoComplete="postal-code" value={addr.zip} onChange={(e) => setAddr({ ...addr, zip: e.target.value })} placeholder="ZIP" />
            </div>
            <p className="text-xs text-muted-foreground">
              {addressLocked
                ? `Address changes within 48 hours need a call: ${PHONE}.`
                : "A different address can change travel time or price — we'll reach out if anything changes."}
            </p>
          </fieldset>

          {error && <p className="text-sm text-red-700">{error}</p>}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button type="submit" disabled={busy} className="font-semibold">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Cancel ──────────────────────────────────────────────────────────────────

function CancelDialog({ token, booking, onClose, onDone }: { token: string; booking: Booking; onClose: () => void; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/account/bookings/${encodeURIComponent(booking.id)}/cancel`, { method: "POST", token });
      trackEvent("booking_cancelled", { service: booking.serviceName });
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Cancel this cleaning?</DialogTitle>
          <DialogDescription>
            {booking.serviceName} on {fmtDay(booking.startAt)} at {fmtTime(booking.startAt)}.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted px-4 py-3 text-sm flex gap-2.5">
          <CalendarDays className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>
            Would a different day work better? You can{" "}
            <button className="text-[#7a5f12] font-semibold underline" onClick={onClose}>
              reschedule instead
            </button>{" "}
            and keep your spot with our team.
          </span>
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>
            Keep my cleaning
          </Button>
          <Button onClick={cancel} disabled={busy} className="bg-red-700 text-white hover:bg-red-800 font-semibold">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Yes, cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
