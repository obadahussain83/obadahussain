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

export type ChatTurn = { role: "user" | "assistant"; text: string };

export function answerPortfolio(question: string, lang: Lang, history: ChatTurn[] = []): Answer {
  const ar = lang === "ar";
  const t = dict[lang];
  const q = normalize(question);
  const chat = q.replace(/[^a-z0-9\u0621-\u064a\s]/g, " ").replace(/\s+/g, " ").trim();
  const starts = (pattern: RegExp) => pattern.test(chat);
  if (starts(/^(كيفك|كيف حالك|كيف الحال|كيف امورك|شو اخبارك|كيف حالكم|how are you|how are u|how s it going|what s up)(\s|$)/)) return {text: ar ? "تمام الحمد لله، شكراً لسؤالك! إنت كيفك اليوم؟ 😊" : "I'm doing well, thanks for asking! How are you today? 😊"};
  if (starts(/^(مرحبا|اهلا|اهلين|هلا|هاي|السلام عليكم|hello|hi|hey)(\s+(فيك|بك|there|everyone))?$/)) return {text: ar ? "أهلاً وسهلاً! 😊 كيفك؟ احكيلي كيف بقدر أساعدك اليوم." : "Hey there! 😊 How can I help you today?"};
  if (starts(/^(صباح الخير|صباح النور|good morning)$/)) return {text: ar ? "صباح النور! إن شاء الله يومك يكون جميل. ☀️" : "Good morning! Hope you have a lovely day. ☀️"};
  if (starts(/^(مساء الخير|مساء النور|good evening)$/)) return {text: ar ? "مساء النور! كيف كان يومك؟" : "Good evening! How was your day?"};
  if (starts(/^(شكرا|شكرا الك|يسلمو|تسلم|يعطيك العافيه|thanks|thank you|thanks a lot)$/)) return {text: ar ? "العفو، بأي وقت! 😊" : "You're welcome! Happy to help. 😊"};
  if (starts(/^(تمام|منيح|الحمد لله|بخير|كويس|good|fine|i m good|i m fine)$/)) return {text: ar ? "الحمد لله، دايماً يا رب! شو حابب نحكي اليوم؟" : "Glad to hear it! What would you like to talk about?"};
  if (starts(/^(مين انت|من انت|شو انت|شو اسمك|ما اسمك|who are you|what is your name|what s your name)$/)) return {text: ar ? "أنا مساعد عبادة الرقمي، بقدر أساعدك تتعرف عليه وعلى شغله وندردش مع بعض." : "I'm Obada's digital assistant. I can tell you about his work and chat with you."};
  if (starts(/^(باي|مع السلامه|تصبح علي خير|bye|goodbye|see you)$/)) return {text: ar ? "مع السلامة! بنحكي قريب إن شاء الله. 👋" : "See you later! Take care. 👋"};
  if (starts(/^(شو بتقدر تعمل|كيف بتقدر تساعدني|شو بتعرف|what can you do|how can you help me)$/)) return {text: ar ? "بقدر أدردش معك وأساعدك تتعرف على مشاريع عبادة وخبرته ومهاراته. اسألني اللي ببالك، وإذا ما عرفت الجواب بحكيلك." : "I can chat with you and share Obada's projects, experience and skills. Ask away; I'll let you know if I can't answer."};
  const has = (...words: string[]) => words.some(w => q.includes(normalize(w)));
  const link = (label: string, href: string) => ({ label, href });
  const projectLink = (slug: string) => (ar ? "" : "/en") + "/projects/" + slug;
  const aboutOwner = has("عباده", "obada");
  const previousQuestions = history.slice(-6).filter(m => m.role === "user").map(m => normalize(m.text)).join(" ");
  const ownerContext = /عباده|obada|مشاريعه|مهاراته|خبرته|his projects|his skills|his experience/.test(previousQuestions);
  const ownerReference = /(?:^|\s)(معه|معاه|الو|اله|فيه|عنه|عليه|عندو|عنده|هو|him|his|he)(?:\s|$)/.test(chat);
  const collaboration = has("اشتغل", "اشغل", "اتعامل", "اتعاون", "تعاون", "شغل", "work with", "working with", "hire", "hiring", "recommend", "contract");
  const advice = has("نصح", "انصح", "تنصح", "رايك", "شو رأيك", "recommend", "should i", "worth", "good choice", "منيح", "كويس", "ثقه", "موثوق");
  if (collaboration && (aboutOwner || ownerReference || ownerContext || has("hire", "توظيف")) && (advice || ownerReference || aboutOwner)) {
    return {text: ar ? "من المشاريع المعروضة، عبادة خيار جيد يستحق التواصل معه، خصوصاً إذا بدك تطور موقع أو تطبيق أو نظام متكامل. عنده خبرة بتطوير الواجهات والخلفية وقواعد البيانات. بنصحك تحكيله عن فكرتك ومتطلباتك وتتفقوا على التفاصيل قبل ما تبدأوا." : "Based on his published projects, Obada is worth talking to, especially if you need a website, app or full-stack system. His portfolio shows frontend, backend and database work. I suggest discussing your requirements, timeline and scope with him before starting.", links:[link(ar ? "شاهد المشاريع" : "View projects", "#projects"),link(ar ? "تواصل مع عبادة" : "Contact Obada", "#contact")]};
  }
  if ((aboutOwner || ownerReference || ownerContext) && advice) return {text: ar ? "حسب أعماله المعروضة، عنده خبرة بتطوير تطبيقات ومواقع وأنظمة متنوعة. أنصحك تشوف المشاريع وتناقش معه احتياجك حتى تعرف إذا خبرته مناسبة إلك." : "His published work includes a range of websites, applications and systems. I suggest reviewing his projects and discussing your needs to see whether his experience fits.", links:[link(ar ? "المشاريع" : "Projects", "#projects"),link(ar ? "تواصل مع عبادة" : "Contact Obada", "#contact")]};
  if ((aboutOwner || ownerReference || ownerContext) && has("احكي معه", "احكي معاه", "اوصل له", "اتواصل معه", "رقمه", "حسابه", "احجز معه", "reach him", "talk to him", "his email", "his number")) return {text: ar ? "أكيد! بتقدر تتواصل مع عبادة من قسم التواصل بالموقع وتبعثله تفاصيل فكرتك." : "Of course! You can reach Obada through the contact section and share your idea.", links:[link(ar ? "تواصل مع عبادة" : "Contact Obada", "#contact")]};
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
  if (has("obada", "عباد") || /^(about me|about him|نبذه عنه|نبذه عنك)$/.test(chat)) return {text:t.about.text,links:[link(ar ? "نبذة عني" : "About me","#about")]};
  return {text:ar ? "ما عندي جواب دقيق لهالسؤال حالياً. ممكن تسألني بطريقة ثانية أو نحكي بموضوع آخر 😊." : "I don't have a reliable answer to that right now. Try rephrasing or asking about something else 😊."};
}

export function portfolioContext(lang: Lang) {
  const t = dict[lang];
  return JSON.stringify({name:site.name, role:site.role, about:t.about.text, experience:t.experience.items, skills:skills.map(s=>({category:s.category,items:s.items.map(i=>i.name)})), projects:projects.map((p,i)=>({title:t.projects.items[i]?.title||p.title, description:t.projects.items[i]?.description||p.description, technologies:p.technologies, type:p.tag}))});
}
