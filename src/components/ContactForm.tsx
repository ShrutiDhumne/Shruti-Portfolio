"use client";

import { useId, useRef, useState } from "react";
import { PROJECT_TYPES, send, validate, type FormErrors, type FormValues } from "@/lib/form";
import { profile } from "@/content/resume";

type Status = "idle" | "sending" | "sent" | "error";
const EMPTY: FormValues = { name: "", email: "", company: "", need: "", message: "" };

export function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const trap = useRef<HTMLInputElement>(null); // people never see it, bots fill it in
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;

  const set = (k: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const found = validate(values);
    setErrors(found);
    const first = (["name", "email", "message"] as const).find((k) => found[k]);
    if (first) { document.getElementById(id(first))?.focus(); return; }

    setStatus("sending");
    try {
      await send(values, trap.current?.value ?? "");
      setStatus("sent");
      setValues(EMPTY);
    } catch {
      setStatus("error");
    }
  }

  /* if sending fails, the same message is one click away in their own email app */
  const byEmail = `mailto:${profile.email}?subject=${encodeURIComponent(values.need || "A message from your site")}&body=${encodeURIComponent([values.message, "", values.name, values.company].join("\n").trim())}`;

  if (status === "sent") {
    return (
      <div className="form form-sent" role="status">
        <h3 tabIndex={-1} ref={(el) => el?.focus()}>Thank you, I’ve got it.</h3>
        <p>I’ll write back to you by email.</p>
        <button type="button" className="btn btn-line" onClick={() => setStatus("idle")}>Send another</button>
      </div>
    );
  }

  const line = (k: keyof FormValues, label: string, control: React.ReactNode, optional = false, wide = false) => (
    <div className={wide ? "field field-wide" : "field"}>
      <label htmlFor={id(k)}>{label}{optional && <em> (optional)</em>}</label>
      {control}
      {errors[k] && <p id={id(`${k}-err`)} className="field-err">{errors[k]}</p>}
    </div>
  );
  const props = (k: keyof FormValues) => ({ id: id(k), name: k, value: values[k], onChange: set(k), "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? id(`${k}-err`) : undefined });

  return (
    <form className="form lit" onSubmit={submit} noValidate>
      <input ref={trap} type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="trap" />
      {line("name", "Your name", <input {...props("name")} type="text" autoComplete="name" required />)}
      {line("email", "Your email", <input {...props("email")} type="email" autoComplete="email" required />)}
      {line("company", "Company", <input {...props("company")} type="text" autoComplete="organization" />, true)}
      {line("need", "What you need", (
        <select {...props("need")}>
          <option value="">Choose one</option>
          {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      ), true)}
      {line("message", "What should it take off your plate?", <textarea {...props("message")} rows={5} required />, false, true)}
      <div className="form-end">
        <button type="submit" className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send message"}</button>
        <p>Or write to <a href={`mailto:${profile.email}`}>{profile.email}</a></p>
      </div>
      {status === "error" && <p role="alert" className="field-err">That didn’t send. Your message is still here, so try again, or <a href={byEmail}>send it by email</a> instead.</p>}
    </form>
  );
}
