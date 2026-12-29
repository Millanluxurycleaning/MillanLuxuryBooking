// Shared checks for the booking page and quote forms: every contact field must be filled in.
export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export const isValidPhone = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.length === 10 || (d.length === 11 && d.startsWith("1"));
};

/** Plain-English list of what is still missing, e.g. "email and phone number". */
export function missingText(missing: string[]): string {
  if (missing.length <= 1) return missing[0] ?? "";
  return `${missing.slice(0, -1).join(", ")} and ${missing[missing.length - 1]}`;
}
