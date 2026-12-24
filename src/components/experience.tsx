"use client";
import { useEffect, useId, useRef, useState } from "react";
import { CircleHelp, X } from "lucide-react";

export function Help({label, children}:{label:string;children:React.ReactNode}) {
  const id=useId();
  const [open,setOpen]=useState(false);
  const anchor=useRef<HTMLButtonElement>(null);
  const box=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(!open)return;
    function outside(e:PointerEvent){if(!box.current?.contains(e.target as Node))setOpen(false)}
    function escape(e:KeyboardEvent){if(e.key==="Escape"){e.stopPropagation();setOpen(false);anchor.current?.focus()}}
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape,true);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape,true)};
  },[open]);
  return <span className="help-wrap" ref={box}><button ref={anchor} type="button" className="help-btn" aria-label={label} aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>setOpen(v=>!v)}><CircleHelp size={16}/></button>{open&&<span className="help-popover" id={id} role="status">{children}</span>}</span>;
}

export function Dialog({title,children,onClose,busy=false,footer}:{title:string;children:React.ReactNode;onClose:()=>void;busy?:boolean;footer?:React.ReactNode}) {
  const id=useId();
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    const previous=document.activeElement as HTMLElement|null;
    el.showModal();
    el.querySelector<HTMLElement>(".dialog-close")?.focus();
    return()=>{el.close();if(previous?.isConnected)previous.focus()};
  },[]);
  return <dialog ref={ref} className="native-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onClose()}} onClick={e=>{if(e.target===e.currentTarget&&!busy)onClose()}}>
    <div className="dialog-inner"><div className="dialog-heading"><h2 id={id}>{title}</h2><button type="button" className="icon-btn dialog-close" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={20}/></button></div>{children}{footer}</div>
  </dialog>;
}

export const stageHelp = {
  backlog:"Tasks you've captured but haven't committed to starting.",
  ready:"Tasks you've decided are ready to work on.",
  in_progress:"Work you've started but haven't finished. Blocked tasks count towards your limit.",
  done:"Tasks you've completed. Reopen a task if it needs more work.",
};
