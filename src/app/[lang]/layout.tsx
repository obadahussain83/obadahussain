import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, JetBrains_Mono, Playfair_Display, Cairo, Lalezar, Aref_Ruqaa } from "next/font/google";
import "../globals.css";
import AppProviders from "@/context/AppProviders";
import SpaceBackground from "@/components/ui/SpaceBackground";
import SpaceMotion from "@/components/ui/SpaceMotion";
import { site } from "@/data/site";

// Theme and palette hydrate before paint; language is determined by the URL.
const noFlashScript = `(function(){var e=document.documentElement;try{if('scrollRestoration' in history&&!location.hash){history.scrollRestoration='manual';window.scrollTo(0,0);}}catch(x){}try{e.setAttribute('data-theme',localStorage.getItem('theme')==='light'?'light':'dark');e.setAttribute('data-palette','silver');}catch(x){}})();`;

const LANGS = ["ar", "en"] as const;
type Lang = (typeof LANGS)[number];

// Both languages are prerendered; anything else 404s.
export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Accent fonts (signature, code labels) aren't needed for first paint, so
// they skip the preload and don't compete with Cairo/Inter.
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  display: "swap",
});

// Display face for the giant Arabic name in the hero (single-weight font).
const lalezar = Lalezar({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-display-ar",
  display: "swap",
});

// Calligraphic Arabic for the contact headline; below the fold, so no preload.
const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "700",
  variable: "--font-ruqaa",
  display: "swap",
  preload: false,
});

const siteUrl = site.url;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const ar = params.lang === "ar";
  const title = ar ? "عبادة حسين | مطوّر برمجيات Full Stack - Obada Hussein" : "Obada Hussein | Full Stack Developer in Palestine";
  const description = ar
    ? "الموقع الشخصي لعبادة حسين (Obada Hussein)، مطوّر Full Stack من فلسطين. استعرض مشاريعي في تطوير مواقع وتطبيقات الويب، مهاراتي وخبراتي والسيرة الذاتية."
    : "Official portfolio of Obada Hussein (عبادة حسين), a Full Stack Developer from Palestine. Explore web development projects, technical skills, experience and CV.";
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    authors: [{ name: "Obada Hussein", url: siteUrl }],
    creator: "Obada Hussein",
    keywords: ar ? ["عبادة حسين", "عباده حسين", "مطوّر برمجيات فلسطين", "تطوير المواقع", "Full Stack Developer", "Laravel", "Next.js"] : ["Obada Hussein", "Full Stack Developer Palestine", "Laravel developer", "Next.js developer", "Web applications", "Portfolio"],
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    alternates: { canonical: ar ? "/" : "/en", languages: { ar: "/", en: "/en", "x-default": "/" } },
    openGraph: { type: "website", locale: ar ? "ar_PS" : "en_US", alternateLocale: ar ? ["en_US"] : ["ar_PS"], url: ar ? siteUrl : siteUrl + "/en", title, description, siteName: "Obada Hussein | عبادة حسين" },
    twitter: { card: "summary_large_image", title, description },
    icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  };
}

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#000000" }, { media: "(prefers-color-scheme: light)", color: "#fafafa" }],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Lang };
}) {
  const lang = params.lang;
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      data-theme="dark"
      data-palette="silver"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} ${jetbrainsMono.variable} ${cairo.variable} ${lalezar.variable} ${arefRuqaa.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body className="font-sans antialiased">
        <AppProviders initialLang={lang}><SpaceBackground /><SpaceMotion />{children}</AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
