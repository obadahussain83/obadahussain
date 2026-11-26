/**
 * Bilingual dictionary (English / Arabic).
 * Icons and brand names live in the /data files; only translatable
 * copy lives here. Array items are index-aligned with the /data arrays.
 */

export type Lang = "en" | "ar";

export const dict = {
  en: {
    dir: "ltr",
    nav: {
      home: "Home",
      about: "About",
      skills: "Skills",
      projects: "Projects",
      reels: "Reels",
      services: "Ask My AI",
      experience: "Developer Cube",
      contact: "Contact",
      cta: "Let's Talk",
    },
    hero: {
      firstName: "Obada",
      lastName: "Hussein",
      role: "Full Stack Developer",
      // One-liner shown under the role on phones, where the description is hidden.
      tagline: "Building fast, modern web apps",
      description:
        "I develop modern web applications, from intuitive user interfaces to robust backend systems, with a focus on performance, usability and clean architecture.",
      cta1: "View My Work",
      cta2: "Contact Me",
      // Cycles under the name (kept in English in both languages, like the role).
      roles: ["Full Stack Developer", "Frontend Engineer", "Backend & APIs", "Mobile Apps"],
    },
    about: {
      eyebrow: "About Me",
      greeting: "Hi, I'm",
      text:
        "I'm a Full Stack Developer passionate about building modern digital products and creating smooth user experiences. I enjoy transforming ideas into functional, responsive and scalable applications, writing clean, maintainable code that stands the test of time.",
      download: "Download CV",
      stats: [
        { label: "Selected Projects" },
        { label: "Technologies" },
      ],
      cards: [
        { label: "Location", value: "Palestine" },
        { label: "Specialization", value: "Computer Engineering" },
        { label: "Experience", value: "Web Development" },
        { label: "Availability", value: "Available for Freelance" },
      ],
    },
    skills: {
      eyebrow: "My Stack",
      title: "Technologies I Work With",
      description:
        "A curated set of tools and technologies I use to design and build full stack applications.",
      categories: {
        Frontend: "Frontend",
        Mobile: "Mobile",
        Backend: "Backend",
        Database: "Database",
        Tools: "Tools",
      } as Record<string, string>,
    },
    projects: {
      eyebrow: "Portfolio",
      title: "Featured Projects",
      description: "A selection of products and platforms I've designed and built.",
      view: "View Project",
      ring: {
        prev: "Previous project",
        next: "Next project",
        hint: "Drag to spin · click a card to bring it forward",
        goTo: "Show project",
      },
      tags: { personal: "Personal", company: "Grids Apps" },
      filters: { all: "All", company: "Company", personal: "Personal" },
      items: [
        {
          title: "Dorosak",
          description:
            "Modern educational platform featuring interactive learning interfaces and AI-assisted experiences.",
        },
        {
          title: "NexStock SaaS Landing Page",
          description:
            "Inventory and stock management system with dashboards, product management and reporting tools.",
        },
        {
          title: "Digital Invitations",
          description:
            "Interactive digital invitation experiences with animations, countdowns, maps and mobile-first layouts.",
        },
        {
          title: "Addha",
          description:
            "A scorekeeping calculator for card games, track rounds, running scores and results in real time. Available on the web and on Google Play.",
        },
        {
          title: "iBook – Interactive Books",
          description: "An educational platform for interactive books, curricula and digital activities.",
        },
        {
          title: "iBook Games",
          description: "Browser-based interactive educational games.",
        },
        {
          title: "EduGames24",
          description: "Educational games and activities for different grade levels.",
        },
        {
          title: "iBook – Books Portal",
          description: "A sign-in portal for educational book services.",
        },
        {
          title: "Ranaura POS",
          description: "A point-of-sale system for sales, products and commercial operations.",
        },
        {
          title: "Ranaura Shop",
          description: "A platform for creating and managing online stores and orders.",
        },
        {
          title: "Ranaura Menu",
          description: "A digital food menu service for restaurants.",
        },
        {
          title: "Ranaura CRM",
          description: "A system for managing customers, orders and workflows.",
        },
        {
          title: "Ranaura Hub",
          description: "A dashboard for customer communication channels and support messages.",
        },
        {
          title: "Taj Mahal POS",
          description: "A system for sales, inventory and point-of-sale operations.",
        },
        {
          title: "GSSP – Ministry of Social Development",
          description: "An online portal associated with the Palestinian Ministry of Social Development’s programs.",
        },
      ],
    },
    reels: {
      eyebrow: "Videos",
      title: "Reels",
      description: "Short clips of my work and designs in motion.",
      play: "Play",
      mute: "Mute",
      unmute: "Unmute",
      close: "Close",
      prev: "Previous video",
      next: "Next video",
      swipe: "Swipe up for the next video",
      items: [
        { title: "Website Tour" },
        { title: "Addha: Card Game Scorekeeper" },
        { title: "Digital Invitations" },
      ],
    },
    services: {
      eyebrow: "Expertise",
      title: "Ask My AI",
      description:
        "Get to know my work through an interactive conversation with my portfolio assistant.",
      proof: "See a real example",
      items: [
        {
          title: "Full Stack Development",
          description:
            "End-to-end web applications across frontend, backend, databases and deployment.",
        },
        {
          title: "Frontend Engineering",
          description:
            "Accessible, performant interfaces built with React, Next.js and TypeScript.",
        },
        {
          title: "Backend & APIs",
          description:
            "Secure, scalable server logic and REST APIs with Laravel, .NET and Node.js.",
        },
        {
          title: "Dashboards & Digital Products",
          description:
            "Data-rich dashboards and polished product experiences, shipped to production.",
        },
      ],
    },
    experience: {
      eyebrow: "Timeline",
      title: "My Journey",
      description: "The path that shaped me as a developer.",
      now: "Now",
      next: "Next chapter: your project?",
      items: [
        {
          period: "Education",
          title: "Computer Engineering",
          subtitle: "An-Najah National University",
          description:
            "Studying core computer engineering and software fundamentals, algorithms and system design.",
        },
        {
          period: "Focus",
          title: "Full Stack Development",
          subtitle: "Web & Digital Products",
          description:
            "Building real-world web applications and digital products across the full stack.",
        },
        {
          period: "Experience",
          title: "Full Stack Developer",
          subtitle: "Grids Apps",
          description:
            "Building and shipping production web and mobile applications end-to-end, crafting responsive interfaces and robust backend services with modern technologies.",
        },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Let's Build Something Together",
      description:
        "Have a project in mind or want to work together? Feel free to contact me.",
      labels: {
        Phone: "Phone",
        Email: "Email",
        WhatsApp: "WhatsApp",
        Location: "Location",
      } as Record<string, string>,
      whatsappValue: "Chat on WhatsApp",
      status: "Available for new projects",
      localTime: "My local time",
      reply: "Typical reply",
      replyValue: "Within a few hours",
      copy: "Copy",
      copied: "Copied!",
      call: "Call",
      open: "Open",
      form: {
        typeLabel: "What are you building?",
        types: ["Website", "Web app", "Dashboard", "Mobile app", "Other"],
        via: "Opens WhatsApp with your message ready to send.",
        next: "Next",
        back: "Back",
        typeLine: "Project",
        name: "Your name",
        email: "Your email",
        phone: "Your phone (optional)",
        message: "Tell me about your project...",
        send: "Send Message",
        sent: "Message Sent!",
        errName: "Name is required.",
        errEmailReq: "Email is required.",
        errEmailValid: "Enter a valid email.",
        errPhone: "Enter a valid phone number.",
        errMsgReq: "Message is required.",
        errMsgLen: "Message should be at least 10 characters.",
      },
    },
    footer: {
      rights: "All rights reserved.",
      tagline: "Crafting fast, modern web experiences, from Palestine to the world.",
      explore: "Explore",
      contact: "Get in touch",
      follow: "Follow",
      top: "Back to top",
      built: "Designed & built by Obada Hussein",
    },
    toggles: { lang: "العربية", theme: "Theme" },
  },

  ar: {
    dir: "rtl",
    nav: {
      home: "الرئيسية",
      about: "نبذة عني",
      skills: "المهارات",
      projects: "المشاريع",
      reels: "ريلز",
      services: "اسألني",
      experience: "مكعب المطوّر",
      contact: "تواصل",
      cta: "لنتحدّث",
    },
    hero: {
      firstName: "عبادة",
      lastName: "حسين",
      role: "مطوّر Full Stack",
      tagline: "أبني تطبيقات ويب سريعة وحديثة",
      description:
        "أطوّر تطبيقات ويب حديثة، من واجهات مستخدم سلسة إلى أنظمة خلفية قوية، مع التركيز على الأداء وسهولة الاستخدام والبنية النظيفة.",
      cta1: "شاهد أعمالي",
      cta2: "تواصل معي",
      roles: ["Full Stack Developer", "Frontend Engineer", "Backend & APIs", "Mobile Apps"],
    },
    about: {
      eyebrow: "نبذة عني",
      greeting: "مرحبًا، أنا",
      text:
        "أنا مطوّر Full Stack شغوف ببناء منتجات رقمية حديثة وخلق تجارب مستخدم سلسة. أستمتع بتحويل الأفكار إلى تطبيقات عملية وسريعة الاستجابة وقابلة للتوسّع، بكتابة كود نظيف وقابل للصيانة يصمد أمام الزمن.",
      download: "تحميل السيرة الذاتية",
      stats: [
        { label: "مشاريع مختارة" },
        { label: "تقنية" },
      ],
      cards: [
        { label: "الموقع", value: "فلسطين" },
        { label: "التخصّص", value: "هندسة الحاسوب" },
        { label: "الخبرة", value: "تطوير الويب" },
        { label: "التوفّر", value: "متاح للعمل الحر" },
      ],
    },
    skills: {
      eyebrow: "أدواتي",
      title: "التقنيات التي أعمل بها",
      description:
        "مجموعة مختارة من الأدوات والتقنيات التي أستخدمها لتصميم وبناء تطبيقات متكاملة.",
      categories: {
        Frontend: "الواجهة الأمامية",
        Mobile: "الموبايل",
        Backend: "الواجهة الخلفية",
        Database: "قواعد البيانات",
        Tools: "الأدوات",
      } as Record<string, string>,
    },
    projects: {
      eyebrow: "أعمالي",
      title: "مشاريع مختارة",
      description: "مجموعة من المنتجات والمنصّات التي صمّمتها وبنيتها.",
      view: "عرض المشروع",
      ring: {
        prev: "المشروع السابق",
        next: "المشروع التالي",
        hint: "اسحب لتدوير الحلقة · اضغط على بطاقة لتقديمها",
        goTo: "اعرض المشروع",
      },
      tags: { personal: "مشروع شخصي", company: "Grids Apps" },
      filters: { all: "الكل", company: "شركة", personal: "شخصي" },
      items: [
        {
          title: "Dorosak",
          description:
            "منصّة تعليمية حديثة تتميّز بواجهات تعلّم تفاعلية وتجارب مدعومة بالذكاء الاصطناعي.",
        },
        {
          title: "NexStock SaaS Landing Page",
          description:
            "نظام لإدارة المخزون والبضائع مع لوحات تحكّم وإدارة المنتجات وأدوات تقارير.",
        },
        {
          title: "Digital Invitations",
          description:
            "تجارب دعوات رقمية تفاعلية مع حركات وعدّادات تنازلية وخرائط وتصاميم تناسب الموبايل أولاً.",
        },
        {
          title: "عدّها",
          description:
            "حاسبة نقاط لألعاب الشدّة، تتبّع الجولات والنقاط والنتائج لحظياً. متوفّر كموقع ويب وعلى Google Play.",
        },
        {
          title: "iBook – الكتب التفاعلية",
          description: "منصة تعليمية للكتب والمناهج التفاعلية والأنشطة الرقمية.",
        },
        {
          title: "iBook Games",
          description: "موقع لتشغيل الألعاب التعليمية التفاعلية عبر المتصفح.",
        },
        {
          title: "EduGames24",
          description: "منصة تضم ألعاباً وأنشطة تعليمية لمختلف الفئات الدراسية.",
        },
        {
          title: "iBook – بوابة الكتب",
          description: "بوابة تسجيل الدخول إلى خدمات الكتب التعليمية.",
        },
        {
          title: "Ranaura POS",
          description: "نظام نقاط بيع لإدارة المبيعات والمنتجات والعمليات التجارية.",
        },
        {
          title: "Ranaura Shop",
          description: "منصة لإنشاء وإدارة المتاجر الإلكترونية والطلبات.",
        },
        {
          title: "Ranaura Menu",
          description: "خدمة لعرض قوائم الطعام الرقمية للمطاعم.",
        },
        {
          title: "Ranaura CRM",
          description: "نظام لإدارة العملاء والطلبات وسير العمل.",
        },
        {
          title: "Ranaura Hub",
          description: "لوحة لإدارة قنوات التواصل مع العملاء ورسائل الدعم.",
        },
        {
          title: "Taj Mahal POS",
          description: "نظام لإدارة المبيعات والمخزون وعمليات نقاط البيع.",
        },
        {
          title: "GSSP – وزارة التنمية الاجتماعية",
          description: "بوابة إلكترونية مرتبطة ببرامج وزارة التنمية الاجتماعية الفلسطينية.",
        },
      ],
    },
    reels: {
      eyebrow: "فيديوهات",
      title: "ريلز",
      description: "لقطات قصيرة من أعمالي وتصاميمي بالحركة.",
      play: "تشغيل",
      mute: "كتم الصوت",
      unmute: "تشغيل الصوت",
      close: "إغلاق",
      prev: "الفيديو السابق",
      next: "الفيديو التالي",
      swipe: "اسحب لفوق للفيديو التالي",
      items: [
        { title: "جولة في الموقع" },
        { title: "عدّها: حاسبة الشدّة" },
        { title: "الدعوات الرقمية" },
      ],
    },
    services: {
      eyebrow: "الخبرات",
      title: "اسأل مساعدي الذكي",
      description: "تعرّف على خبراتي ومشاريعي ومهاراتي من خلال محادثة تفاعلية مع مساعدي الرقمي.",
      proof: "شاهد مثالًا حقيقيًا",
      items: [
        {
          title: "تطوير Full Stack",
          description:
            "تطبيقات ويب متكاملة تغطّي الواجهة الأمامية والخلفية وقواعد البيانات والنشر.",
        },
        {
          title: "هندسة الواجهة الأمامية",
          description:
            "واجهات سهلة الوصول وعالية الأداء مبنية بـ React و Next.js و TypeScript.",
        },
        {
          title: "الواجهة الخلفية وواجهات API",
          description:
            "منطق خادم آمن وقابل للتوسّع وواجهات REST باستخدام Laravel و .NET و Node.js.",
        },
        {
          title: "لوحات التحكّم والمنتجات الرقمية",
          description:
            "لوحات تحكّم غنية بالبيانات وتجارب منتجات متقنة، جاهزة للإنتاج.",
        },
      ],
    },
    experience: {
      eyebrow: "المسيرة",
      title: "رحلتي",
      description: "الطريق الذي شكّلني كمطوّر.",
      now: "الآن",
      next: "الفصل القادم: مشروعك؟",
      items: [
        {
          period: "التعليم",
          title: "هندسة الحاسوب",
          subtitle: "جامعة النجاح الوطنية",
          description:
            "دراسة أساسيات هندسة الحاسوب والبرمجيات والخوارزميات وتصميم الأنظمة.",
        },
        {
          period: "التركيز",
          title: "تطوير Full Stack",
          subtitle: "منتجات الويب والرقمية",
          description:
            "بناء تطبيقات ويب ومنتجات رقمية واقعية عبر كامل المكدّس التقني.",
        },
        {
          period: "الخبرة",
          title: "مطوّر Full Stack",
          subtitle: "شركة Grids Apps",
          description:
            "تطوير وإطلاق تطبيقات ويب وموبايل إنتاجية بشكل كامل، بناء واجهات متجاوبة وخدمات خلفية متينة باستخدام تقنيات حديثة.",
        },
      ],
    },
    contact: {
      eyebrow: "تواصل",
      title: "لنبنِ شيئاً معاً",
      description: "لديك مشروع في بالك أو ترغب بالعمل معاً؟ لا تتردّد بالتواصل معي.",
      labels: {
        Phone: "الهاتف",
        Email: "البريد الإلكتروني",
        WhatsApp: "واتساب",
        Location: "الموقع",
      } as Record<string, string>,
      whatsappValue: "محادثة عبر واتساب",
      status: "متاح لمشاريع جديدة",
      localTime: "الوقت عندي الآن",
      reply: "سرعة الرد",
      replyValue: "خلال ساعات قليلة",
      copy: "نسخ",
      copied: "تم النسخ!",
      call: "اتصال",
      open: "فتح",
      form: {
        typeLabel: "ما الذي تريد بناءه؟",
        types: ["موقع", "تطبيق ويب", "لوحة تحكم", "تطبيق موبايل", "أخرى"],
        via: "سيفتح واتساب ورسالتك جاهزة للإرسال.",
        next: "التالي",
        back: "رجوع",
        typeLine: "نوع المشروع",
        name: "اسمك",
        email: "بريدك الإلكتروني",
        phone: "رقم هاتفك (اختياري)",
        message: "أخبرني عن مشروعك...",
        send: "إرسال الرسالة",
        sent: "تم إرسال الرسالة!",
        errName: "الاسم مطلوب.",
        errEmailReq: "البريد الإلكتروني مطلوب.",
        errEmailValid: "أدخل بريداً إلكترونياً صحيحاً.",
        errPhone: "أدخل رقم هاتف صحيح.",
        errMsgReq: "الرسالة مطلوبة.",
        errMsgLen: "يجب ألا تقل الرسالة عن 10 أحرف.",
      },
    },
    footer: {
      rights: "جميع الحقوق محفوظة.",
      tagline: "أصنع تجارب ويب حديثة وسريعة، من فلسطين إلى العالم.",
      explore: "استكشف",
      contact: "تواصل",
      follow: "تابعني",
      top: "العودة للأعلى",
      built: "صُمّم وطُوّر بواسطة عبادة حسين",
    },
    toggles: { lang: "English", theme: "المظهر" },
  },
} as const;

export type Dict = (typeof dict)["en"];
