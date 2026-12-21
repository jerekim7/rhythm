"use client";

import {useCallback, useEffect, useMemo, useState} from "react";
import {AlertCircle, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, CircleHelp, Columns3, Download, FolderClosed, GripVertical, LayoutDashboard, LogOut, Menu, Moon, Plus, RefreshCw, Search, Settings2, ShieldCheck, Sun, Trash2, X} from "lucide-react";
import {activeCount, changeTaskStage, EMPTY_WORKSPACE, filterTasks, makeTask, requiresWipOverride} from "@/lib/kanban";
import {loadDemo,saveDemo} from "@/lib/local";
import {loadCloud,writeTask,deleteTask,writeProject,deleteProject,writePreferences} from "@/lib/cloud";
import {configured,supabase} from "@/lib/supabase";
import {STAGES,type Appearance,type Priority,type Project,type Stage,type Task,type Workspace} from "@/lib/types";

type Modal = "new-task"|"edit-task"|"new-project"|"edit-project"|"settings"|null;
const colors=["#B09B79","#819E91","#6688B6","#A18FC1","#D19A91","#A3A6B2"];
const stageColors:Record<Stage,string>={backlog:"#A4A7B0",ready:"#B09B79",in_progress:"#6688B6",done:"#819E91"};
const priorityColors:Record<Priority,string>={high:"#CA776B",medium:"#B09B79",low:"#819E91"};
function Brand(){return <div className="brand"><span className="brand-mark">↝</span>rhythm<span className="brand-dot">.</span></div>}
function genProject(name:string):Project{return{id:crypto.randomUUID(),name:name.trim(),color:colors[Math.floor(Math.random()*colors.length)],createdAt:new Date().toISOString()}}
function todayStr(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export default function Home(){
  const cloud=configured();
  const [userId,setUserId]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [workspace,setWorkspace]=useState<Workspace>(EMPTY_WORKSPACE);
  const [loaded,setLoaded]=useState(false);
  const [projectId,setProjectId]=useState("all");
  const [search,setSearch]=useState("");
  const [dateFilter,setDateFilter]=useState("all");
  const [priorityFilter,setPriorityFilter]=useState("all");
  const [modal,setModal]=useState<Modal>(null);
  const [selectedTask,setSelectedTask]=useState<Task|null>(null);
  const [selectedProject,setSelectedProject]=useState<Project|null>(null);
  const [taskForm,setTaskForm]=useState({title:"",description:"",projectId:"",priority:"medium" as Priority,dueDate:"",blocked:false,blockReason:""});
  const [projectName,setProjectName]=useState("");
  const [projectColor,setProjectColor]=useState(colors[0]);
  const [pendingMove,setPendingMove]=useState<{id:string;to:Stage}|null>(null);
  const [message,setMessage]=useState<{text:string;kind:"error"|"warning"|"info"}|null>(null);
  const [busy,setBusy]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const [dragId,setDragId]=useState<string|null>(null);
  const [draftLimit,setDraftLimit]=useState(3);
  const [draftAppearance,setDraftAppearance]=useState<Appearance>("system");
  const refresh=useCallback(async()=>{
    try {const data=cloud?await loadCloud():loadDemo();setWorkspace(data);setLoaded(true);setMessage(null)}
    catch(e){setMessage({kind:"error",text:e instanceof Error?e.message:"Couldn't load your workspace"})}
    finally {setLoading(false)}
  },[cloud]);
  useEffect(()=>{
    if(!cloud){setUserId("demo");void refresh();return}
    const client=supabase();
    void client.auth.getSession().then(({data,error})=>{if(error)setMessage({kind:"error",text:error.message});setUserId(data.session?.user.id??null);setLoading(false)});
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{setUserId(session?.user.id??null);if(!session){setLoaded(false);setWorkspace(EMPTY_WORKSPACE)}});
    return()=>subscription.unsubscribe();
  },[cloud,refresh]);
  useEffect(()=>{if(userId)void refresh()},[userId,refresh]);
  useEffect(()=>{if(loaded&&!cloud)saveDemo(workspace)},[workspace,cloud,loaded]);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-color-scheme: dark)");
    const apply=()=>document.documentElement.classList.toggle("dark",workspace.appearance==="dark"||(workspace.appearance==="system"&&mq.matches));
    apply();mq.addEventListener("change",apply);return()=>mq.removeEventListener("change",apply);
  },[workspace.appearance]);
  useEffect(()=>{if(!cloud||!userId)return;const refreshOnFocus=()=>{if(document.visibilityState==="visible"&&!busy)void refresh()};document.addEventListener("visibilitychange",refreshOnFocus);return()=>document.removeEventListener("visibilitychange",refreshOnFocus)},[cloud,userId,busy,refresh]);
  const active=activeCount(workspace.tasks);
  const matching=useMemo(()=>filterTasks(workspace.tasks,{projectId,search,priority:priorityFilter,date:dateFilter}),[workspace.tasks,projectId,search,priorityFilter,dateFilter]);
  const projectNameFor=(id:string|null)=>workspace.projects.find(p=>p.id===id)?.name??"Unassigned";
  const projectColorFor=(id:string|null)=>workspace.projects.find(p=>p.id===id)?.color??"#A3A6B2";
  const currentProject=workspace.projects.find(p=>p.id===projectId);
  const title=currentProject?.name??(projectId==="unassigned"?"Unassigned tasks":"Master board");
  async function commit(next:Workspace, save:()=>Promise<void>){
    const previous=workspace;setWorkspace(next);setBusy(true);setMessage(null);
    if(!cloud){setBusy(false);return true}
    try{await save();await refresh();return true}
    catch(e){setWorkspace(previous);setMessage({kind:"error",text:e instanceof Error?e.message:"Save failed. Please try again."});return false}
    finally{setBusy(false)}
  }
  function openNewTask(){setSelectedTask(null);setTaskForm({title:"",description:"",projectId:projectId==="all"||projectId==="unassigned"?"":projectId,priority:"medium",dueDate:"",blocked:false,blockReason:""});setModal("new-task")}
  function openEditTask(task:Task){setSelectedTask(task);setTaskForm({title:task.title,description:task.description,projectId:task.projectId??"",priority:task.priority,dueDate:task.dueDate??"",blocked:task.blocked,blockReason:task.blockReason});setModal("edit-task")}
  async function submitTask(e:React.FormEvent){
    e.preventDefault();const title=taskForm.title.trim();if(!title||title.length>200)return;
    const base=selectedTask??makeTask(title,taskForm.projectId||null);
    const task:Task={...base,title,description:taskForm.description,projectId:taskForm.projectId||null,priority:taskForm.priority,dueDate:taskForm.dueDate||null,
      blocked:taskForm.blocked,blockReason:taskForm.blocked?taskForm.blockReason:"",updatedAt:new Date().toISOString()};
    const ok=await commit({...workspace,tasks:selectedTask?workspace.tasks.map(t=>t.id===task.id?task:t):[...workspace.tasks,task]},()=>writeTask(task));
    if(ok)setModal(null);
  }
  async function removeTask(task:Task){if(!window.confirm(`Delete “${task.title}”? This cannot be undone.`))return;const ok=await commit({...workspace,tasks:workspace.tasks.filter(t=>t.id!==task.id)},()=>deleteTask(task.id));if(ok)setModal(null)}
  async function actuallyMove(id:string,to:Stage,override=false){
    const next=changeTaskStage(workspace.tasks,id,to,override,workspace.wipLimit);
    const task=next.find(t=>t.id===id);if(!task)return;
    await commit({...workspace,tasks:next},()=>writeTask(task,override));
  }
  async function moveTask(id:string,to:Stage){
    if(requiresWipOverride(workspace.tasks,workspace.wipLimit,id,to)){setPendingMove({id,to});return}
    await actuallyMove(id,to);
  }
  async function submitProject(e:React.FormEvent){
    e.preventDefault();if(!projectName.trim())return;
    const project=selectedProject?{...selectedProject,name:projectName.trim(),color:projectColor}: {...genProject(projectName),color:projectColor};
    const ok=await commit({...workspace,projects:selectedProject?workspace.projects.map(p=>p.id===project.id?project:p):[...workspace.projects,project]},()=>writeProject(project));
    if(ok){setModal(null);setProjectId(project.id)}
  }
  async function removeProject(project:Project){if(!window.confirm(`Delete project “${project.name}”? Its tasks will become unassigned.`))return;
    const ok=await commit({...workspace,projects:workspace.projects.filter(p=>p.id!==project.id),tasks:workspace.tasks.map(t=>t.projectId===project.id?{...t,projectId:null}:t)},()=>deleteProject(project.id));
    if(ok){setProjectId("all");setModal(null)}
  }
  function openNewProject(){setSelectedProject(null);setProjectName("");setProjectColor(colors[0]);setModal("new-project")}
  function openEditProject(p:Project){setSelectedProject(p);setProjectName(p.name);setProjectColor(p.color);setModal("edit-project")}
  function openSettings(){setDraftLimit(workspace.wipLimit);setDraftAppearance(workspace.appearance);setModal("settings")}
  async function saveSettings(){const ok=await commit({...workspace,wipLimit:draftLimit,appearance:draftAppearance},()=>writePreferences(draftLimit,draftAppearance));if(ok)setModal(null)}
  function exportJson(){const blob=new Blob([JSON.stringify(workspace,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="rhythm-backup.json";a.click();URL.revokeObjectURL(url)}
  if(loading)return <main className="login-page"><p>Loading Rhythm…</p></main>;
  if(cloud&&!userId)return <main className="login-page"><div className="login-card"><Brand/><h1>Make progress your own.</h1><p>Rhythm brings every commitment into one intentional workspace, so you can focus on what matters and finish what you start.</p><button className="btn btn-primary" onClick={async()=>{const {error}=await supabase().auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin}});if(error)setMessage({kind:"error",text:error.message})}}><ShieldCheck size={17}/> Continue with Google</button><p style={{fontSize:12}}>Your tasks are private to your account.</p>{message&&<p role="alert">{message.text}</p>}</div></main>;
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen?"open":""}`}>
      <Brand/>
      <div><div className="side-label">WORKSPACE</div><nav className="side-nav" aria-label="Workspace navigation"><button className={`side-btn ${projectId==="all"?"active":""}`} onClick={()=>{setProjectId("all");setMenuOpen(false)}}><LayoutDashboard size={17}/> Master board</button><button className="side-btn" onClick={()=>{setProjectId("all");setDateFilter("today");setMenuOpen(false)}}><CalendarDays size={17}/> Due today</button></nav></div>
      <div><div className="side-label">PROJECTS</div><nav className="side-nav" aria-label="Project views">{workspace.projects.map(p=><button key={p.id} className={`side-btn ${projectId===p.id?"active":""}`} onClick={()=>{setProjectId(p.id);setMenuOpen(false)}}><span className="project-dot" style={{background:p.color}}/>{p.name}</button>)}<button className={`side-btn ${projectId==="unassigned"?"active":""}`} onClick={()=>{setProjectId("unassigned");setMenuOpen(false)}}><FolderClosed size={16}/> Unassigned</button><button className="side-btn" onClick={openNewProject}><Plus size={16}/> New project</button></nav></div>
      <div className="sidebar-footer"><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><Check size={15} color="#B09B79"/> Stop starting. Start finishing.</div>{cloud?"Cloud workspace":"Development demo · Browser storage"}<br/><button className="side-btn" onClick={openSettings}><Settings2 size={15}/> Preferences</button>{cloud&&<button className="side-btn" onClick={()=>void supabase().auth.signOut()}><LogOut size={15}/> Sign out</button>}</div>
    </aside>
    <main className="workspace">
      <div className="topbar"><div><div className="toolbar-actions" style={{marginBottom:8}}><button className="btn btn-ghost btn-icon mobile-menu" aria-label="Open navigation" onClick={()=>setMenuOpen(!menuOpen)}><Menu size={19}/></button><p className="eyebrow">YOUR PERSONAL WORKSPACE</p></div><h1 className="page-title">{title}</h1><p className="subtitle">Less noise. More meaningful progress. Keep your commitments moving at a pace you can sustain.</p></div><div className="toolbar-actions"><button className="btn btn-ghost" onClick={()=>void refresh()} disabled={busy} title="Refresh cloud data"><RefreshCw size={16}/><span>Refresh</span></button>{currentProject&&<button className="btn btn-ghost" onClick={()=>openEditProject(currentProject)}><Settings2 size={16}/><span>Project</span></button>}<button className="btn btn-primary" onClick={openNewTask}><Plus size={17}/><span>New task</span></button></div></div>
      <section className="stats" aria-label="Workspace summary"><div className="stat"><div className="stat-label">Open tasks</div><div className="stat-value">{workspace.tasks.filter(t=>t.stage!=="done").length}</div><div className="stat-note">Across all projects</div></div><div className="stat"><div className="stat-label">Active work <span className="wip-indicator">· WIP</span></div><div className="stat-value">{active}<span style={{fontSize:17,color:"var(--muted)",fontWeight:600}}> / {workspace.wipLimit}</span></div><div className="stat-note">{active>workspace.wipLimit?"Over capacity · review commitments":active===workspace.wipLimit?"At capacity · finish before starting":"Space for focused work"}</div></div><div className="stat"><div className="stat-label">Completed</div><div className="stat-value">{workspace.tasks.filter(t=>t.stage==="done").length}</div><div className="stat-note">Progress worth celebrating</div></div></section>
      <div className="filterbar"><label className="searchbox"><Search size={16} color="var(--muted)"/><input aria-label="Search tasks" placeholder="Search your tasks…" value={search} onChange={e=>setSearch(e.target.value)}/></label><select className="field" aria-label="Project filter" value={projectId} onChange={e=>setProjectId(e.target.value)}><option value="all">All projects</option><option value="unassigned">Unassigned</option>{workspace.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><select className="field" aria-label="Due date filter" value={dateFilter} onChange={e=>setDateFilter(e.target.value)}><option value="all">All dates</option><option value="today">Today</option><option value="week">This week</option><option value="overdue">Overdue</option><option value="undated">No due date</option></select><select className="field" aria-label="Priority filter" value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><span className="filters-hint">{matching.length} matching tasks · WIP stays global</span></div>
      <section className="board" aria-label="Kanban board">{STAGES.map(stage=>{const cards=matching.filter(t=>t.stage===stage.id).sort((a,b)=>a.position-b.position);return <div key={stage.id} className="column" onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect="move"}} onDrop={e=>{e.preventDefault();if(dragId){void moveTask(dragId,stage.id);setDragId(null)}}}><div className="column-head"><div className="column-title">{stage.label}</div><span className="count-pill">{cards.length}{stage.id==="in_progress"?` / ${workspace.wipLimit}`:""}</span></div><div className="column-accent" style={{background:stageColors[stage.id]}}/>{cards.map(t=>{const pi=STAGES.findIndex(x=>x.id===t.stage);return <article className={`task-card ${dragId===t.id?"dragging":""}`} key={t.id} draggable={!busy} onDragStart={e=>{setDragId(t.id);e.dataTransfer.effectAllowed="move"}} onDragEnd={()=>setDragId(null)}><div className="task-project"><span className="priority-dot" style={{background:projectColorFor(t.projectId)}}/>{projectNameFor(t.projectId)}<span style={{marginLeft:"auto"}}><GripVertical size={14}/></span></div><div className="task-title">{t.title}</div>{t.description&&<p className="task-desc">{t.description.length>95?t.description.slice(0,95)+"…":t.description}</p>}<div className="task-meta"><span className="small-tag"><span className="priority-dot" style={{background:priorityColors[t.priority]}}/>{t.priority}</span>{t.dueDate&&<span className="small-tag"><CalendarDays size={12}/>{t.dueDate}{t.dueDate<todayStr()&&t.stage!=="done"?" · late":""}</span>}{t.blocked&&<span className="small-tag" style={{color:"#C88968"}}><AlertCircle size={12}/> Blocked</span>}</div><div className="task-bottom"><button className="icon-btn" aria-label={`Move ${t.title} backward`} disabled={pi===0||busy} onClick={()=>void moveTask(t.id,STAGES[pi-1].id)}><ArrowLeft size={16}/></button><button className="icon-btn" aria-label={`Move ${t.title} forward`} disabled={pi===STAGES.length-1||busy} onClick={()=>void moveTask(t.id,STAGES[pi+1].id)}><ArrowRight size={16}/></button><select aria-label={`Move ${t.title} to stage`} className="field" style={{padding:"4px 6px",fontSize:11,maxWidth:90,marginLeft:"auto"}} value={t.stage} disabled={busy} onChange={e=>void moveTask(t.id,e.target.value as Stage)}>{STAGES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select><button className="icon-btn" aria-label={`Edit ${t.title}`} onClick={()=>openEditTask(t)}><Settings2 size={15}/></button></div></article>})}{cards.length===0&&<div className="empty-col">{stage.hint}</div>}</div>})}</section>
      {message&&<div className={`message ${message.kind}`} role="status"><AlertCircle size={17}/>{message.text}<button className="icon-btn" style={{marginLeft:"auto"}} onClick={()=>setMessage(null)} aria-label="Dismiss"><X size={15}/></button></div>}
      <div className="footer-hint"><CircleHelp size={16}/><span>{cloud?"Synced after saves and refreshes.":"Demo mode saves only in this browser."} Use the arrows or stage selector on mobile. Drag tasks between columns on desktop.</span><button className="icon-btn" aria-label="Export workspace" title="Download JSON backup" onClick={exportJson}><Download size={16}/></button></div>
    </main>
    {menuOpen&&<button aria-label="Close navigation" onClick={()=>setMenuOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:30,border:0}}/>}
    {pendingMove&&<div className="dialog-backdrop" role="presentation"><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="capacity-title"><h2 id="capacity-title">You&apos;re at your WIP limit.</h2><p>You already have {active} active tasks, and your limit is {workspace.wipLimit}. Rhythm recommends finishing an existing task before starting another. You can make an intentional exception.</p><div className="dialog-actions"><button className="btn" onClick={()=>setPendingMove(null)}>Keep my focus</button><button className="btn btn-gold" onClick={()=>{const m=pendingMove;setPendingMove(null);void actuallyMove(m.id,m.to,true)}}>Start anyway</button></div></section></div>}
    {modal&&<div className="dialog-backdrop" onClick={e=>{if(e.target===e.currentTarget)setModal(null)}}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h2 id="modal-heading">{modal==="new-task"?"Capture a task":modal==="edit-task"?"Edit task":modal==="new-project"?"New project":modal==="edit-project"?"Project details":"Workspace preferences"}</h2><button className="icon-btn" onClick={()=>setModal(null)} aria-label="Close dialog"><X size={20}/></button></div>
      {(modal==="new-task"||modal==="edit-task")&&<form onSubmit={e=>void submitTask(e)}><div className="form-row"><label htmlFor="task-title">Task title *</label><input autoFocus id="task-title" className="field" maxLength={200} required placeholder="What needs to get done?" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/></div><div className="form-row"><label htmlFor="task-desc">Description</label><textarea id="task-desc" rows={3} className="field" placeholder="Add useful context…" value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})}/></div><div className="form-grid"><div className="form-row"><label htmlFor="task-project">Project</label><select id="task-project" className="field" value={taskForm.projectId} onChange={e=>setTaskForm({...taskForm,projectId:e.target.value})}><option value="">Unassigned</option>{workspace.projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></div><div className="form-row"><label htmlFor="task-priority">Priority</label><select id="task-priority" className="field" value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value as Priority})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div></div><div className="form-row"><label htmlFor="task-due">Due date</label><input type="date" id="task-due" className="field" value={taskForm.dueDate} onChange={e=>setTaskForm({...taskForm,dueDate:e.target.value})}/></div>{selectedTask?.stage==="in_progress"&&<><label style={{display:"flex",gap:9,alignItems:"center"}}><input type="checkbox" checked={taskForm.blocked} onChange={e=>setTaskForm({...taskForm,blocked:e.target.checked})}/> Mark as blocked</label>{taskForm.blocked&&<div className="form-row"><label htmlFor="block-reason">What&apos;s blocking progress?</label><input className="field" id="block-reason" value={taskForm.blockReason} onChange={e=>setTaskForm({...taskForm,blockReason:e.target.value})}/></div>}</>}
      <div className="dialog-actions">{selectedTask&&<button type="button" className="btn" style={{marginRight:"auto",color:"#C96E61"}} onClick={()=>void removeTask(selectedTask)} disabled={busy}><Trash2 size={14}/> Delete</button>}<button type="button" className="btn" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" type="submit" disabled={!taskForm.title.trim()||busy}><Check size={16}/> Save task</button></div></form>}
      {(modal==="new-project"||modal==="edit-project")&&<form onSubmit={e=>void submitProject(e)}><div className="form-row"><label htmlFor="project-name">Project name *</label><input autoFocus id="project-name" maxLength={70} className="field" required placeholder="e.g. Portfolio project" value={projectName} onChange={e=>setProjectName(e.target.value)}/></div><div className="form-row"><label>Project color</label><div style={{display:"flex",gap:9,flexWrap:"wrap"}}>{colors.map(c=><button key={c} type="button" aria-label={`Select color ${c}`} onClick={()=>setProjectColor(c)} style={{width:30,height:30,borderRadius:10,background:c,border:projectColor===c?"3px solid var(--text)":"2px solid transparent"}}/>)}</div></div><div className="dialog-actions">{selectedProject&&<button type="button" className="btn" style={{marginRight:"auto",color:"#C96E61"}} onClick={()=>void removeProject(selectedProject)} disabled={busy}><Trash2 size={14}/> Delete</button>}<button type="button" className="btn" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" disabled={!projectName.trim()||busy}>Save project</button></div></form>}
      {modal==="settings"&&<><p>Rhythm gives you a recommended capacity without taking control away from you.</p><div className="form-row"><label htmlFor="wip-limit">Maximum work in progress (recommended 1–3)</label><select id="wip-limit" className="field" value={draftLimit} onChange={e=>setDraftLimit(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}{i+1===3?" · default":""}</option>)}</select></div><div className="form-row"><label htmlFor="appearance">Appearance</label><select id="appearance" className="field" value={draftAppearance} onChange={e=>setDraftAppearance(e.target.value as Appearance)}><option value="system">Follow system</option><option value="light">Light mode</option><option value="dark">Dark mode</option></select></div><p style={{fontSize:12}}>Your WIP limit applies across all projects. Blocked tasks still count; starting more work requires an explicit override.</p><div className="dialog-actions"><button className="btn" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={()=>void saveSettings()} disabled={busy}>Save preferences</button></div></>}
    </section></div>}
  </div>;
}
