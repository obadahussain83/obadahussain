import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...projects.map(({ slug }) => "/projects/" + slug)];
  return paths.flatMap(path => {
    const ar = site.url + path;
    const en = site.url + "/en" + path;
    const alternates = { languages: { ar, en, "x-default": ar } };
    return [{ url: ar, alternates }, { url: en, alternates }];
  });
}
