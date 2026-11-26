import { dict, type Lang } from "@/i18n/dict";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import { site } from "@/data/site";

export type Answer = { text: string; links?: { label: string; href: string }[] };
const normalize = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[\u064b-\u065f\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const aliases: Record<string, string[]> = {
  dorosak: ["دروسك", "dorosak"], nexstock: ["nexstock", "نكس ستوك"],
  "digital-invitations": ["دعوات", "invitation"], addha: ["addha", "عدها", "عدّها", "الشده"],
  "ibook-interactive": ["ibook", "اي بوك", "ايبوك", "الكتب التفاعليه"], "ibook-games": ["ibook games", "العاب اي بوك"], "ibook-portal": ["books portal", "بوابه الكتب"],
  edugames24: ["edugames24", "edu games", "ايديو جيمز"],
  "ranaura-pos": ["ranaura pos", "رانورا pos", "رانورا نقاط البيع"],
  "ranaura-shop": ["ranaura shop", "رانورا شوب"], "ranaura-menu": ["ranaura menu", "رانورا منيو"],
  "ranaura-crm": ["ranaura crm", "رانورا crm"], "ranaura-hub": ["ranaura hub", "رانورا هب"],
  "taj-mahal-pos": ["taj mahal", "تاج محل"], gssp: ["gssp", "الوزاره", "التنميه الاجتماعيه", "ministry"],
};

export function answerPortfolio(question: string, lang: Lang): Answer {
  const ar = lang === "ar";
  const t = dict[lang];
  const q = normalize(question);
  const has = (...words: string[]) => words.some(w => q.includes(normalize(w)));
  const link = (label: string, href: string) => ({ label, href });
  const projectLink = (slug: string) => (ar ? "" : "/en") + "/projects/" + slug;
  const found = projects.map((p, i) => ({ p, i, score: Math.max(0, ...[p.slug, p.title, ...(aliases[p.slug] || [])].map(a => has(a) ? normalize(a).length : 0)) })).sort((a,b) => b.score - a.score)[0];
  if (found?.score) {
    const {p, i} = found;
    const item = t.projects.items[i];
    return {text: (item?.title || p.title) + "\n" + (item?.description || p.description) + (p.technologies.length ? "\n" + (ar ? "التقنيات: " : "Technologies: ") + p.technologies.join(" · ") : ""), links: [link(ar ? "تفاصيل المشروع" : "Project details", projectLink(p.slug))]};
  }
  if (has("cv", "resume", "résumé", "سيره", "تحميل", "سي في")) return {text: ar ? "يمكنك تحميل السيرة الذاتية للاطلاع على الخبرات والمهارات والمشاريع." : "Download the CV to explore experience, skills and projects.", links:[link(ar ? "تحميل السيرة الذاتية PDF" : "Download CV (PDF)", site.cvUrl)]};
  if (has("contact", "email", "whatsapp", "hire", "freelance", "تواصل", "واتس", "ايميل", "بريد", "توظيف", "فريلانس", "متاح", "تكلف", "سعر")) return {text: ar ? "يمكنك التواصل مع عبادة لمناقشة مشروع أو فرصة عمل من خلال قسم التواصل. يتم تحديد التفاصيل والتكلفة حسب متطلبات المشروع." : "Reach out through the contact section to discuss a project or job opportunity. Scope and pricing depend on the requirements.", links:[link(ar ? "تواصل معي" : "Contact me", "#contact")]};
  if (has("github", "linkedin", "انستغرام", "instagram", "جيت هب", "لينكد", "social")) return {text: ar ? "هذه حسابات عبادة العامة." : "Here are Obada's public profiles.", links:[link("GitHub",site.socials.github),link("LinkedIn",site.socials.linkedin),link("Instagram",site.socials.instagram)]};
  if (has("education", "university", "degree", "student", "جامعه", "دراس", "تعليم", "تخصص", "هندسه", "تخرج")) return {text: t.experience.items[0].title + " — " + t.experience.items[0].subtitle + "\n" + t.experience.items[0].description, links:[link(ar ? "رحلتي" : "Journey", "#experience")]};
  if (has("experience", "career", "grids", "خبر", "وظيف", "شركه", "رحله", "مسير")) return {text: t.experience.items.map(x=>x.title+" — "+x.subtitle+"\n"+x.description).join("\n\n"), links:[link(ar ? "رحلتي" : "Journey", "#experience")]};
  const tech = skills.flatMap(s=>s.items).filter(s=>has(s.name) || (s.name === "React.js" && has("react")) || (s.name === "Next.js" && has("nextjs"))).map(s=>s.name);
  if (tech.length) {
    const matches = projects.filter(p=>p.technologies.some(v=>tech.some(x=>normalize(v).replace(".js","")===normalize(x).replace(".js",""))));
    return {text: (ar ? "من التقنيات المدرجة في ملف عبادة: " : "Technologies listed in Obada's portfolio: ") + tech.join(" · ") + (matches.length ? "\n" + (ar ? "من المشاريع المرتبطة بها:" : "Related projects:") + "\n" + matches.slice(0,5).map(p=>p.title).join(" · ") : ""), links:matches.slice(0,3).map(p=>link(p.title,projectLink(p.slug)))};
  }
  if (has("project", "work", "portfolio", "مشروع", "مشاريع", "اعمال", "انظمه", "انجاز")) return {text:(ar ? "من المشاريع المعروضة في الموقع:" : "Featured portfolio projects:") + "\n"+projects.slice(0,6).map(p=>p.title).join(" · ")+"\n"+(ar ? "اسألني عن اسم أي مشروع للتعرف عليه." : "Ask me about a project by name for more details."), links:[link(ar ? "جميع المشاريع" : "All projects","#projects")]};
  if (has("skill", "stack", "technolog", "framework", "مهار", "تقني", "برمج", "لغات", "ادوات", "backend", "frontend", "database", "mobile", "واجه", "موبايل", "داتا")) return {text:skills.map(s=>(t.skills.categories[s.category] || s.category)+": "+s.items.map(i=>i.name).join(" · ")).join("\n"),links:[link(ar ? "شاهد الأعمال" : "View projects","#projects")]};
  if (has("who", "about", "obada", "عباد", "من هو", "مين", "عرف", "نبذه", "مرحبا", "اهلا", "hello", "hi")) return {text:t.about.text,links:[link(ar ? "نبذة عني" : "About me","#about")]};
  return {text:ar ? "لا أملك معلومات مؤكدة عن هذا السؤال. جرّب السؤال عن مشروع محدد أو المهارات أو الخبرة أو السيرة الذاتية." : "I don't have verified information about that question. Try asking about a specific project, skills, experience or the CV."};
}

export function portfolioContext(lang: Lang) {
  const t = dict[lang];
  return JSON.stringify({name:site.name, role:site.role, about:t.about.text, experience:t.experience.items, skills:skills.map(s=>({category:s.category,items:s.items.map(i=>i.name)})), projects:projects.map((p,i)=>({title:t.projects.items[i]?.title||p.title, description:t.projects.items[i]?.description||p.description, technologies:p.technologies, type:p.tag}))});
}
