import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Film, Still } from "@/components/Film";
import { ThemeToggle } from "@/components/ThemeToggle";
import { projects } from "@/content/projects";

/**
 * The page the Upwork profile links to.
 *
 * Upwork doesn't allow contact details on it, so nothing here may show or link
 * to an email address, a phone number, LinkedIn, the calendar, the contact form
 * or the rest of the site. It says "Shruti D." because the Upwork profile does.
 * The films are the silent ones. The wording has no hyphens, which is how
 * Shruti wants anything for Upwork.
 */

const title = "Projects by Shruti D.";
const description = "Eight AI products and internal tools, each with a short film.";
const UPWORK = "https://www.upwork.com/freelancers/~01ba2d06b2b0fa5fa8";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, type: "website" },
  robots: { index: false, follow: false },
};

const ORDER = ["operations-command-center", "automatic-ads", "company-knowledge-assistant", "ad-attribution-platform", "customer-journey-portal", "sales-call-tracker", "coach-scheduling-portal", "compliance-screening-system"];

/** Where the wording here differs from the rest of the site. */
const WORDS: Record<string, { lede?: string; part?: string }> = {
  "automatic-ads": {
    lede: "You write a few lines about a business and get a finished video ad back. It writes the script, makes each scene and puts it all together. The product in the film isn’t a real one.",
    part: "I built the whole pipeline, and it can work on 100+ videos at once.",
  },
  "company-knowledge-assistant": { part: "A teammate built the engine underneath. I built the login, who can see what, the live sources, the regular checks and the dashboard." },
  "coach-scheduling-portal": { lede: "Someone had to ask every coach, every month, which sessions they could take. The portal fills the calendar from a pattern, asks each coach, and finds someone else when one says no." },
};
const HIDE = ["ElevenLabs"];

const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default function ProjectsPage() {
  const list = ORDER.map((slug) => projects.find((p) => p.slug === slug)!);
  return (
    <>
      <header className="nav nav-plain">
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <p className="plain-name"><img src="/me/face.webp" alt="" width={36} height={36} /> Shruti D. <small>AI Product Engineer</small></p>
          <ThemeToggle />
        </div>
      </header>
      <main id="main">
        <div className="wrap pj-head" data-in>
          <h1>Things I’ve built.</h1>
          <p>Eight tools made for real teams, each with a short silent film. The people, companies and numbers on the screens are made up, because the real ones are private.</p>
        </div>
        {list.map((p) => (
          <section key={p.slug} className="pj" style={css({ "--c": p.color })}>
            <div className="wrap">
              <div className="pj-text" data-in>
                <h2>{p.name}</h2>
                <p className="pj-result">{p.result}</p>
                <p>{WORDS[p.slug]?.lede ?? p.lede}</p>
                <p className="pj-part">{WORDS[p.slug]?.part ?? p.part}</p>
                <ul className="tags" aria-label="Built with">{p.stack.filter((s) => !HIDE.includes(s)).map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div data-in style={css({ "--i": 1 })}>
                <div className="frame"><Film slug={p.slug} /></div>
                <div className="pj-more">
                  {p.shots.slice(1).map((alt, n) => <div key={alt} className="frame"><Still name={`${p.slug}-${n + 1}`} alt={alt} /></div>)}
                </div>
              </div>
            </div>
          </section>
        ))}
        <div className="wrap pj-end" data-in>
          <h2>Want something like this?</h2>
          <p>Send me a message on Upwork and tell me what you have in mind.</p>
          <a href={UPWORK} className="btn">My Upwork profile <ArrowRight size={18} aria-hidden /></a>
        </div>
      </main>
    </>
  );
}
