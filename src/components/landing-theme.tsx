"use client";
import {useEffect,useRef,useState} from "react";
import {applyAppearance,normalizeAppearance,readPublicAppearance,savePublicAppearance} from "@/lib/appearance";
import type {Appearance} from "@/lib/types";

export function LandingTheme(){
  const [theme,setTheme]=useState<Appearance>("system");
  const current=useRef<Appearance>("system");
  useEffect(()=>{
    const media=window.matchMedia("(prefers-color-scheme: dark)");
    current.current=readPublicAppearance();
    const apply=()=>applyAppearance(current.current,media);
    apply();
    queueMicrotask(()=>setTheme(current.current));
    media.addEventListener("change",apply);
    return()=>media.removeEventListener("change",apply);
  },[]);
  function change(value:string){
    const next=normalizeAppearance(value);
    current.current=next;
    savePublicAppearance(next);
    setTheme(next);
    applyAppearance(next,window.matchMedia("(prefers-color-scheme: dark)"));
  }
  return <label className="landing-theme"><span className="landing-sr-only">Appearance</span><select aria-label="Appearance" value={theme} onChange={e=>change(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>;
}
