"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FiArrowUpRight, FiSend, FiRefreshCw, FiMessageCircle, FiCpu } from "react-icons/fi";
import Reveal from "@/components/ui/Reveal";
import { useApp } from "@/context/AppProviders";
import { answerPortfolio, type Answer } from "@/data/portfolioAssistant";
import { site } from "@/data/site";

type Message = Answer & { role: "user" | "assistant" };
export default function Services() {
  const {lang, t} = useApp();
  const ar = lang === "ar";
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const prompts = ar ? ["كيفك اليوم؟", "من هو عبادة؟", "ما أبرز مشاريعه؟", "كيف أحمل السيرة الذاتية؟"] : ["How are you today?", "Who is Obada?", "What projects has he built?", "How can I download his CV?"];
  useEffect(()=>{generation.current++;setMessages([]);setInput("");setBusy(false)},[lang]);
  useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[messages,busy]);
  async function ask(value:string) {
    const q=value.trim();if(!q||busy)return;
    const current=++generation.current;
    setInput("");setBusy(true);
    setMessages(prev=>[...prev,{role:"user",text:q}]);
    let result=answerPortfolio(q,lang,messages.slice(-6));
    try {
      const response=await fetch("/api/portfolio-assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q,lang,history:messages.slice(-6).map(m=>({role:m.role,text:m.text}))}),signal:AbortSignal.timeout(12000)});
      if(response.ok){const data=await response.json();if(typeof data.text==="string"&&data.text.trim())result={...result,text:data.text};}
    } catch {}
    if(current!==generation.current)return;
    setMessages(prev=>[...prev,{role:"assistant",...result}]);setBusy(false);
  }
  function reset(){generation.current++;setMessages([]);setInput("");setBusy(false)}
  function submit(e:FormEvent){e.preventDefault();void ask(input)}
  return <section id="services" className="relative scroll-mt-24 pt-20 sm:pt-32">
    <div className="container-px">
      <Reveal className="mb-7 max-w-2xl sm:mb-10">
        <span className="mb-3 block font-mono text-xs font-semibold tracking-[0.22em] text-accent-glow">PORTFOLIO / ASSISTANT</span>
        <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">{t.services.title}</h2>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{t.services.description}</p>
      </Reveal>
      <div className="relative grid overflow-hidden rounded-3xl border border-card/15 bg-night-800 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="relative isolate flex flex-col justify-center overflow-hidden border-b border-card/10 p-6 sm:p-9 lg:border-b-0 lg:border-e">
          <div aria-hidden="true" className="absolute inset-0 -z-10" style={{background:"radial-gradient(ellipse at 50% 10%, rgb(var(--accent) / .13), transparent 70%)"}}/>
          <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-accent/30 bg-accent/10 shadow-glow-sm">
            <span className="absolute -inset-2 rounded-full border border-accent/15 motion-safe:animate-pulse"/>
            <span className="absolute -inset-4 rounded-full border border-accent/10"/>
            <img src={site.profileImage} alt="" className="h-[72px] w-[72px] rounded-full object-cover"/>
            <span className="absolute bottom-0 end-0 flex h-8 w-8 items-center justify-center rounded-full border border-card/20 bg-night-700 text-accent-glow"><FiCpu size={16}/></span>
          </div>
          <p className="font-mono text-[10px] tracking-widest text-accent-glow">OBADA / DIGITAL ASSISTANT</p>
          <h3 className="mt-2 text-2xl font-bold text-fg sm:text-3xl">{ar?"خلّينا نتعرّف":"Let's get acquainted"}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{ar?"عندك سؤال أو حابب تدردش؟ احكي معي عن عبادة ومشاريعه، أو ابدأ محادثة بأي موضوع يهمك.":"Have a question or just want to chat? Ask me about Obada and his work, or start a conversation about a topic that interests you."}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {prompts.map(p=><button key={p} type="button" disabled={busy} onClick={()=>void ask(p)} className="rounded-xl border border-card/15 bg-card/[.03] px-3 py-2 text-xs font-medium text-fg transition-colors hover:border-accent/60 hover:bg-accent/10 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{p}</button>)}
          </div>
        </div>
        <div className="flex min-w-0 flex-col bg-night/60">
          <div className="flex items-center gap-3 border-b border-card/10 px-4 py-4 sm:px-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow"><FiMessageCircle size={20}/></div>
            <div className="min-w-0 flex-1"><div className="font-bold text-fg">Obada Assistant</div><div className="flex items-center gap-1.5 text-[11px] text-muted"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>{ar?"جاهز للإجابة":"Ready to chat"}</div></div>
            <button type="button" onClick={reset} aria-label={ar?"محادثة جديدة":"New chat"} title={ar?"محادثة جديدة":"New chat"} className="rounded-lg p-2 text-muted hover:bg-card/10 hover:text-fg"><FiRefreshCw/></button>
          </div>
          <div ref={list} role="log" aria-live="polite" className="h-[320px] overflow-y-auto overscroll-contain px-4 py-5 sm:h-[360px] sm:px-6">
            <div className="mb-4 flex items-start gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent-glow"><FiCpu size={15}/></span><p className="max-w-[88%] rounded-2xl rounded-ss-sm border border-card/10 bg-night-700 px-4 py-3 text-sm leading-relaxed text-fg">{ar?"أهلاً! أنا مساعد عبادة الرقمي. كيف أقدر أساعدك اليوم؟":"Hi! I'm Obada's digital assistant. What would you like to know?"}</p></div>
            {messages.map((m,i)=><div key={i} className={"mb-4 flex items-start gap-2 "+(m.role==="user"?"justify-end":"")}>
              {m.role==="assistant"&&<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent-glow"><FiCpu size={15}/></span>}
              <div className={"max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed text-fg "+(m.role==="user"?"rounded-se-sm border border-accent/30 bg-accent/10":"rounded-ss-sm border border-card/10 bg-night-700")}>{m.text}
                {m.links?.map(l=><a key={l.href} href={l.href} className="mt-2 flex w-fit items-center gap-1 text-xs font-semibold text-accent-glow hover:underline">{l.label}<FiArrowUpRight/></a>)}
              </div>
            </div>)}
            {busy&&<p className="text-xs text-muted motion-safe:animate-pulse">{ar?"جاري تجهيز الرد...":"Preparing a response..."}</p>}
          </div>
          <form onSubmit={submit} className="border-t border-card/10 p-3 sm:p-5">
            <div className="flex items-center gap-2 rounded-2xl border border-card/15 bg-night-800 p-2 focus-within:border-accent/60">
              <input value={input} onChange={e=>setInput(e.target.value)} maxLength={500} placeholder={ar?"اكتب سؤالك هنا...":"Ask a question..."} aria-label={ar?"سؤالك":"Your question"} className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[16px] text-fg outline-none placeholder:text-muted"/>
              <button type="submit" disabled={busy||!input.trim()} aria-label={ar?"إرسال":"Send"} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/15 text-accent-glow transition hover:bg-accent/25 disabled:opacity-40"><FiSend className="rtl:-scale-x-100" size={18}/></button>
            </div>
            <p className="mt-2 text-center text-[10px] text-muted">{ar?"قد لا تكون جميع الإجابات متاحة أو دقيقة دائماً.":"Some answers may be unavailable or inaccurate."}</p>
          </form>
        </div>
      </div>
    </div>
  </section>
}
