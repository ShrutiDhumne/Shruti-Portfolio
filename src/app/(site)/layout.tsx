import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

/** The website itself: every page with the menu and the contact links. /projects/ sits outside it on purpose. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
