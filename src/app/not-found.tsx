import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="lost wrap">
      <h1>This page doesn’t exist.</h1>
      <p>The link may be old, or there’s a typo in it.</p>
      <Link href="/" className="btn"><ArrowLeft size={18} aria-hidden /> Go to the front page</Link>
    </section>
  );
}
