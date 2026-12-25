import Link from "next/link";
import { ArrowRight, CalendarDays, Mail } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { Doors } from "@/components/Doors";
import { Portrait } from "@/components/Portrait";
import { Stage } from "@/components/Stage";
import { projects } from "@/content/projects";
import { profile } from "@/content/resume";

const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default function Home() {
  return (
    <>
      <Stage
        name={profile.name.split(" ")[0]}
        first={
          <>
            <p className="serif">Hello, I’m {profile.name}.</p>
            <h1>I build software that takes over repetitive work.</h1>
            <p>Trackers, inboxes, schedulers and AI agents for busy teams. I’m an {profile.role} in {profile.location}.</p>
            <div className="stage-links">
              <Link href="/#work" className="btn">See my work <ArrowRight size={18} aria-hidden /></Link>
              <Link href="/#contact" className="btn btn-line">Get in touch</Link>
            </div>
          </>
        }
        second={
          <>
            <p className="serif">What I do</p>
            <h2>From the first sketch to the running system.</h2>
            <p>I sit down with the people doing the work, find the part nobody enjoys, and build something that does it for them. Then I look after it.</p>
          </>
        }
      />

      <Doors items={projects}>
        <div>
          <h2>Pick a door.</h2>
          <p>Behind each one is a system I’ve built for a real team, with a short film about it. <span className="walk-hint">Scroll to walk along.</span></p>
        </div>
      </Doors>

      <section id="contact" className="part part-contact">
        <div className="contact-me" aria-hidden><Portrait alt="" /></div>
        <div className="wrap contact">
          <header data-in>
            <h2>What takes up too much of your week?</h2>
            <p>Tell me about the job nobody wants to do. I’ll reply by email with how I’d build something to do it. Or pick a time and we’ll talk it through.</p>
            <Link href="/call/" className="btn contact-call"><CalendarDays size={18} aria-hidden /> Schedule a call</Link>
            <ul className="contact-links">
              <li><a href={`mailto:${profile.email}`}><Mail size={18} aria-hidden /> {profile.email}</a></li>
              <li><a href={profile.linkedin} target="_blank" rel="noreferrer"><ArrowRight size={18} aria-hidden /> {profile.linkedinLabel}</a></li>
            </ul>
          </header>
          <div data-in style={css({ "--i": 1 })}><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
