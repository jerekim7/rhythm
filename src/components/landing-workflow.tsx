"use client";
import {useState} from "react";
import {CircleCheck, Inbox, ListChecks, Target} from "lucide-react";
import {LandingReveal} from "@/components/landing-reveal";
import styles from "@/app/landing.module.css";

const stages=[
  {label:"Capture",stage:"Backlog",description:"Get tasks out of your head and into your backlog.",example:"You decide your portfolio needs an About page. Capture the idea until you're ready to act.",icon:Inbox},
  {label:"Prepare",stage:"Ready",description:"Decide which tasks are ready to work on.",example:"You have the information you need. The task is ready to start when you have capacity.",icon:ListChecks},
  {label:"Focus",stage:"In Progress",description:"Choose work to start based on your available capacity.",example:"You have an available WIP slot, so you start drafting. It counts toward your limit across all projects.",icon:Target},
  {label:"Complete",stage:"Done",description:"Finish tasks and keep a record of your progress.",example:"Your copy is drafted. Mark the task Done and free up a slot for the next commitment.",icon:CircleCheck},
] as const;

export function LandingWorkflow(){
  const [active,setActive]=useState(0);
  const selected=stages[active];
  return <>
    <LandingReveal className={styles.workflowHint} id="workflow-hint">Select a stage to follow an example task.</LandingReveal>
    <ol className={styles.stages} aria-describedby="workflow-hint">
      {stages.map(({label,stage,description,icon:Icon},index)=>
        <LandingReveal as="li" key={stage} className={styles.stage}>
          <button className={styles.stageButton} type="button" aria-pressed={index===active} aria-controls="workflow-example" onClick={()=>setActive(index)}>
            <Icon className={`${styles.stageIcon} ${styles[`stage${index}`]}`} size={29} strokeWidth={1.65} aria-hidden="true"/>
            <span className={styles.stageName}>{stage}</span>
            <span className={styles.stageTitle}>{label}</span>
            <span className={styles.stageDescription}>{description}</span>
          </button>
        </LandingReveal>)}
    </ol>
    <LandingReveal>
    <div className={styles.example} id="workflow-example" role="status" aria-live="polite">
      <div className={styles.exampleTask}><span className={styles.exampleLabel}>Example task</span><strong>Draft About page copy</strong><span className={styles.exampleStage}>{selected.stage}</span></div>
      <p key={selected.stage}>{selected.example}</p>
    </div>
    </LandingReveal>
  </>;
}
