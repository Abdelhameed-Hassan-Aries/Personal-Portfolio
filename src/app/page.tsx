import Hero from "@/components/Hero";
import Record from "@/components/Record";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Record />
        <Work />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
