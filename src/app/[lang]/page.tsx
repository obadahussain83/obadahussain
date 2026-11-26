import dynamic from "next/dynamic";
import { site } from "@/data/site";
import Navbar from "@/components/Navbar";
import Hero from "@/components/sections/Hero";

const About = dynamic(() => import("@/components/sections/About"));
const Projects = dynamic(() => import("@/components/sections/Projects"));
const Reels = dynamic(() => import("@/components/sections/Reels"));
const Services = dynamic(() => import("@/components/sections/Services"));
const Experience = dynamic(() => import("@/components/sections/Experience"));
const Contact = dynamic(() => import("@/components/sections/Contact"));
const Footer = dynamic(() => import("@/components/Footer"));
const BackToTop = dynamic(() => import("@/components/ui/BackToTop"));

export default function Home({ params }: { params: { lang: "ar" | "en" } }) {
  const ar = params.lang === "ar";
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": site.url + (ar ? "/#profile" : "/en#profile"),
    url: site.url + (ar ? "/" : "/en"),
    inLanguage: params.lang,
    mainEntity: {
      "@type": "Person",
      "@id": site.url + "/#person",
      name: ar ? "عبادة حسين" : site.name,
      alternateName: ar ? ["عباده حسين", site.name] : ["عبادة حسين", "عباده حسين"],
      url: site.url,
      image: site.url + site.profileImage,
      jobTitle: "Full Stack Developer",
      sameAs: Object.values(site.socials),
    },
  };
  const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": site.url + "/#website", url: site.url, name: "عبادة حسين | Obada Hussein", alternateName: ["عباده حسين", "Obada Hussein"], inLanguage: ["ar", "en"] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ar ? [profile, website] : profile).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Reels />
        <Services />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
