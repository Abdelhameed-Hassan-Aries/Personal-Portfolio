import Masthead from "@/components/chrome/Masthead";
import Colophon from "@/components/chrome/Colophon";
import Hero from "@/components/sections/Hero";
import Practice from "@/components/sections/Practice";
import Highlights from "@/components/sections/Highlights";
import Experience from "@/components/sections/Experience";
import Capability from "@/components/sections/Capability";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Masthead />
      <main id="main">
        <Hero />
        <Practice />
        <Highlights />
        <Experience />
        <Capability />
        <Contact />
      </main>
      <Colophon />
    </>
  );
}
