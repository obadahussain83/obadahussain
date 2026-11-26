export interface Project {
  title: string;
  description: string;
  technologies: string[];
  /** Project image in /public/projects. Replace files to update. */
  image: string;
  /** Optional live/demo link. Leave empty string to hide the button. */
  liveUrl: string;
  /** Optional GitHub link. Leave empty string to hide the button. */
  githubUrl: string;
  /** Optional Google Play listing. Omit to hide the button. */
  playStoreUrl?: string;
  /** Optional badge: "personal" (your own) or "company" (built with Grids Apps). */
  tag?: "personal" | "company";
}

/**
 * Add / remove / reorder projects freely, the grid updates automatically.
 */
export const projects: Project[] = [
  {
    title: "Dorosak",
    description:
      "Modern educational platform featuring interactive learning interfaces and AI-assisted experiences.",
    technologies: ["Next.js", "React", "TypeScript"],
    image: "/projects/dorosak-v2.png",
    liveUrl: "https://dorosak.com/en",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "NexStock SaaS Landing Page",
    description:
      "Inventory and stock management system with dashboards, product management and reporting tools.",
    technologies: ["Laravel", "MySQL", "JavaScript"],
    image: "/projects/nexstock.png",
    liveUrl: "https://nexstock.co/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Digital Invitations",
    description:
      "Interactive digital invitation experiences with animations, countdowns, maps and mobile-first layouts.",
    technologies: ["React", "Next.js", "Framer Motion"],
    image: "/projects/digital-invitations.png",
    liveUrl: "https://www.instagram.com/dawainvitation",
    githubUrl: "",
    tag: "personal",
  },
  {
    title: "Addha",
    description:
      "A scorekeeping calculator for card games, track rounds, running scores and results in real time. Available on the web and on Google Play.",
    technologies: ["Next.js", "React", "TypeScript"],
    image: "/projects/addha-v2.png",
    liveUrl: "https://addha.vercel.app/home",
    githubUrl: "",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.addha.app",
    tag: "personal",
  },
  {
    title: "iBook – Interactive Books",
    description: "An educational platform for interactive books, curricula and digital activities.",
    technologies: [],
    image: "/projects/ibook-interactive.jpg",
    liveUrl: "https://ibook.ps/ar/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "iBook Games",
    description: "Browser-based interactive educational games.",
    technologies: [],
    image: "/projects/ibook-games.jpg",
    liveUrl: "https://game.edugames24.com/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "EduGames24",
    description: "Educational games and activities for different grade levels.",
    technologies: [],
    image: "/projects/edugames24.jpg",
    liveUrl: "https://edugames24.com/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "iBook – Books Portal",
    description: "A sign-in portal for educational book services.",
    technologies: [],
    image: "/projects/ibook-portal.jpg",
    liveUrl: "https://book.ibook.ps/login",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Ranaura POS",
    description: "A point-of-sale system for sales, products and commercial operations.",
    technologies: [],
    image: "/projects/ranaura-pos.jpg",
    liveUrl: "https://ranaurapos.online/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Ranaura Shop",
    description: "A platform for creating and managing online stores and orders.",
    technologies: [],
    image: "/projects/ranaura-shop.jpg",
    liveUrl: "https://ranaurashop.com/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Ranaura Menu",
    description: "A digital food menu service for restaurants.",
    technologies: [],
    image: "/projects/ranaura-menu.jpg",
    liveUrl: "https://ranauramenu.com/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Ranaura CRM",
    description: "A system for managing customers, orders and workflows.",
    technologies: [],
    image: "/projects/ranaura-crm.jpg",
    liveUrl: "https://ranauracrm.site/ar/admin/login",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Ranaura Hub",
    description: "A dashboard for customer communication channels and support messages.",
    technologies: [],
    image: "/projects/ranaura-hub.jpg",
    liveUrl: "https://ranaurahub.com/",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "Taj Mahal POS",
    description: "A system for sales, inventory and point-of-sale operations.",
    technologies: [],
    image: "/projects/taj-mahal-pos.jpg",
    liveUrl: "https://taj-mahal.online/login",
    githubUrl: "",
    tag: "company",
  },
  {
    title: "GSSP – Ministry of Social Development",
    description: "An online portal associated with the Palestinian Ministry of Social Development’s programs.",
    technologies: [],
    image: "/projects/gssp.jpg",
    liveUrl: "https://gssp.mosd.gov.ps/",
    githubUrl: "",
    tag: "company",
  },
];
