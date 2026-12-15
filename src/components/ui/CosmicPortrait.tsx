"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

type Particle = { x:number; y:number; dx:number; dy:number; r:number; a:number; phase:number; delay:number; edge:boolean };
const random = (n:number) => { const v=Math.sin(n*12.9898+78.233)*43758.5453; return v-Math.floor(v); };
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{v=clamp(v);return v*v*(3-2*v);};

export default function CosmicPortrait({ label }: {label:string}) {
  const boxRef=useRef<HTMLDivElement>(null);
  const imgRef=useRef<HTMLImageElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const reduce=useReducedMotion();
  useEffect(()=>{
    const box=boxRef.current,img=imgRef.current,canvas=canvasRef.current;
    const ctx=canvas?.getContext("2d");
    if(!box||!img||!canvas||!ctx||reduce)return;
    let w=0,h=0,dpr=1,raf=0,visible=false,ready=false,played=false,start=0;
    let px=0,py=0,targetX=0,targetY=0,hover=0,goal=0;
    let left=0,top=0,dw=0,dh=0,ix=0,iy=0,ih=0;
    let particles:Particle[]=[];
    const portrait=document.createElement("canvas"), grain=document.createElement("canvas");
    const pc=portrait.getContext("2d"), gc=grain.getContext("2d");
    let field:Float32Array=new Float32Array(0), mw=0,mh=0;
    let maskBuffer:ImageData|null=null;
    const reset=()=>{img.style.opacity="1";img.style.maskImage="";img.style.webkitMaskImage="";};
    const turbulence=(x:number,y:number)=>Math.sin(x*.035+y*.018)*.48+Math.sin(x*.072-y*.046)*.29+Math.sin(x*.16+y*.103)*.13;
    const influence=(x:number,y:number,r:number)=>{
      const dx=x-px,dy=y-py;
      const swirl=turbulence(x,y)*.25;
      return clamp(1-Math.hypot((dx+dy*.36)/(r*1.24),dy/(r*.86))+swirl);
    };
    function build(){
      if(!box||!img||!canvas||!img.naturalWidth)return;
      w=box.clientWidth;h=box.clientHeight;
      if(!w||!h)return;
      dpr=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      portrait.width=canvas.width;portrait.height=canvas.height;
      mw=Math.ceil(w/3);mh=Math.ceil(h/3);grain.width=mw;grain.height=mh;
      field=new Float32Array(mw*mh);maskBuffer=gc?.createImageData(mw,mh)??null;
      for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){
        field[j*mw+i]=turbulence(i*3,j*3)*.19+(random(j*mw+i+99)-.5)*.28;
      }
      const b=box.getBoundingClientRect(),r=img.getBoundingClientRect();
      ix=r.left-b.left;iy=r.top-b.top;ih=r.height;
      const fit=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
      dw=img.naturalWidth*fit;dh=img.naturalHeight*fit;
      left=ix+(r.width-dw)/2;top=iy;
      const step=w<420?5.5:4.5;
      const sm=document.createElement("canvas");
      sm.width=Math.ceil(dw/step);sm.height=Math.ceil(dh/step);
      if(!sm.width||!sm.height)return;
      const sc=sm.getContext("2d",{willReadFrequently:true});if(!sc)return;
      sc.drawImage(img,0,0,sm.width,sm.height);
      const data=sc.getImageData(0,0,sm.width,sm.height).data;
      const alpha=(x:number,y:number)=>x<0||y<0||x>=sm.width||y>=sm.height?0:data[(y*sm.width+x)*4+3];
      const next:Particle[]=[];
      for(let y=0;y<sm.height;y++)for(let x=0;x<sm.width;x++){
        const n=y*sm.width+x;
        if(alpha(x,y)<145)continue;
        const vx=alpha(x-1,y)-alpha(x+1,y),vy=alpha(x,y-1)-alpha(x,y+1),len=Math.hypot(vx,vy);
        const edge=len>90;
        if(!edge&&random(n*11+1)<.48)continue;
        const sx=left+(x+.5)*dw/sm.width,sy=top+(y+.5)*dh/sm.height;
        if(sy>h*.99||sy<0)continue;
        const angle=random(n*11+2)*Math.PI*2;
        next.push({x:sx,y:sy,dx:edge?vx/len:Math.cos(angle),dy:edge?vy/len:Math.sin(angle),
          r:.32+random(n*11+3)**3*1.35,a:.45+random(n*11+4)*.55,
          phase:random(n*11+5)*6.28,delay:clamp(.1+(1-sy/h)*.62+(random(n*11+6)-.5)*.26),edge});
      }
      particles=next;ready=particles.length>0;
      if(visible&&ready&&!played){played=true;start=performance.now();}
      kick();
    }
    function draw(now:number){
      if(!ctx||!img||!ready)return;
      const t=now/1000;
      const intro=start?1-smooth((now-start)/1900):0;
      if(start&&now-start>=1900)start=0;
      hover+=(goal-hover)*.13;px+=(targetX-px)*.2;py+=(targetY-py)*.2;
      const radius=Math.min(w*.34,145);
      // A real, irregular grain mask on the photograph. No circular CSS hole.
      const active=intro>.002||hover>.008;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      if(active&&pc&&gc&&mw&&mh&&maskBuffer){
        pc.setTransform(dpr,0,0,dpr,0,0);pc.globalCompositeOperation="source-over";
        pc.clearRect(0,0,w,h);pc.drawImage(img,left,top,dw,dh);
        const mask=maskBuffer;
        for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){
          const x=i*3,y=j*3,n=j*mw+i;
          const bottom=smooth((h-y)/(h*.22));
          let cut=0;
          if(intro>.002){
            const boundary=h*(1-intro*1.23)+turbulence(x,y)*38;
            cut=smooth((y-boundary)/45+.5+field[n]);
          }else{
            const v=influence(x,y,radius);
            cut=hover*smooth(v*2.1+field[n]*Math.min(1,v*5)-.21);
          }
          mask.data[n*4+3]=Math.round(255*bottom*(1-cut));
        }
        gc.putImageData(mask,0,0);
        pc.globalCompositeOperation="destination-in";pc.drawImage(grain,0,0,w,h);
        pc.globalCompositeOperation="source-over";
        ctx.drawImage(portrait,0,0,w,h);
        img.style.opacity="0";
      }else reset();
      const light=document.documentElement.dataset.theme==="light";
      ctx.fillStyle=light?"#56677c":"#f0f5ff";
      ctx.strokeStyle=ctx.fillStyle;
      for(const s of particles){
        const wave=Math.sin(t*.9+s.phase);
        let x=s.x,y=s.y,opacity=0;
        // Outward swirl around the outline remains alive even without the mouse.
        if(s.edge){
          const d=10+35*(wave*.5+.5);
          x+=s.dx*d-s.dy*wave*15;y+=s.dy*d+s.dx*wave*15-8;
          opacity=s.a*(.18+.42*(wave*.5+.5));
        }
        if(intro>.002){
          const q=clamp((intro-s.delay+.31)/.62);
          if(q>0){
            const d=q*(60+150*(s.phase/6.28));
            x=s.x+s.dx*d*.7+q*55+Math.sin(s.phase+q*6+t)*q*35;
            y=s.y+s.dy*d*.5-q*95;
            opacity=Math.max(opacity,s.a*smooth(q*4)*(1-q*.28));
          }
        }else if(hover>.005){
          const power=smooth(influence(s.x,s.y,radius)*1.55)*hover;
          if(power>.008){
            const a=s.phase+t*.75;
            const spread=power*(45+120*random(s.phase*19));
            // A curved, asymmetric stream, rather than pushing every dot onto a ring.
            x=s.x+spread*(.65+.42*Math.sin(a)) + Math.sin(a*1.8)*power*42;
            y=s.y-spread*(.52+.45*Math.cos(a)) + Math.cos(a*1.5)*power*32;
            opacity=Math.max(opacity,s.a*smooth(power*3.4));
          }
        }
        opacity*=clamp((h-y)/(h*.13));
        if(opacity<.015)continue;
        ctx.globalAlpha=opacity;
        ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
        if(s.r>1.26){
          // A few sharp diffraction stars, not translucent bubbles.
          ctx.globalAlpha=opacity*.72;ctx.lineWidth=.65;
          ctx.beginPath();ctx.moveTo(x-s.r*2.6,y);ctx.lineTo(x+s.r*2.6,y);
          ctx.moveTo(x,y-s.r*3.4);ctx.lineTo(x,y+s.r*3.4);ctx.stroke();
        }
      }
      ctx.globalAlpha=1;
    }
    function tick(now:number){raf=0;if(!visible||document.hidden)return;draw(now);kick();}
    function kick(){if(!raf&&visible&&ready&&!document.hidden)raf=requestAnimationFrame(tick);}
    function move(e:PointerEvent){
      const r=box!.getBoundingClientRect();targetX=e.clientX-r.left;targetY=e.clientY-r.top;
      if(hover<.025){px=targetX;py=targetY;}goal=1;kick();
    }
    const leave=()=>{goal=0;kick();};
    const resize=new ResizeObserver(build);
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){if(ready&&!played){played=true;start=performance.now();}kick();}
      else{cancelAnimationFrame(raf);raf=0;goal=0;hover=0;reset();}
    },{threshold:.12});
    resize.observe(box);io.observe(box);
    img.addEventListener("load",build);
    box.addEventListener("pointermove",move,{passive:true});box.addEventListener("pointerdown",move,{passive:true});
    box.addEventListener("pointerleave",leave);box.addEventListener("pointerup",leave);box.addEventListener("pointercancel",leave);
    document.addEventListener("visibilitychange",kick);
    if(img.complete)build();
    return()=>{cancelAnimationFrame(raf);resize.disconnect();io.disconnect();reset();img.removeEventListener("load",build);
      box.removeEventListener("pointermove",move);box.removeEventListener("pointerdown",move);box.removeEventListener("pointerleave",leave);
      box.removeEventListener("pointerup",leave);box.removeEventListener("pointercancel",leave);document.removeEventListener("visibilitychange",kick);};
  },[reduce]);
  return (
    <div ref={boxRef} className="relative isolate h-full w-full overflow-hidden" style={{touchAction:"pan-y"}}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-[4%]" style={{background:"radial-gradient(ellipse at 50% 48%, rgb(var(--fg) / .065), transparent 68%)"}} />
      <div className="absolute inset-x-[5%] top-[7%] h-[120%]" style={{maskImage:"linear-gradient(to top, transparent 25%, #000 49%)",WebkitMaskImage:"linear-gradient(to top, transparent 25%, #000 49%)"}}>
        <Image ref={imgRef} src="/profile-cutout.png" alt={label} fill loading="eager" sizes="(max-width: 640px) 90vw, 650px" className="object-contain object-top" />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
