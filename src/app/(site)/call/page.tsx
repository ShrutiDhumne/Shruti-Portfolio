import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { Calendly } from "@/components/Calendly";

export const metadata: Metadata = { title: "Schedule a call", description: "Pick a day and a time for a 30 minute online meeting." };

export default function CallPage() {
  preconnect("https://calendly.com");
  preconnect("https://assets.calendly.com");
  return (
    <section className="page page-call">
      <div className="wrap">
        <header className="head">
          <h1>Schedule a call</h1>
          <p>Pick a time and tell me what takes up too much of your week. I’ll tell you how I’d build something to do it.</p>
        </header>
        <Calendly />
      </div>
    </section>
  );
}
