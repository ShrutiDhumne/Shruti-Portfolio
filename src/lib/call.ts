/** When people can ask for a call. Hours are India time; visitors see them in their own time zone. */
export const CALL = {
  minutes: 30,
  /** 0 is Sunday, 1 is Monday */
  days: [1, 2, 3, 4, 5],
  from: 10,
  to: 20,
  /** hours' notice before the first free time */
  notice: 12,
  /** how far ahead people can pick */
  weeks: 4,
};

const MIN = 60_000, INDIA = 330 * MIN; // India is 5:30 ahead all year

/** Every free start time, as milliseconds, soonest first. */
export function freeTimes(now: number) {
  const today = new Date(now + INDIA), out: number[] = [];
  for (let i = 0; i <= CALL.weeks * 7; i++) {
    const day = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i);
    if (!CALL.days.includes(new Date(day).getUTCDay())) continue;
    for (let m = CALL.from * 60; m + CALL.minutes <= CALL.to * 60; m += CALL.minutes) {
      const at = day + m * MIN - INDIA;
      if (at >= now + CALL.notice * 60 * MIN) out.push(at);
    }
  }
  return out;
}

/** The visitor's own day a time falls on. */
export const dayOf = (at: number | Date) => { const d = new Date(at); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };

export const dayName = (at: number, timeZone?: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone }).format(at);
export const clock = (at: number, timeZone?: string) => new Intl.DateTimeFormat(timeZone ? "en-GB" : undefined, { hour: "numeric", minute: "2-digit", timeZone }).format(at);
/** Some browsers still use the old name for India's time zone. */
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone.replace("Calcutta", "Kolkata");

/** What Shruti reads in the message: India time first, then the visitor's. */
export function callNote(at: number, about: string) {
  const T = "Asia/Kolkata", end = at + CALL.minutes * MIN;
  return [`Call: ${dayName(at, T)}, ${clock(at, T)} to ${clock(end, T)} India time.`, `For them: ${dayName(at)}, ${clock(at)} (${zone()}).`, about.trim() && `\n${about.trim()}`].filter(Boolean).join("\n");
}
