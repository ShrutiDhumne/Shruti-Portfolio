"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CalendarCheck, ChevronLeft, ChevronRight, Globe, Video } from "lucide-react";
import { CALL, callNote, clock, dayName, dayOf, freeTimes, zone } from "@/lib/call";
import { send, validate, type FormErrors } from "@/lib/form";
import { profile } from "@/content/resume";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;
const never = () => () => {};
/** A new step starts at its heading: for the keyboard, for screen readers, and on a small screen for the eyes. */
const arrive = (el: HTMLElement | null) => { el?.focus({ preventScroll: true }); el?.parentElement?.scrollIntoView({ block: "nearest" }); };

/** Dates depend on the visitor's clock, so the calendar is drawn in the browser. */
export function Booking() {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return <div className="book lit" data-in>{ready ? <Picker /> : <p className="book-wait">Write to <a href={`mailto:${profile.email}`}>{profile.email}</a> with a day and time that suit you.</p>}</div>;
}

function Picker() {
  const [times] = useState(() => freeTimes(Date.now()));
  const byDay = useMemo(() => { const m = new Map<number, number[]>(); for (const t of times) { const d = dayOf(t); m.set(d, [...(m.get(d) ?? []), t]); } return m; }, [times]);
  const days = [...byDay.keys()];
  const [day, setDay] = useState(days[0]);
  const [month, setMonth] = useState(() => { const d = new Date(days[0]); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [time, setTime] = useState<number | null>(null);
  const [step, setStep] = useState<"time" | "you" | "done">("time");
  const [who, setWho] = useState({ name: "", email: "", about: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const trap = useRef<HTMLInputElement>(null); // people never see it, bots fill it in
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;

  const y = month.getFullYear(), m = month.getMonth();
  const blanks = (month.getDay() + 6) % 7, length = new Date(y, m + 1, 0).getDate();
  const first = new Date(days[0]), last = new Date(days[days.length - 1]);
  const before = y * 12 + m > first.getFullYear() * 12 + first.getMonth(), after = y * 12 + m < last.getFullYear() * 12 + last.getMonth();
  const today = dayOf(new Date());

  const set = (k: keyof typeof who) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setWho((v) => ({ ...v, [k]: e.target.value }));
    if (k !== "about" && errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending" || time === null) return;
    const values = { name: who.name, email: who.email, company: "", need: "A call", message: callNote(time, who.about) };
    const { name, email } = validate(values);
    setErrors({ name, email });
    if (name || email) { document.getElementById(id(name ? "name" : "email"))?.focus(); return; }
    setStatus("sending");
    try { await send(values, trap.current?.value ?? ""); setStatus("idle"); setStep("done"); } catch { setStatus("error"); }
  }

  if (step === "done" && time !== null) {
    return (
      <div className="book-done" role="status">
        <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden><circle cx="32" cy="32" r="29" pathLength="1" /><path d="M20 33l8.5 8.5L45 24" pathLength="1" /></svg>
        <h2 tabIndex={-1} ref={arrive}>{dayName(time)}, {clock(time)}</h2>
        <p>Thank you, {who.name.trim().split(/\s+/)[0]}. I’ll check the time and send the invite, with the meeting link, to {who.email.trim()}.</p>
        <button type="button" className="btn btn-line" onClick={() => { setTime(null); setWho((v) => ({ ...v, about: "" })); setStep("time"); }}>Pick another time</button>
      </div>
    );
  }

  const note = time === null ? "" : callNote(time, who.about);
  return (
    <>
      <div className="book-side">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/me/face.webp" alt="" width={64} height={64} />
        <h2>{CALL.minutes} minutes with {profile.name.split(" ")[0]}</h2>
        <ul>
          <li><Video size={18} aria-hidden /> Online video meeting</li>
          <li><Globe size={18} aria-hidden /> <span>Times are in your time zone, {zone().replaceAll("_", " ")}</span></li>
          <li className="book-picked" data-on={time !== null || undefined} aria-live="polite"><CalendarCheck size={18} aria-hidden /> <span key={time}>{time === null ? "No time picked yet" : `${dayName(time)}, ${clock(time)}`}</span></li>
        </ul>
      </div>

      {step === "time" ? (
        <div className="book-pick">
          <div className="book-month">
            <div className="book-bar">
              <h3 aria-live="polite">{new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(month)}</h3>
              <button type="button" aria-label="Month before" disabled={!before} onClick={() => setMonth(new Date(y, m - 1, 1))}><ChevronLeft size={20} aria-hidden /></button>
              <button type="button" aria-label="Month after" disabled={!after} onClick={() => setMonth(new Date(y, m + 1, 1))}><ChevronRight size={20} aria-hidden /></button>
            </div>
            <div className="book-week" aria-hidden>{WEEK.map((d) => <span key={d}>{d}</span>)}</div>
            <div className="book-days" key={month.getTime()}>
              {Array.from({ length }, (_, i) => {
                const at = new Date(y, m, i + 1).getTime(), free = byDay.get(at)?.length ?? 0;
                return (
                  <button key={i} type="button" disabled={!free} aria-pressed={at === day} aria-label={`${dayName(at)}${free ? "" : ", no free times"}`} data-today={at === today || undefined}
                    style={i ? undefined : css({ gridColumnStart: blanks + 1 })} onClick={() => { setDay(at); setTime(null); }}>{i + 1}</button>
                );
              })}
            </div>
          </div>
          <div className="book-times">
            <h3>{dayName(day)}</h3>
            <div key={day}>
              {(byDay.get(day) ?? []).map((t, i) => <button key={t} type="button" aria-pressed={t === time} style={css({ "--i": i })} onClick={() => { setTime(t); setStep("you"); }}>{clock(t)}</button>)}
            </div>
          </div>
        </div>
      ) : (
        <form className="book-you" onSubmit={submit} noValidate>
          <button type="button" className="book-back" onClick={() => setStep("time")}><ChevronLeft size={18} aria-hidden /> Change the time</button>
          <h3 tabIndex={-1} ref={arrive}>Who’s calling?</h3>
          <input ref={trap} type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="trap" />
          {([["name", "Your name", "text", "name"], ["email", "Your email", "email", "email"]] as const).map(([k, label, type, fill]) => (
            <div className="field" key={k}>
              <label htmlFor={id(k)}>{label}</label>
              <input id={id(k)} name={k} type={type} autoComplete={fill} required value={who[k]} onChange={set(k)} aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? id(`${k}-err`) : undefined} />
              {errors[k] && <p id={id(`${k}-err`)} className="field-err">{errors[k]}</p>}
            </div>
          ))}
          <div className="field">
            <label htmlFor={id("about")}>What’s it about?<em> (optional)</em></label>
            <textarea id={id("about")} name="about" rows={3} value={who.about} onChange={set("about")} />
          </div>
          <div className="form-end"><button type="submit" className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Ask for this time"}</button></div>
          {status === "error" && <p role="alert" className="field-err">That didn’t send. Try again, or <a href={`mailto:${profile.email}?subject=${encodeURIComponent("A call")}&body=${encodeURIComponent(note)}`}>send it by email</a> instead.</p>}
        </form>
      )}
    </>
  );
}
