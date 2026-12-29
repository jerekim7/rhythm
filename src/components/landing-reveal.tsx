"use client";
import {useCallback,useEffect,useRef} from "react";
import type {ReactNode} from "react";

// Content is visible by default, including without JavaScript. Only off-screen
// content is staged, and it reveals once; focused controls never stay hidden.
export function LandingReveal({children,className="",as:Tag="div",id}:{children:ReactNode;className?:string;as?:"div"|"li"|"details";id?:string}){
  const ref=useRef<HTMLElement|null>(null);
  const setRef=useCallback((element:HTMLElement|null)=>{ref.current=element},[]);
  useEffect(()=>{
    const node=ref.current;
    if(!node||!window.IntersectionObserver||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(node.getBoundingClientRect().top<window.innerHeight)return;
    node.dataset.reveal="pending";
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        if(node.dataset.reveal==="pending")node.dataset.reveal="shown";
        observer.disconnect();
      }
    },{threshold:0.06});
    observer.observe(node);
    return()=>{observer.disconnect();delete node.dataset.reveal};
  },[]);
  return <Tag ref={setRef} id={id} className={className} data-landing-reveal onFocusCapture={()=>{if(ref.current?.dataset.reveal==="pending")ref.current.dataset.reveal="focused"}}>{children}</Tag>;
}
