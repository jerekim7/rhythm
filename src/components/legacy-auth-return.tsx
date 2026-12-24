"use client";
import {useEffect} from "react";
import {legacyAuthReturnPath} from "@/lib/access";
export function LegacyAuthReturn(){
  useEffect(()=>{
    const target=legacyAuthReturnPath(window.location.search,window.location.hash);
    if(target)window.location.replace(target);
  },[]);
  return null;
}
