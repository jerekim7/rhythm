import { LegacyAuthReturn } from "@/components/legacy-auth-return";
import { LandingTheme } from "@/components/landing-theme";
import { ProductVisual } from "@/components/product-visual";
import { LandingReveal } from "@/components/landing-reveal";
import { RhythmMark } from "@/components/rhythm-mark";
import { LandingNav } from "@/components/landing-nav";
import { ArrowRight, Layers3, Target, Smartphone, Plus, Linkedin } from "lucide-react";
import { LandingWorkflow } from "@/components/landing-workflow";
import {screenshots} from "@/lib/product-screenshots";
import Link from "next/link";
import type { Metadata } from "next";
import styles from "./landing.module.css";

export const metadata:Metadata={
  title:"Rhythm — Work in rhythm",
  description:"A personal workspace for finding a sustainable rhythm across your commitments. Organize projects, manage your capacity and finish what you start with a personal Kanban board.",
  alternates:{canonical:"/"},
  openGraph:{title:"Rhythm — Work in rhythm",description:"A personal workspace for finding a sustainable rhythm across your commitments.",url:"https://workinrhythm.online/",siteName:"Rhythm",type:"website"},
};
const faqs=[
  {question:"Who is Rhythm for?",answer:"Anyone managing several commitments on their own — students, professionals, creators, or people who want a clearer view of everyday tasks."},
  {question:"Can anyone sign in?",answer:"Rhythm is currently in testing with approved accounts. Wider access has not been opened yet."},
  {question:"Is Rhythm a paid product?",answer:"Pricing has not been announced. There is no payment flow in the current testing release."},
  {question:"Can I work on my phone and laptop?",answer:"Yes. Sign in with the same approved Google account on each device to access your workspace. Rhythm currently needs a connection to save and sync changes."},
  {question:"Do I have to stick to three tasks in progress?",answer:"Three is the default, not a rule you cannot change. Adjust your limit in Preferences. Rhythm warns you before you exceed it and lets you decide whether to proceed."},
  {question:"Can other people see my tasks?",answer:"Rhythm is designed for personal, account-scoped workspaces rather than shared boards. Your tasks are not displayed on the public landing page."},
];
function Brand(){return <Link href="/" className={`${styles.brandLink} brand`} aria-label="Rhythm home"><span className="brand-mark" aria-hidden="true"><RhythmMark/></span>rhythm<span className="brand-dot" aria-hidden="true">.</span></Link>}
function WorkspaceLink({className=""}:{className?:string}){return <Link className={`${styles.cta} ${className}`} href="/app" prefetch={false}>Open workspace <ArrowRight size={16} aria-hidden="true"/></Link>}
export default function Home(){
  return <div className={styles.page}>
    <LegacyAuthReturn/>
    <header className={styles.header}>
      <div className={styles.headerInner}><Brand/><LandingNav hasPreview={screenshots.length>0}/><div className={styles.headerActions}><LandingTheme/><WorkspaceLink className={styles.headerCta}/></div></div>
    </header>
    <main id="main-content" className={styles.main}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">Work in <span>rhythm.</span></h1>
        <p className={styles.positioning}><span className={styles.desktopCopy}>A personal workspace for finding a sustainable rhythm across your commitments.</span><span className={styles.mobileCopy}>Find a sustainable rhythm across your commitments.</span></p>
        <p className={styles.intro}><span className={styles.desktopCopy}>Organize your projects and tasks with a personal Kanban board.</span><span className={styles.mobileCopy}>Your personal Kanban board for projects and tasks.</span></p>
        <WorkspaceLink/>
      </section>
      <ProductVisual/>
      <section id="how-it-works" className={styles.workflow} aria-labelledby="flow-title">
        <LandingReveal className={styles.sectionIntro}><h2 id="flow-title">How Rhythm works</h2><p>From something on your mind to something you&apos;ve finished.</p></LandingReveal>
        <LandingWorkflow/>
      </section>
      <section id="features" className={styles.features} aria-labelledby="features-title">
        <LandingReveal className={styles.sectionIntro}><h2 id="features-title">One workspace. Your pace.</h2><p>See your commitments together, then choose what needs your attention.</p></LandingReveal>
          <div className={styles.capabilities}>
            <LandingReveal><Layers3 size={27} strokeWidth={1.6} aria-hidden="true"/><h3>One view across your projects</h3><p>Plan on the master board, or focus on an individual project.</p></LandingReveal>
            <LandingReveal><Target size={27} strokeWidth={1.6} aria-hidden="true"/><h3>Make space for focused work</h3><p>See your available capacity and choose your own work-in-progress limit.</p></LandingReveal>
            <LandingReveal><Smartphone size={27} strokeWidth={1.6} aria-hidden="true"/><h3>Pick up where you left off</h3><p>Capture on your phone and find your tasks on your laptop when you sign in.</p></LandingReveal>
          </div>
      </section>
      <section id="faq" className={styles.faq} aria-labelledby="faq-title">
        <LandingReveal className={styles.sectionIntro}><h2 id="faq-title">Frequently asked questions</h2></LandingReveal>
        <div className={styles.faqList}>{faqs.map(({question,answer})=><LandingReveal as="details" key={question}><summary>{question}<Plus size={19} strokeWidth={1.8} aria-hidden="true"/></summary><p>{answer}</p></LandingReveal>)}</div>
      </section>
    </main>
    <footer className={styles.footer}><div className={styles.footerInner}><div><Brand/><p>Work in rhythm.</p></div><p className={styles.copyright}>© 2026 Rhythm</p><a className={styles.sourceLink} href="https://www.linkedin.com/in/jeremy-kimingiri-5b8649290/" target="_blank" rel="noopener noreferrer" aria-label="Connect with Jeremy Kimingiri on LinkedIn (opens in a new tab)" title="Connect on LinkedIn"><Linkedin size={21} aria-hidden="true"/></a></div></footer>
  </div>;
}
