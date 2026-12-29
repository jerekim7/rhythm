"use client";
import {useState} from "react";
import {Menu,X} from "lucide-react";
import styles from "@/app/landing.module.css";

export function LandingNav({hasPreview=false}:{hasPreview?:boolean}){
  const [open,setOpen]=useState(false);
  const links=[...(hasPreview?[{href:"#preview",label:"Workspace"}]:[]),{href:"#how-it-works",label:"How it works"},{href:"#features",label:"Features"},{href:"#faq",label:"FAQ"}];
  return <>
    <button type="button" className={styles.mobileNavButton} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="landing-navigation" onClick={()=>setOpen(v=>!v)}>{open?<X size={20}/>:<Menu size={20}/>}</button>
    <nav id="landing-navigation" className={styles.nav} data-open={open} aria-label="Landing page" onKeyDown={event=>{if(event.key==="Escape")setOpen(false)}}>
      {links.map(link=><a key={link.href} href={link.href} onClick={()=>setOpen(false)}>{link.label}</a>)}
    </nav>
  </>;
}
