import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { PUBLIC_APPEARANCE_KEY } from "@/lib/appearance";
const inter=Inter({subsets:["latin"],variable:"--font-inter",display:"swap"});
const manrope=Manrope({subsets:["latin"],variable:"--font-manrope",display:"swap"});
export const metadata: Metadata={title:"Rhythm — Work in rhythm",description:"A personal workspace for finding a sustainable rhythm across your commitments.",robots:process.env.VERCEL_ENV==="production"?{index:true,follow:true}:{index:false,follow:false},appleWebApp:{capable:true,title:"Rhythm",statusBarStyle:"default"},metadataBase:new URL("https://workinrhythm.online")};
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:[{media:"(prefers-color-scheme: dark)",color:"#101727"},{media:"(prefers-color-scheme: light)",color:"#F5F3EE"}]};
// Resolve only the anonymous browser preference before painting, without account data.
const appearanceBootstrap = `(()=>{let preference="system";try{preference=localStorage.getItem(${JSON.stringify(PUBLIC_APPEARANCE_KEY)})||"system"}catch{};const dark=preference==="dark"||(preference!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark)})()`;
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:appearanceBootstrap}}/></head><body className={`${inter.variable} ${manrope.variable}`}>{children}</body></html>}
