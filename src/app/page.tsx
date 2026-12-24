import { LegacyAuthReturn } from "@/components/legacy-auth-return";
import { LandingTheme } from "@/components/landing-theme";
import { ProductVisual } from "@/components/product-visual";
import { ArrowRight, CircleCheck, Github, Inbox, ListChecks, Target } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import styles from "./landing.module.css";

export const metadata:Metadata={
  title:"Rhythm — Work in rhythm",
  description:"A personal workspace for finding a sustainable rhythm across your commitments. Organize projects, manage your capacity and finish what you start with a personal Kanban board.",
  alternates:{canonical:"/"},
  openGraph:{title:"Rhythm — Work in rhythm",description:"A personal workspace for finding a sustainable rhythm across your commitments.",url:"https://workinrhythm.online/",siteName:"Rhythm",type:"website"},
};
const stages=[
  {label:"Capture",stage:"Backlog",description:"Get tasks out of your head and into your backlog.",icon:Inbox},
  {label:"Prepare",stage:"Ready",description:"Decide which tasks are ready to work on.",icon:ListChecks},
  {label:"Focus",stage:"In Progress",description:"Choose work to start based on your available capacity.",icon:Target},
  {label:"Complete",stage:"Done",description:"Finish tasks and keep a record of your progress.",icon:CircleCheck},
];
function Brand(){return <Link href="/" className={`${styles.brandLink} brand`} aria-label="Rhythm home"><span className="brand-mark" aria-hidden="true">↝</span>rhythm<span className="brand-dot" aria-hidden="true">.</span></Link>}
function WorkspaceLink({className=""}:{className?:string}){return <Link className={`${styles.cta} ${className}`} href="/app" prefetch={false}>Open workspace <ArrowRight size={16} aria-hidden="true"/></Link>}
export default function Home(){
  return <div className={styles.page}>
    <LegacyAuthReturn/>
    <header className={styles.header}>
      <div className={styles.headerInner}><Brand/><div className={styles.headerActions}><LandingTheme/><WorkspaceLink className={styles.headerCta}/></div></div>
    </header>
    <main id="main-content" className={styles.main}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">Work in <span>rhythm.</span></h1>
        <p className={styles.positioning}>A personal workspace for finding a sustainable rhythm across your commitments.</p>
        <p className={styles.intro}>Organize your projects and tasks with a personal Kanban board.</p>
        <WorkspaceLink/>
      </section>
      <ProductVisual/>
      <section className={styles.workflow} aria-labelledby="flow-title">
        <div className={styles.sectionIntro}><h2 id="flow-title">How Rhythm works</h2><p>From something on your mind to something you&apos;ve finished.</p></div>
        <ol className={styles.stages}>{stages.map(({label,stage,description,icon:Icon},index)=><li key={stage} className={styles.stage}><div className={`${styles.stageIcon} ${styles[`stage${index}`]}`}><Icon size={22} strokeWidth={1.8} aria-hidden="true"/></div><p className={styles.stageName}>{stage}</p><h3>{label}</h3><p className={styles.stageDescription}>{description}</p></li>)}</ol>
        <div className={styles.capabilities}>
          <div><h3>One view across your projects</h3><p>Plan on the master board, or focus on an individual project.</p></div>
          <div><h3>Make space for focused work</h3><p>See your available capacity and choose your own work-in-progress limit.</p></div>
          <div><h3>Pick up where you left off</h3><p>Capture on your phone and find your tasks on your laptop when you sign in.</p></div>
        </div>
      </section>
    </main>
    <footer className={styles.footer}><div className={styles.footerInner}><div><Brand/><p>An independent open-source project.</p></div><a href="https://github.com/jerekim7/rhythm" className={styles.sourceLink}><Github size={18} aria-hidden="true"/> GitHub</a></div></footer>
  </div>;
}
