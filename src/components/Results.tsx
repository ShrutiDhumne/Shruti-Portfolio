import { Count } from "./Count";

/* The four Veritas results, each drawn as the thing it measures. */
const ring = (p: number) => (
  <svg viewBox="0 0 64 64" className="res-ring" aria-hidden><circle cx="32" cy="32" r="26" /><circle cx="32" cy="32" r="26" pathLength={100} style={{ "--p": p } as React.CSSProperties} /></svg>
);
const DRAWN = [
  ring(87),
  <span key="b" className="res-bars" aria-hidden><i /><i style={{ "--h": 0.72 } as React.CSSProperties} /></span>,
  ring(89),
  <span key="m" className="res-mails" aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</span>,
];

export function Results({ items }: { items: { value: string; text: string }[] }) {
  return (
    <ul className="results">
      {items.map((r, i) => (
        <li key={r.text} className="lit" data-in style={{ "--i": i } as React.CSSProperties}>
          {DRAWN[i]}
          <b>{/→/.test(r.value) ? r.value : <Count value={r.value} />}</b>
          <span>{r.text}</span>
        </li>
      ))}
    </ul>
  );
}
