"use client";
import {useEffect,useRef} from "react";
import type {ReactNode} from "react";

// Content is visible by default, including without JavaScript. Only off-screen
// content is staged, and it reveals once; focused controls never stay hidden.
export function LandingReveal({children,className=""}:{children:ReactNode;className?:string}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=ref.current;
    if(!node||!window.IntersectionObserver||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(node.getBoundingClientRect().top<window.innerHeight)return;
    node.dataset.reveal="pending";
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        node.dataset.reveal="shown";
        observer.disconnect();
      }
    },{threshold:0.06});
    observer.observe(node);
    return()=>{observer.disconnect();delete node.dataset.reveal};
  },[]);
  return <div ref={ref} className={className} data-landing-reveal>{children}</div>;
}
