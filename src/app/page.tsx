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
import Image from "next/image";
import type { Metadata } from "next";
import styles from "./landing.module.css";

const siteUrl="https://workinrhythm.online/";
const creatorName="Jeremy Kimingiri";
const creatorUrl="https://www.linkedin.com/in/jeremy-kimingiri-5b8649290/";
const searchTitle="Rhythm — Personal Kanban Board | Work in rhythm";
const searchDescription="Rhythm is a personal Kanban board. Organize your projects and tasks, manage work in progress and sync across devices.";
const shareImage={url:"/workspace/board.png",width:1918,height:828,alt:"Rhythm personal Kanban board showing Backlog, Ready, In progress and Done with example projects and tasks."};

export const metadata:Metadata={
  title:searchTitle,
  description:searchDescription,
  applicationName:"Rhythm",
  authors:[{name:creatorName,url:creatorUrl}],
  creator:creatorName,
  alternates:{canonical:"/"},
  openGraph:{title:searchTitle,description:searchDescription,url:siteUrl,siteName:"Rhythm",type:"website",images:[shareImage]},
  twitter:{card:"summary_large_image",title:searchTitle,description:searchDescription,images:[shareImage]},
};

const structuredData={
  "@context":"https://schema.org",
  "@graph":[
    {"@type":"WebSite","@id":siteUrl+"#website",url:siteUrl,name:"Rhythm",alternateName:"Work in rhythm"},
    {"@type":"WebApplication","@id":siteUrl+"#rhythm",name:"Rhythm",alternateName:"Work in rhythm",url:siteUrl,description:searchDescription,applicationCategory:"ProductivityApplication",operatingSystem:"Web browser",creator:{"@id":siteUrl+"#creator"},isPartOf:{"@id":siteUrl+"#website"}},
    {"@type":"Person","@id":siteUrl+"#creator",name:creatorName,sameAs:[creatorUrl]}
  ]
};
const faqs=[
  {question:"Who is Rhythm for?",answer:"Anyone managing several commitments on their own — students, professionals, creators, or people who want a clearer view of everyday tasks."},
  {question:"Who created Rhythm?",answer:"Jeremy Kimingiri created Rhythm to manage his own commitments, including his work on STC projects such as STC Learn, STC Hub and STC-Chama. Rhythm is an independent personal project, not an STC product."},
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
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/>
    <LegacyAuthReturn/>
    <header className={styles.header}>
      <div className={styles.headerInner}><Brand/><LandingNav hasPreview={screenshots.length>0}/><div className={styles.headerActions}><LandingTheme/><WorkspaceLink className={styles.headerCta}/></div></div>
    </header>
    <main id="main-content" className={styles.main}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">Work in <span>rhythm.</span></h1>
        <p className={styles.positioning}><span className={styles.desktopCopy}>A personal workspace for finding a sustainable rhythm across your commitments.</span><span className={styles.mobileCopy}>Find a sustainable rhythm across<br/>your commitments.</span></p>
        <p className={styles.intro}><span className={styles.desktopCopy}>Organize your projects and tasks with a personal Kanban board.</span><span className={styles.mobileCopy}>Your personal Kanban board.</span></p>
        <WorkspaceLink/>
      </section>
      <ProductVisual/>
      <section id="how-it-works" className={styles.workflow} aria-labelledby="flow-title">
        <LandingReveal className={styles.sectionIntro}><h2 id="flow-title">How Rhythm works</h2><p>From something on your mind to<br className={styles.workflowMobileBreak}/> something you&apos;ve finished.</p></LandingReveal>
        <LandingWorkflow/>
      </section>
      <section id="features" className={styles.features} aria-labelledby="features-title">
        <div className={styles.editorialLayout}>
          <LandingReveal className={`${styles.sectionIntro} ${styles.editorialIntro}`}><h2 id="features-title">One workspace. Your pace.</h2><p>See your commitments together, then choose what needs your attention.</p></LandingReveal>
          <LandingReveal className={styles.editorialPhoto}>
            <div className={styles.editorialFrame}>
              <Image src="/editorial/workspace.webp" width={1365} height={2047} alt="A warmly lit personal desk with a curved monitor, keyboard, plants and framed artwork." sizes="(max-width: 560px) calc(100vw - 32px), (max-width: 860px) min(92vw, 540px), (max-width: 1240px) 42vw, 460px" loading="lazy" className={styles.editorialImage}/>
            </div>
          </LandingReveal>
          <div className={styles.capabilities}>
            <LandingReveal><Layers3 size={27} strokeWidth={1.6} aria-hidden="true"/><h3>One view across your projects</h3><p>Plan on the master board, or focus on an individual project.</p></LandingReveal>
            <LandingReveal><Target size={27} strokeWidth={1.6} aria-hidden="true"/><h3>Make space for focused work</h3><p>See your available capacity and choose your own work-in-progress limit.</p></LandingReveal>
            <LandingReveal><Smartphone size={27} strokeWidth={1.6} aria-hidden="true"/><h3>Pick up where you left off</h3><p>Capture on your phone and find your tasks on your laptop when you sign in.</p></LandingReveal>
          </div>
        </div>
      </section>
      <section id="faq" className={styles.faq} aria-labelledby="faq-title">
        <LandingReveal className={styles.sectionIntro}><h2 id="faq-title">Frequently asked questions</h2></LandingReveal>
        <div className={styles.faqList}>{faqs.map(({question,answer})=><LandingReveal as="details" key={question}><summary>{question}<Plus size={19} strokeWidth={1.8} aria-hidden="true"/></summary><p>{answer}</p></LandingReveal>)}</div>
      </section>
    </main>
    <footer className={styles.footer}><div className={styles.footerInner}><div><Brand/><p>Work in rhythm.</p></div><p className={styles.copyright}>© 2026 Rhythm.</p><a className={styles.sourceLink} href="https://www.linkedin.com/in/jeremy-kimingiri-5b8649290/" target="_blank" rel="noopener noreferrer" aria-label="Connect with Jeremy Kimingiri on LinkedIn (opens in a new tab)" title="Connect on LinkedIn"><Linkedin size={21} aria-hidden="true"/></a></div></footer>
  </div>;
}
