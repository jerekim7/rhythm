import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
const inter=Inter({subsets:["latin"],variable:"--font-inter",display:"swap"});
const manrope=Manrope({subsets:["latin"],variable:"--font-manrope",display:"swap"});
export const metadata: Metadata={title:"Rhythm — Find your flow",description:"A calm, intentional personal Kanban workspace. Less noise. More meaningful progress."};
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:[{media:"(prefers-color-scheme: dark)",color:"#101727"},{media:"(prefers-color-scheme: light)",color:"#F5F3EE"}]};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en" suppressHydrationWarning><body className={`${inter.variable} ${manrope.variable}`}>{children}</body></html>}
