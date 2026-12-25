/**
 * The contact form. Every message goes into Shruti's Google Form, "Portfolio website: new message",
 * which keeps it under Responses and sends an email about it.
 * The numbers are the form's own names for its questions. If you delete a question and add it again, its number changes.
 */
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSe9rC5iSlKPuyXQWCJjp5znVkvXCqtCyPKq1jzg_cemPcJn1A/formResponse";
const QUESTIONS: Record<keyof FormValues, string> = {
  name: "entry.798613429",
  email: "entry.1802663072",
  company: "entry.2006936176",
  need: "entry.1763640961",
  message: "entry.813681520",
};

export const PROJECT_TYPES = [
  "An AI assistant or agent",
  "An AI voice agent",
  "A dashboard or tracker",
  "An automation",
  "A backend or API",
  "A full-time role",
  "Something else",
] as const;

export type FormValues = { name: string; email: string; company: string; need: string; message: string };
export type FormErrors = Partial<Record<keyof FormValues, string>>;

/** Forgiving on purpose: a name, something that looks like an email, and a message. */
export function validate(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.name.trim()) errors.name = "Please tell me your name.";
  const email = v.email.trim();
  if (!email) errors.email = "I need an email to reply to.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "That doesn’t look like a full email address.";
  const message = v.message.trim();
  if (!message) errors.message = "Tell me a bit about what you need.";
  else if (message.length < 10) errors.message = "A little more detail would help.";
  return errors;
}

/**
 * Sends the message. Google doesn't let another site read its answer, so this only fails when the
 * message couldn't leave the browser. validate() has already asked for everything the form requires.
 */
export async function send(v: FormValues, trap: string) {
  if (trap) return; // a bot filled in the hidden field: say yes, send nothing
  const body = new URLSearchParams();
  for (const k of Object.keys(QUESTIONS) as (keyof FormValues)[]) body.set(QUESTIONS[k], v[k].trim());
  await fetch(FORM_URL, { method: "POST", mode: "no-cors", body });
}
