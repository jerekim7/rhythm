import { LegacyAuthReturn } from "@/components/legacy-auth-return";
import { LandingTheme } from "@/components/landing-theme";
import Link from "next/link";
import type { Metadata } from "next";
export const metadata:Metadata={alternates:{canonical:"/"}};

// Increment A: public entry, intentionally minimal pending landing visual review.
export default function Home(){
  return <main className="login-page"><LegacyAuthReturn/><LandingTheme/><div className="login-card"><div className="brand"><span className="brand-mark" aria-hidden="true">↝</span>rhythm<span className="brand-dot">.</span></div><h1>Work in rhythm.</h1><p>A personal workspace for finding a sustainable rhythm across your commitments.</p><p>Organize your projects and tasks with a personal Kanban board.</p><Link className="btn btn-primary" href="/app" prefetch={false}>Open workspace</Link></div></main>;
}
