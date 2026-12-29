import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

/* Next puts this page's content into every other page's data, /projects/ included. Nav and Footer are
   client components, so only a reference to them travels along, never the email address. */
export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="lost wrap">
          <h1>This page doesn’t exist.</h1>
          <p>The link may be old, or there’s a typo in it.</p>
          <Link href="/" className="btn"><ArrowLeft size={18} aria-hidden /> Go to the front page</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
