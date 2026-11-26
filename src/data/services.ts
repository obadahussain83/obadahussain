import type { IconType } from "react-icons";
import { FiLayers, FiMonitor, FiServer, FiGrid } from "react-icons/fi";

export interface Service {
  title: string;
  description: string;
  icon: IconType;
  /** Tools shown as chips; not translated. */
  stack: string[];
  /** Title of the project (data/projects.ts) shown as proof of this service. */
  project: string;
}

/**
 * Four core areas of expertise. Copy is translated in i18n/dict.ts
 * (index-aligned); icons, proof projects + ordering live here.
 */
export const services: Service[] = [
  {
    title: "Full Stack Development",
    description:
      "End-to-end web applications across frontend, backend, databases and deployment.",
    icon: FiLayers,
    stack: ["Next.js", "Node.js", "MySQL", "Docker"],
    project: "GSSP – Ministry of Social Development",
  },
  {
    title: "Frontend Engineering",
    description:
      "Accessible, performant interfaces built with React, Next.js and TypeScript.",
    icon: FiMonitor,
    stack: ["React", "TypeScript", "Tailwind", "Framer Motion"],
    project: "Digital Invitations",
  },
  {
    title: "Backend & APIs",
    description:
      "Secure, scalable server logic and REST APIs with Laravel, .NET and Node.js.",
    icon: FiServer,
    stack: ["Laravel", ".NET", "Node.js", "REST"],
    project: "NexStock SaaS Landing Page",
  },
  {
    title: "Dashboards & Digital Products",
    description:
      "Data-rich dashboards and polished product experiences, shipped to production.",
    icon: FiGrid,
    stack: ["Charts", "Realtime", "Role-based access", "Analytics"],
    project: "GSSP – Ministry of Social Development",
  },
];
