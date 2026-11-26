"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiBookOpen, FiBox, FiCode, FiBriefcase, FiGrid, FiTrendingUp, FiUser, FiRotateCw, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { journey } from "@/data/experience";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApp } from "@/context/AppProviders";

const faces = [
  {en:"About",ar:"نبذة عني",icon:FiUser,transform:"rotateY(0deg)",normal:[0,0,1],x:-12,y:-20,code:"01 / IDENTITY"},
  {en:"Education",ar:"التعليم",icon:FiBookOpen,transform:"rotateY(90deg)",normal:[1,0,0],x:-12,y:-108,code:"02 / FOUNDATION"},
  {en:"Skills",ar:"المهارات",icon:FiCode,transform:"rotateY(180deg)",normal:[0,0,-1],x:-12,y:-200,code:"03 / TOOLKIT"},
  {en:"Experience",ar:"الخبرة",icon:FiBriefcase,transform:"rotateY(-90deg)",normal:[-1,0,0],x:-12,y:72,code:"04 / EXPERIENCE"},
  {en:"Projects",ar:"المشاريع",icon:FiGrid,transform:"rotateX(90deg)",normal:[0,-1,0],x:-73,y:-12,code:"05 / PRODUCTS"},
  {en:"Future",ar:"المستقبل",icon:FiTrendingUp,transform:"rotateX(-90deg)",normal:[0,1,0],x:73,y:12,code:"06 / NEXT"},
] as const;
type Angles={x:number;y:number};
const rad=(a:number)=>a*Math.PI/180;
const near=(from:number,to:number)=>from+((((to-from)%360)+540)%360-180);
function nearestFace(a:Angles){
  const x=rad(a.x),y=rad(a.y);
  const v=[-Math.sin(y)*Math.cos(x),Math.sin(x),Math.cos(y)*Math.cos(x)];
  let index=0,max=-Infinity;
  faces.forEach((f,i)=>{const d=f.normal.reduce<number>((sum,n,j)=>sum+n*v[j],0);if(d>max){max=d;index=i}});
  return index;
}

export default function Experience(){
  const {lang,t}=useApp();const ar=lang==="ar";const reduced=useReducedMotion();
  const [active,setActive]=useState(0);
  const [angle,setAngle]=useState<Angles>({x:faces[0].x,y:faces[0].y});
  const [dragging,setDragging]=useState(false);
  const angleRef=useRef(angle);
  const drag=useRef<{id:number;x:number;y:number;start:Angles}|null>(null);
  const face=faces[active];const Icon=face.icon;
  const details=active===0?{
    title:ar?"مطوّر Full Stack":"Full Stack Developer",subtitle:ar?"عبادة حسين":"Obada Hussein",description:t.about.text,highlights:["Computer Engineering","Web","Mobile"]
  }:active<=3?{...t.experience.items[active-1],highlights:journey[active-1].highlights}:active===4?{
    title:ar?"من الفكرة إلى المنتج":"From idea to product",subtitle:ar?"مشاريع وأنظمة رقمية":"Digital products & platforms",
    description:ar?"أعمل على منتجات رقمية متنوعة في التعليم والتجارة وإدارة الأعمال، من المنصات التفاعلية إلى أنظمة نقاط البيع ولوحات التحكم.":"I work on digital products across education, commerce and business management, from interactive platforms to point-of-sale systems and dashboards.",
    highlights:["Dorosak","iBook","EduGames24","Ranaura","Taj Mahal POS"]
  }:{
    title:ar?"الفصل القادم":"The next chapter",subtitle:ar?"التطوّر والابتكار المستمر":"Continuous growth & innovation",
    description:ar?"أطمح إلى بناء منتجات رقمية أكثر تأثيراً، وتوسيع خبرتي وتحويل الأفكار إلى حلول عملية.":"I aim to build more impactful digital products, grow my expertise and turn ideas into practical solutions.",
    highlights:["Innovation","Product Engineering","Continuous Learning"]
  };
  function update(a:Angles){angleRef.current=a;setAngle(a)}
  function select(i:number){const n=(i+faces.length)%faces.length;setActive(n);const f=faces[n];update({x:near(angleRef.current.x,f.x),y:near(angleRef.current.y,f.y)})}
  function start(e:PointerEvent<HTMLDivElement>){if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...angleRef.current}};setDragging(true)}
  function move(e:PointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;update({x:d.start.x-(e.clientY-d.y)*.55,y:d.start.y+(e.clientX-d.x)*.65})}
  function end(e:PointerEvent<HTMLDivElement>){if(drag.current?.id!==e.pointerId)return;drag.current=null;setDragging(false);select(nearestFace(angleRef.current))}
  return <section id="experience" className="relative overflow-hidden py-16 sm:py-28">
    <div className="container-px">
      <SectionHeading title={ar?"مكعب المطوّر":"The Developer Cube"} description={ar?"ستة أوجه، وستة جوانب من رحلتي. دوّر المكعب واكتشف ما وراء كل وجه.":"Six faces, six sides of my story. Rotate the cube to discover what each one represents."}/>
      <div className="overflow-hidden rounded-[30px] border border-card/15 bg-night-800">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card/10 px-4 py-3 sm:px-6">
          <span dir="ltr" className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[.17em] text-muted sm:text-xs"><FiBox className="text-accent-glow"/> INTERACTIVE / 3D CUBE</span>
          <button type="button" onClick={()=>select(0)} className="inline-flex items-center gap-2 rounded-lg border border-card/15 px-3 py-1.5 text-xs text-muted hover:text-fg"><FiRotateCw/>{ar?"إعادة الضبط":"Reset view"}</button>
        </div>
        <div className="grid min-w-0 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative isolate flex min-w-0 flex-col items-center overflow-hidden bg-night/35 px-3 py-7 sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{backgroundImage:"radial-gradient(rgb(var(--fg) / .10) .7px, transparent .7px), radial-gradient(ellipse at center, rgb(var(--accent) / .13), transparent 70%)",backgroundSize:"20px 20px,100% 100%"}}/>
            <div dir="ltr" role="group" aria-label={ar?"مكعب ثلاثي الأبعاد، اسحب لتدويره أو استخدم الأزرار":"3D cube, drag to rotate or use the buttons"}
              className={"relative flex h-[320px] w-full touch-pan-y select-none items-center justify-center sm:h-[410px] "+(dragging?"cursor-grabbing":"cursor-grab")}
              style={{perspective:"1000px",touchAction:"none","--cube":"clamp(145px, 45vw, 218px)"} as CSSProperties}
              onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
              <div aria-hidden="true" className="pointer-events-none absolute bottom-[7%] h-10 w-[56%] rounded-[100%] bg-accent/15 blur-xl"/>
              <div aria-hidden="true" className="pointer-events-none absolute bottom-[5%] h-[42px] w-[66%] rounded-[100%] border border-accent/20"/>
              <div className="relative" style={{width:"var(--cube)",height:"var(--cube)",transformStyle:"preserve-3d",transform:"rotateX("+angle.x+"deg) rotateY("+angle.y+"deg)",transition:dragging||reduced?"none":"transform 650ms cubic-bezier(.2,.8,.2,1)"}}>
                {faces.map((f,i)=>{const F=f.icon;const selected=active===i;return <div key={f.en} className="absolute inset-0 flex flex-col justify-between overflow-hidden border p-3 sm:p-5" style={{
                  transform:f.transform+" translateZ(calc(var(--cube) / 2))",backfaceVisibility:"hidden",
                  borderColor:selected?"rgb(var(--accent-glow) / .8)":"rgb(var(--fg) / .26)",
                  background:"linear-gradient(145deg,rgb(var(--bg-700)),rgb(var(--bg-800)) 70%,rgb(var(--bg-600)))",
                  boxShadow:selected?"inset 0 0 26px rgb(var(--accent) / .18)":"inset 0 0 16px rgb(var(--fg) / .04)"
                }}>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-2 border border-card/10"/>
                  <span className="relative font-mono text-[8px] font-semibold tracking-widest text-muted sm:text-[10px]">{f.code}</span>
                  <div className="relative flex flex-col items-center gap-2 text-center"><F className="text-accent-glow" size={34}/><span dir={ar?"rtl":"ltr"} className="text-sm font-bold text-fg sm:text-lg">{ar?f.ar:f.en}</span></div>
                  <div className="relative flex items-center justify-between"><span className="font-mono text-[9px] text-muted">OBADA / 0{i+1}</span><span className={"h-2 w-2 rounded-full "+(selected?"bg-accent shadow-glow-sm":"bg-card/25")}/></div>
                </div>})}
              </div>
            </div>
            <p className="text-center text-xs text-muted">{ar?"اسحب المكعب بالماوس أو اللمس لتدويره":"Drag with your mouse or touch to rotate"}</p>
          </div>
          <div aria-live="polite" className="flex min-w-0 flex-col justify-center border-t border-card/10 bg-night/60 p-5 sm:p-8 lg:border-s lg:border-t-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={active} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-5}} transition={{duration:reduced?0:.2}}>
                <div className="flex items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent-glow"><Icon size={23}/></span><div><p dir="ltr" className="font-mono text-[10px] tracking-widest text-muted">FACE {String(active+1).padStart(2,"0")} / 06</p><p className="mt-1 text-xs font-semibold text-accent-glow">{ar?face.ar:face.en}</p></div></div>
                <h3 className="mt-5 text-2xl font-bold tracking-tight text-fg sm:text-3xl">{details.title}</h3>
                <p className="mt-2 text-sm font-semibold text-accent-glow">{details.subtitle}</p>
                <p className="mt-4 text-sm leading-[1.9] text-muted sm:text-base">{details.description}</p>
                <div dir="ltr" className="mt-5 flex flex-wrap gap-2">{details.highlights.map(h=><span key={h} className="rounded-lg border border-card/15 bg-card/[.04] px-2.5 py-1.5 font-mono text-[11px] text-fg">{h}</span>)}</div>
                {active>=4&&<a href={active===4?"#projects":"#contact"} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent-glow hover:underline">{active===4?(ar?"استكشف المشاريع":"Explore projects"):t.experience.next}<FiArrowUpRight className="rtl:-scale-x-100"/></a>}
              </motion.div>
            </AnimatePresence>
            <div className="mt-7 flex items-center justify-between border-t border-card/10 pt-4">
              <button type="button" onClick={()=>select(active-1)} aria-label={ar?"السابق":"Previous"} className="rounded-xl border border-card/15 p-2.5 text-fg hover:border-accent/50"><FiChevronLeft className="rtl:rotate-180"/></button>
              <div className="flex gap-1.5">{faces.map((f,i)=><button key={f.en} type="button" onClick={()=>select(i)} aria-label={ar?f.ar:f.en} aria-pressed={active===i} className="flex h-8 w-5 items-center justify-center"><span className={active===i?"h-2 w-4 rounded-full bg-accent":"h-2 w-2 rounded-full bg-card/25"}/></button>)}</div>
              <button type="button" onClick={()=>select(active+1)} aria-label={ar?"التالي":"Next"} className="rounded-xl border border-card/15 p-2.5 text-fg hover:border-accent/50"><FiChevronRight className="rtl:rotate-180"/></button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-card/10 p-3 sm:grid-cols-6 sm:p-4">
          {faces.map((f,i)=>{const F=f.icon;return <button key={f.en} type="button" aria-pressed={active===i} onClick={()=>select(i)} className={"flex min-w-0 flex-col items-center gap-2 rounded-xl border p-3 text-center text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-accent "+(active===i?"border-accent/50 bg-accent/10 text-fg":"border-card/10 text-muted hover:border-accent/40 hover:text-fg")}><F className="text-accent-glow" size={18}/><span>{ar?f.ar:f.en}</span></button>})}
        </div>
      </div>
    </div>
  </section>
}
