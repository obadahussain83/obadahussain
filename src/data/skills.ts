import type { IconType } from "react-icons";
import {
  SiHtml5,
  SiCss,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiBootstrap,
  SiExpo,
  SiNodedotjs,
  SiLaravel,
  SiPhp,
  SiMysql,
  SiGit,
  SiGithub,
  SiPostman,
  SiDotnet,
} from "react-icons/si";
import { FaReact, FaDatabase } from "react-icons/fa";
import { VscVscode } from "react-icons/vsc";

export interface Skill {
  name: string;
  icon: IconType;
  /** Brand color used for the hover glow. */
  color: string;
}

export interface SkillCategory {
  category: string;
  items: Skill[];
}

export const skills: SkillCategory[] = [
  {
    category: "Frontend",
    items: [
      { name: "HTML5", icon: SiHtml5, color: "#E34F26" },
      { name: "CSS3", icon: SiCss, color: "#f59e0b" },
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
      { name: "TypeScript", icon: SiTypescript, color: "#f59e0b" },
      { name: "React.js", icon: SiReact, color: "#f59e0b" },
      { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#f59e0b" },
      { name: "Bootstrap", icon: SiBootstrap, color: "#f59e0b" },
    ],
  },
  {
    category: "Mobile",
    items: [
      { name: "React Native", icon: FaReact, color: "#f59e0b" },
      { name: "Expo", icon: SiExpo, color: "#FFFFFF" },
    ],
  },
  {
    category: "Backend",
    items: [
      { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
      { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
      { name: "PHP", icon: SiPhp, color: "#f59e0b" },
      { name: ".NET", icon: SiDotnet, color: "#f59e0b" },
    ],
  },
  {
    category: "Database",
    items: [
      { name: "MySQL", icon: SiMysql, color: "#f59e0b" },
      { name: "SQL Server", icon: FaDatabase, color: "#CC2927" },
    ],
  },
  {
    category: "Tools",
    items: [
      { name: "Git", icon: SiGit, color: "#F05032" },
      { name: "GitHub", icon: SiGithub, color: "#FFFFFF" },
      { name: "VS Code", icon: VscVscode, color: "#f59e0b" },
      { name: "Postman", icon: SiPostman, color: "#FF6C37" },
    ],
  },
];
