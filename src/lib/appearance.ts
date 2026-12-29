import type { Appearance } from "./types";

// Only the public site's non-sensitive browser choice is stored here. The
// authenticated workspace's existing cloud appearance stays authoritative.
export const PUBLIC_APPEARANCE_KEY="rhythm:public-appearance:v1";
export function normalizeAppearance(value:unknown):Appearance{
  return value==="light"||value==="dark"?value:"system";
}
export function nextAppearance(value:Appearance):Appearance{
  return value==="system"?"light":value==="light"?"dark":"system";
}
export function isDarkAppearance(value:Appearance,systemDark:boolean){
  return value==="dark"||(value==="system"&&systemDark);
}
export function readPublicAppearance():Appearance{
  try{return normalizeAppearance(window.localStorage.getItem(PUBLIC_APPEARANCE_KEY))}catch{return "system"}
}
export function savePublicAppearance(value:Appearance){
  try{window.localStorage.setItem(PUBLIC_APPEARANCE_KEY,value)}catch{/* Session-only theme if storage is unavailable. */}
}
export function applyAppearance(value:Appearance,media:MediaQueryList){
  document.documentElement.classList.toggle("dark",isDarkAppearance(value,media.matches));
}
