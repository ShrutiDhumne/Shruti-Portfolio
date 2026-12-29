import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Count } from "@/components/Count";
import { Still } from "@/components/Film";
import { FilmPlayer } from "@/components/Player";
import { projects } from "@/content/projects";
import clips from "@/content/clips.json";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.name, description: `${p.result} ${p.lede}` } : {};
}

const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;

/** One long page: what it is and the film first, then how it works as you scroll. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const film = clips[slug as keyof typeof clips];

  return (
    <article className="case" style={css({ "--c": p.color })}>
      <header className="room">
        <div className="room-text">
          <Link href="/#work" className="more-link"><ArrowLeft size={17} aria-hidden /> All projects</Link>
          <h1>{p.name}</h1>
          <p className="room-result">{p.result}</p>
          <p>{p.lede}</p>
          <dl className="dashes">
            <div><dt>Replaces</dt><dd>{p.replaces}</dd></div>
            <div><dt>My part</dt><dd>{p.part}</dd></div>
          </dl>
          <ul className="tags" aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="room-film">
          <div className="frame"><FilmPlayer slug={slug} name={p.name} /></div>
          <details className="script">
            <summary>Read the conversation</summary>
            <dl>
              {film.lines.map(([, , who, text]) => <div key={String(text)}><dt>{who === "m" ? "Manager" : "Guide"}</dt><dd>{text}</dd></div>)}
            </dl>
          </details>
        </div>
      </header>

      <section className="wrap case-part">
        <h2>How it works</h2>
        <ol className="steps">{p.steps.map((t) => <li key={t} data-in><p>{t}</p></li>)}</ol>
      </section>

      <section className="wrap case-shots" aria-label="Screens">
        {p.shots.slice(1).map((alt, n) => (
          <figure key={alt} data-in style={css({ "--i": n })}>
            <div className="frame"><Still name={`${slug}-${n + 1}`} /></div>
            <figcaption>{alt}</figcaption>
          </figure>
        ))}
      </section>

      {p.numbers && (
        <dl className="facts case-numbers wrap">
          {p.numbers.map((n) => <div key={n.label} data-in><dt>{n.label}</dt><dd><Count value={n.value} /></dd></div>)}
        </dl>
      )}

      <section className="wrap case-part">
        <h2 data-in>What was hard</h2>
        <div className="hard">{p.hard.map((x, n) => <div key={x.title} data-in style={css({ "--i": n })}><h3>{x.title}</h3><p>{x.text}</p></div>)}</div>
      </section>

      <p className="wrap case-end"><Link href="/#work" className="btn btn-line"><ArrowLeft size={18} aria-hidden /> All projects</Link></p>
    </article>
  );
}
