import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { dict, type Lang } from "@/i18n/dict";
import ProjectDetails from "@/components/sections/ProjectDetails";

type Props = { params: { lang: Lang; slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const i = projects.findIndex(p => p.slug === params.slug);
  if (i === -1) return {};
  const project = projects[i];
  const copy = dict[params.lang]?.projects.items[i];
  const ar = params.lang === "ar";
  const path = "/projects/" + project.slug;
  const canonical = ar ? path : "/en" + path;
  const title = (copy?.title ?? project.title) + (ar ? " | عبادة حسين" : " | Obada Hussein");
  const description = copy?.description ?? project.description;
  return {
    title,
    description,
    alternates: { canonical, languages: { ar: path, en: "/en" + path, "x-default": path } },
    openGraph: { title, description, type: "website", url: site.url + canonical, locale: ar ? "ar_PS" : "en_US", images: project.image ? [project.image] : [] },
    twitter: { card: "summary_large_image", title, description, images: project.image ? [project.image] : [] },
  };
}

export default function ProjectPage({ params }: Props) {
  const i = projects.findIndex(p => p.slug === params.slug);
  if (i === -1) notFound();
  return <ProjectDetails index={i} />;
}
