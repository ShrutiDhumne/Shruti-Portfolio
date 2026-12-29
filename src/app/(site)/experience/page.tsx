import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Results } from "@/components/Results";
import { achievements, education, experience, results } from "@/content/resume";

export const metadata: Metadata = { title: "Experience", description: "Where I’ve worked, what came of it, and what I studied." };
const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default function ExperiencePage() {
  return (
    <section className="page">
      <div className="wrap">
        <header className="head">
          <h1>Experience</h1>
          <p>Where I’ve worked, what came of it, and what I studied.</p>
        </header>
        <ol className="line">
          {experience.map((r) => (
            <li key={r.id} data-now={r.current || undefined}>
              <div className="line-when" data-in>{r.period}</div>
              <div className="line-what">
                <h3 data-in>{r.title}, {r.company}</h3>
                <p data-in>{r.blurb}</p>
                {r.highlights.length > 0 && <ul className="ticks">{r.highlights.map((x, i) => <li key={x} data-in style={css({ "--i": i })}>{x}</li>)}</ul>}
                {r.id === "veritas" && <Results items={results} />}
              </div>
            </li>
          ))}
          {education.map((e) => (
            <li key={e.id}>
              <div className="line-when" data-in>{e.period}</div>
              <div className="line-what" data-in>
                <h3>{e.qualification}, {e.field}</h3>
                <p>{e.institution}. {e.scoreLabel === "CGPA" ? `${e.score} CGPA` : e.score}.</p>
              </div>
            </li>
          ))}
        </ol>
        <ul className="awards">
          {achievements.map((a, i) => (
            <li key={a.id} className="lit" data-in style={css({ "--i": i })}>
              <span className="medal" aria-hidden>{a.placement}</span>
              <div><h3>{a.title}</h3><p>{a.note} {a.date}.</p></div>
            </li>
          ))}
        </ul>
        <p className="page-end">
          <Link href="/#work" className="btn">See my work <ArrowRight size={18} aria-hidden /></Link>
          <Link href="/#contact" className="btn btn-line">Get in touch</Link>
        </p>
      </div>
    </section>
  );
}
