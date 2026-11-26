"use client";

import { FaWhatsapp } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { site } from "@/data/site";
import { useApp } from "@/context/AppProviders";

export default function Contact() {
  const { t } = useApp();
  const buttonClass =
    "inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:w-auto";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative border-t border-card/10 py-12 sm:scroll-mt-24 sm:py-16">
      <div className="container-px mx-auto text-center">
        <h2 id="contact-heading" className="text-2xl font-bold text-fg sm:text-3xl">
          {t.contact.title}
        </h2>
        <div className="mx-auto mt-6 flex max-w-xs flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
          <a
            href={`https://wa.me/${site.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonClass} border border-accent/60 bg-accent-gradient text-night-900 hover:shadow-glow-sm`}
          >
            <FaWhatsapp size={19} aria-hidden="true" />
            {t.contact.labels.WhatsApp}
          </a>
          <a
            href={`mailto:${site.contact.email}`}
            className={`${buttonClass} border border-card/25 bg-card/5 text-fg hover:border-accent/60 hover:text-accent-glow`}
          >
            <FiMail size={19} aria-hidden="true" />
            {t.contact.labels.Email}
          </a>
        </div>
      </div>
    </section>
  );
}
