"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, CalendarCheck, Clock, Video } from "lucide-react";
import { profile } from "@/content/resume";

const never = () => () => {};
const CALENDLY = "https://calendly.com";

/**
 * Shruti's Calendly page, inside the site. The days, hours, meeting link and emails are all set in Calendly.
 * It has no dark version of its own, so globals.css turns the colours round in the dark.
 */
export function Calendly() {
  const host = useSyncExternalStore(never, () => window.location.host, () => "");
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false); // blocked, or a bad connection
  const [booked, setBooked] = useState(false);
  const [height, setHeight] = useState(0);

  /* Calendly tells the page how tall it is, so it never needs a scroll bar of its own, and when something happens. */
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin !== CALENDLY || e.source !== frame.current?.contentWindow) return;
      const { event, payload } = (e.data ?? {}) as { event?: string; payload?: { height?: string } };
      if (event === "calendly.page_height") setHeight(parseInt(payload?.height ?? "", 10) || 0);
      if (event === "calendly.event_type_viewed") setReady(true);
      if (event === "calendly.event_scheduled") setBooked(true);
      if (event === "calendly.date_and_time_selected" || event === "calendly.event_scheduled") {
        const card = frame.current?.parentElement;
        if (card && card.getBoundingClientRect().top < 68) card.scrollIntoView({ block: "start" }); // the next step starts at the top
      }
    };
    window.addEventListener("message", hear);
    const wait = setTimeout(() => setSlow(true), 10_000);
    return () => { window.removeEventListener("message", hear); clearTimeout(wait); };
  }, []);

  return (
    <div className="book lit" data-in>
      <div className="book-side">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/me/face.webp" alt="" width={64} height={64} />
        <h2>A call with {profile.name.split(" ")[0]}</h2>
        <ul>
          <li><Clock size={18} aria-hidden /> 30 minutes</li>
          <li><Video size={18} aria-hidden /> Online video meeting</li>
          <li className="book-state" data-on={booked || undefined} aria-live="polite"><CalendarCheck size={18} aria-hidden /> <span key={String(booked)}>{booked ? "You’re booked. Calendly is emailing you the details." : "Pick a day, then a time"}</span></li>
        </ul>
        <a className="book-out" href={profile.calendly} target="_blank" rel="noreferrer">Open in Calendly <ArrowUpRight size={16} aria-hidden /></a>
      </div>
      <div className="book-frame" data-ready={ready || undefined} style={{ minHeight: Math.max(height, 700) }}>
        <p className="book-wait">{host && !slow ? "Opening the calendar" : host ? <span>The calendar isn’t opening here. <a href={profile.calendly}>Open it in Calendly</a> instead.</span> : <span>Write to <a href={`mailto:${profile.email}`}>{profile.email}</a> with a day and time that suit you.</span>}</p>
        {host && <iframe ref={frame} title={`Pick a day and time for a call with ${profile.name}`} src={`${profile.calendly}?embed_domain=${encodeURIComponent(host)}&embed_type=Inline&hide_event_type_details=1`} />}
      </div>
    </div>
  );
}
