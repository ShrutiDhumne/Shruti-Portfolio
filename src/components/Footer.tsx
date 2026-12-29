"use client";

// A client component on purpose: see src/app/not-found.tsx
import { profile } from "@/content/resume";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <p>The people, companies and numbers on the project screens are made up. The real ones stay private.</p>
        <nav aria-label="Elsewhere">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
