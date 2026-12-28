"use client";
import {useEffect,useRef,useState} from "react";
import {applyAppearance,nextAppearance,readPublicAppearance,savePublicAppearance} from "@/lib/appearance";
import { Monitor, Moon, Sun } from "lucide-react";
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
  const next=nextAppearance(theme);

  function cycle(){
    current.current=next;
    savePublicAppearance(next);
    setTheme(next);
    applyAppearance(next,window.matchMedia("(prefers-color-scheme: dark)"));
  }
  const description=`Appearance: ${theme}. Switch to ${next}.`;
  return <button type="button" className="landing-theme-toggle" aria-label={description} title={description} onClick={cycle}><span className="landing-theme-icons" aria-hidden="true"><Monitor data-active={theme==="system"} size={20} strokeWidth={1.8}/><Sun data-active={theme==="light"} size={20} strokeWidth={1.8}/><Moon data-active={theme==="dark"} size={20} strokeWidth={1.8}/></span></button>;
}
