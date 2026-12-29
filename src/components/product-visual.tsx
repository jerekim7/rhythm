"use client";
import Image from "next/image";
import {useRef,useState} from "react";
import type {PointerEvent} from "react";
import {LayoutDashboard,Columns3} from "lucide-react";
import {LandingReveal} from "@/components/landing-reveal";
import styles from "@/app/landing.module.css";

import {screenshots} from "@/lib/product-screenshots";

export function ProductVisual(){
  const [active,setActive]=useState(0);
  const frame=useRef<HTMLDivElement>(null);
  const shot=screenshots[active];
  if(!shot)return null;

  function tilt(event:PointerEvent<HTMLDivElement>){
    if(event.pointerType!=="mouse"||!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches)return;
    const bounds=event.currentTarget.getBoundingClientRect();
    const x=Math.min(1,Math.max(0,(event.clientX-bounds.left)/bounds.width));
    const y=Math.min(1,Math.max(0,(event.clientY-bounds.top)/bounds.height));
    frame.current?.style.setProperty("--tilt-x",`${(0.5-y)*5}deg`);
    frame.current?.style.setProperty("--tilt-y",`${(x-0.5)*6}deg`);
  }
  function reset(){
    frame.current?.style.removeProperty("--tilt-x");
    frame.current?.style.removeProperty("--tilt-y");
  }
  return <section id="preview" className={styles.productSection} aria-label="Workspace preview">
    <LandingReveal>
      <div className={styles.productControls} aria-label="Preview views">
        {screenshots.map((item,index)=>{
          const Icon=index===0?LayoutDashboard:Columns3;
          return <button type="button" key={item.src} aria-pressed={active===index} aria-controls="product-preview-image" onClick={()=>{reset();setActive(index)}}><Icon size={16} aria-hidden="true"/>{item.label}</button>
        })}
      </div>
      <figure className={styles.productFigure}>
        <div className={styles.productPerspective} onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
          <div ref={frame} className={styles.productFrame} id="product-preview-image">
            <Image key={shot.src} src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes="(max-width: 767px) 92vw, (max-width: 1240px) 94vw, 1160px" className={styles.productImage}/>
          </div>
        </div>
        <figcaption aria-live="polite" className={styles.productCaption}>{shot.description}</figcaption>
      </figure>
    </LandingReveal>
  </section>;
}
