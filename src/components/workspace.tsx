"use client";

import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {AlertCircle, CalendarDays, Check, CircleHelp, Download, FolderClosed, GripVertical, LayoutDashboard, LogOut, Menu, Pencil, Plus, RefreshCw, Search, Settings2, ShieldCheck, Trash2, X, PanelLeftClose, PanelLeftOpen, History, RotateCcw} from "lucide-react";
import {activeCount, changeTaskStage, EMPTY_WORKSPACE, filterTasks, makeTask, requiresWipOverride} from "@/lib/kanban";
import {loadDemo,saveDemo} from "@/lib/local";
import {loadCloud,writeTask,deleteTask,writeProject,deleteProject,writePreferences} from "@/lib/cloud";
import {configured,supabase} from "@/lib/supabase";
import {isAuthReturn, workspaceReturnUrl} from "@/lib/access";
import {applyAppearance,readPublicAppearance} from "@/lib/appearance";
import {STAGES,type Appearance,type Priority,type Project,type Stage,type Task,type Workspace} from "@/lib/types";

import { boardTasks, capacityText, capacitySummary, COMPLETION_OPTIONS, DEFAULT_DISPLAY, displayName, initialStage, matchesCompletion, parseDisplay, type CompletionPeriod, type HistoryPeriod, type DisplayPreferences, type BoardLayout } from "@/lib/experience";
import { Dialog, Help, stageHelp } from "@/components/experience";
import { InstallHelp } from "@/components/install-help";
import { RhythmMark } from "@/components/rhythm-mark";

type Modal = "new-task"|"edit-task"|"new-project"|"edit-project"|"settings"|"reopen"|null;
const colors=["#B09B79","#819E91","#6688B6","#A18FC1","#D19A91","#A3A6B2"];
const stageColors:Record<Stage,string>={backlog:"#A4A7B0",ready:"#B09B79",in_progress:"#6688B6",done:"#819E91"};
const priorityColors:Record<Priority,string>={high:"#CA776B",medium:"#B09B79",low:"#819E91"};
function Brand(){return <div className="brand"><span className="brand-mark" aria-hidden="true"><RhythmMark/></span>rhythm<span className="brand-dot" aria-hidden="true">.</span></div>}
function genProject(name:string):Project{return{id:crypto.randomUUID(),name:name.trim(),color:colors[Math.floor(Math.random()*colors.length)],createdAt:new Date().toISOString()}}
function todayStr(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export default function WorkspacePage({allowDemo}:{allowDemo:boolean}){
  const cloud=configured();
  const [userId,setUserId]=useState<string|null>(null);
  const [firstName,setFirstName]=useState("");
  const [returning,setReturning]=useState(false);
  const [display,setDisplay]=useState<DisplayPreferences>(DEFAULT_DISPLAY);
  const accountRef=useRef<string|null>(null);
  const [guideOpen,setGuideOpen]=useState(false);
  const [view,setView]=useState<"board"|"today"|"history">("board");
  const [historyPeriod,setHistoryPeriod]=useState<HistoryPeriod>("all");
  const [mobileStage,setMobileStage]=useState<Stage|null>(null);
  const [sidebarCollapsed,setSidebarCollapsed]=useState(false);
  const [dropStage,setDropStage]=useState<Stage|null>(null);
  const [lastSynced,setLastSynced]=useState<Date|null>(null);
  const [reopenStage,setReopenStage]=useState<Stage>("ready");
  const [draftLayout,setDraftLayout]=useState<BoardLayout>("horizontal");
  const [draftCompleted,setDraftCompleted]=useState<CompletionPeriod>("7");
  const [loading,setLoading]=useState(true);
  const [authStarting,setAuthStarting]=useState(false);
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
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [dragId,setDragId]=useState<string|null>(null);
  const [draftLimit,setDraftLimit]=useState(3);
  const [draftAppearance,setDraftAppearance]=useState<Appearance>("system");
  const refresh=useCallback(async()=>{
    const account=accountRef.current;
    try {
      const data=cloud?await loadCloud():loadDemo();
      if(account!==accountRef.current)return false;
      setWorkspace(data);setLoaded(true);
      if(cloud)setLastSynced(new Date());
      return true;
    } catch {
      if(account===accountRef.current)setMessage({kind:"error",text:"Couldn't sync your workspace. Try again."});
      return false;
    } finally {if(account===accountRef.current)setLoading(false)}
  },[cloud]);
  const identify=useCallback((id:string|null,metadata?:Record<string,unknown>)=>{
    if(accountRef.current===id)return;
    accountRef.current=id;setUserId(id);setFirstName(displayName(metadata));
    setWorkspace(EMPTY_WORKSPACE);setLoaded(false);setLastSynced(null);setMessage(null);
    setView("board");setProjectId("all");setSearch("");setDateFilter("all");setPriorityFilter("all");setMobileStage(null);setModal(null);setPendingMove(null);setSelectedTask(null);setSelectedProject(null);setMenuOpen(false);setFiltersOpen(false);setTaskForm({title:"",description:"",projectId:"",priority:"medium",dueDate:"",blocked:false,blockReason:""});setProjectName("");setDragId(null);setDropStage(null);setSidebarCollapsed(false);
    if(id){
      let pref={...DEFAULT_DISPLAY};
      try{pref=parseDisplay(localStorage.getItem("rhythm:display:v2:"+id));localStorage.setItem("rhythm:display:v2:"+id,JSON.stringify({...pref,visited:true}))}catch{}
      setReturning(pref.visited);setDisplay({...pref,visited:true});setGuideOpen(!pref.guideDismissed);
      setLoading(true);
    } else {setDisplay(DEFAULT_DISPLAY);setGuideOpen(false);setLoading(false)}
  },[]);
  function updateDisplay(next:DisplayPreferences){
    setDisplay(next);
    if(!userId)return false;
    try{localStorage.setItem("rhythm:display:v2:"+userId,JSON.stringify(next));return true}catch{return false}
  }
  useEffect(()=>{
    let active=true;
    if(!cloud){queueMicrotask(()=>{if(!active)return;if(allowDemo)identify("demo");else setLoading(false)});return()=>{active=false};}
    // The existing browser client uses an implicit OAuth fragment. Allow the SDK
    // to consume it before cleaning the address; never render provider error text.
    const returningFromAuth=isAuthReturn(window.location.search,window.location.hash);
    const client=supabase();
    const cleanReturn=()=>{if(returningFromAuth)window.history.replaceState(window.history.state,"","/app")};
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      if(!active)return;
      identify(session?.user.id??null,session?.user.user_metadata);
      if(!session)setLoading(false);
    });
    void (async()=>{
      try{
        const initialized=await client.auth.initialize();
        const {data,error}=await client.auth.getSession();
        if(!active)return;
        cleanReturn();
        identify(data.session?.user.id??null,data.session?.user.user_metadata);
        if(!data.session){
          setLoading(false);
          if(error||initialized.error||returningFromAuth)setMessage({kind:"error",text:"Couldn't complete sign-in. Please try again."});
        }
      }catch{
        if(!active)return;
        cleanReturn();setLoading(false);setMessage({kind:"error",text:"Couldn't restore your session. Sign in again."});
      }
    })();
    return()=>{active=false;subscription.unsubscribe()};
  },[cloud,allowDemo,identify]);
  useEffect(()=>{if(userId){const timer=window.setTimeout(()=>void refresh(),0);return()=>window.clearTimeout(timer)}},[userId,refresh]);
  useEffect(()=>{if(loaded&&!cloud)saveDemo(workspace)},[workspace,cloud,loaded]);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-color-scheme: dark)");
    const apply=()=>applyAppearance(loaded&&userId?workspace.appearance:readPublicAppearance(),mq);
    apply();mq.addEventListener("change",apply);return()=>mq.removeEventListener("change",apply);
  },[workspace.appearance,loaded,userId]);
  useEffect(()=>{if(!cloud||!userId)return;const refreshOnFocus=()=>{if(document.visibilityState==="visible"&&!busy)void refresh()};document.addEventListener("visibilitychange",refreshOnFocus);return()=>document.removeEventListener("visibilitychange",refreshOnFocus)},[cloud,userId,busy,refresh]);
  useEffect(()=>{
    if(!menuOpen)return;
    const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenuOpen(false)};
    window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);
  },[menuOpen]);
  useEffect(()=>{
    if(message?.kind!=="info")return;
    const timer=window.setTimeout(()=>setMessage(current=>current===message?null:current),4500);
    return()=>window.clearTimeout(timer);
  },[message]);
  const active=activeCount(workspace.tasks);
  const scoped=useMemo(()=>filterTasks(workspace.tasks,{projectId,search,priority:priorityFilter,date:view==="board"?dateFilter:"all"}),[workspace.tasks,projectId,search,priorityFilter,dateFilter,view]);
  const matching=boardTasks(scoped,display.completed,view==="today");
  const history= scoped.filter(t=>matchesCompletion(t,historyPeriod)).sort((a,b)=>Date.parse(b.completedAt!)-Date.parse(a.completedAt!));
  const weekCompleted=workspace.tasks.filter(t=>matchesCompletion(t,"week")).length;
  const activeStage=mobileStage??initialStage(matching);
  const filtered=projectId!=="all"||search!==""||dateFilter!=="all"||priorityFilter!=="all";
  const greeting=(returning?"Welcome back":"Welcome")+(firstName?", "+firstName:"")+".";
  function navigate(next:"board"|"today"|"history",project="all",period:HistoryPeriod="all"){
    setView(next);setProjectId(project);setDateFilter("all");setSearch("");setPriorityFilter("all");setMobileStage(null);setHistoryPeriod(period);setMenuOpen(false);setFiltersOpen(false);setMessage(null);
  }
  function clearFilters(){setProjectId("all");setSearch("");setDateFilter("all");setPriorityFilter("all");setMobileStage(null)}

  const projectNameFor=(id:string|null)=>workspace.projects.find(p=>p.id===id)?.name??"No project";
  const projectColorFor=(id:string|null)=>workspace.projects.find(p=>p.id===id)?.color??"#A3A6B2";
  const currentProject=workspace.projects.find(p=>p.id===projectId);
  const title=view==="today"?"Due today":view==="history"?"Completed tasks":currentProject?.name??(projectId==="unassigned"?"No project":"Master board");
  async function commit(next:Workspace, save:()=>Promise<void>, feedback="Changes saved.", onWipConflict?:()=>void){
    if(busy||!loaded)return false;
    const account=accountRef.current;setBusy(true);setMessage(null);
    try{
      if(cloud)await save();
      if(account!==accountRef.current)return false;
      setWorkspace(next);
      const synced=cloud?await refresh():true;
      if(synced&&account===accountRef.current)setMessage({kind:"info",text:feedback});
      return account===accountRef.current;
    } catch (error) {
      if(account===accountRef.current){
        if(onWipConflict&&error instanceof Error&&error.message.includes("WIP_LIMIT_REACHED")){
          await refresh();
          if(account===accountRef.current)onWipConflict();
        }else setMessage({kind:"error",text:"Couldn't save your changes. Try again."});
      }
      return false;
    }
    finally{setBusy(false)}
  }
  function openNewTask(){setMessage(null);setSelectedTask(null);setTaskForm({title:"",description:"",projectId:projectId==="all"||projectId==="unassigned"?"":projectId,priority:"medium",dueDate:"",blocked:false,blockReason:""});setModal("new-task")}
  function openEditTask(task:Task){setMessage(null);setSelectedTask(task);setTaskForm({title:task.title,description:task.description,projectId:task.projectId??"",priority:task.priority,dueDate:task.dueDate??"",blocked:task.blocked,blockReason:task.blockReason});setModal("edit-task")}
  async function submitTask(e:React.FormEvent){
    e.preventDefault();const title=taskForm.title.trim();if(!title||title.length>200)return;
    const base=selectedTask??makeTask(title,taskForm.projectId||null);
    const task:Task={...base,title,description:taskForm.description,projectId:taskForm.projectId||null,priority:taskForm.priority,dueDate:taskForm.dueDate||null,
      blocked:taskForm.blocked,blockReason:taskForm.blocked?taskForm.blockReason:"",updatedAt:new Date().toISOString()};
    const ok=await commit({...workspace,tasks:selectedTask?workspace.tasks.map(t=>t.id===task.id?task:t):[...workspace.tasks,task]},()=>writeTask(task),"Task saved.");
    if(ok)setModal(null);
  }
  async function removeTask(task:Task){if(!window.confirm(`Delete “${task.title}”? This cannot be undone.`))return;const ok=await commit({...workspace,tasks:workspace.tasks.filter(t=>t.id!==task.id)},()=>deleteTask(task.id));if(ok)setModal(null)}
  async function actuallyMove(id:string,to:Stage,override=false){
    if(busy||workspace.tasks.find(t=>t.id===id)?.stage===to)return;
    const next=changeTaskStage(workspace.tasks,id,to,override,workspace.wipLimit);
    const task=next.find(t=>t.id===id);if(!task)return;
    setMobileStage(activeStage);
    await commit({...workspace,tasks:next},()=>writeTask(task,override),`Moved to ${STAGES.find(s=>s.id===to)?.label}.`,()=>setPendingMove({id,to}));
  }
  async function moveTask(id:string,to:Stage){
    if(requiresWipOverride(workspace.tasks,workspace.wipLimit,id,to)){setPendingMove({id,to});return}
    await actuallyMove(id,to);
  }
  async function submitProject(e:React.FormEvent){
    e.preventDefault();if(!projectName.trim())return;
    const project=selectedProject?{...selectedProject,name:projectName.trim(),color:projectColor}: {...genProject(projectName),color:projectColor};
    const ok=await commit({...workspace,projects:selectedProject?workspace.projects.map(p=>p.id===project.id?project:p):[...workspace.projects,project]},()=>writeProject(project));
    if(ok){setModal(null);navigate("board",project.id)}
  }
  async function removeProject(project:Project){if(!window.confirm(`Delete project “${project.name}”? Its tasks will move to No project.`))return;
    const ok=await commit({...workspace,projects:workspace.projects.filter(p=>p.id!==project.id),tasks:workspace.tasks.map(t=>t.projectId===project.id?{...t,projectId:null}:t)},()=>deleteProject(project.id));
    if(ok){navigate("board");setModal(null)}
  }
  function openNewProject(){setMessage(null);setSelectedProject(null);setProjectName("");setProjectColor(colors[0]);setModal("new-project")}
  function openEditProject(p:Project){setMessage(null);setSelectedProject(p);setProjectName(p.name);setProjectColor(p.color);setModal("edit-project")}
  function openSettings(){setMessage(null);setDraftLimit(workspace.wipLimit);setDraftAppearance(workspace.appearance);setDraftLayout(display.layout);setDraftCompleted(display.completed);setModal("settings")}
  async function saveSettings(){
    if(busy||!loaded)return;
    const cloudPreferencesChanged=draftLimit!==workspace.wipLimit||draftAppearance!==workspace.appearance;
    if(cloudPreferencesChanged){
      const ok=await commit({...workspace,wipLimit:draftLimit,appearance:draftAppearance},()=>writePreferences(draftLimit,draftAppearance));
      if(!ok)return;
    }
    const persisted=updateDisplay({...display,layout:draftLayout,completed:draftCompleted});
    if(!persisted)setMessage({kind:"warning",text:"Display preferences applied for this session. Your browser prevented saving them."});
    else if(!cloudPreferencesChanged)setMessage({kind:"info",text:"Preferences saved on this browser."});
    setModal(null);
  }
  function exportJson(){const blob=new Blob([JSON.stringify(workspace,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="rhythm-backup.json";a.click();URL.revokeObjectURL(url)}
  async function signIn(){
    if(authStarting)return;
    setAuthStarting(true);setMessage(null);
    try{
      const {error}=await supabase().auth.signInWithOAuth({provider:"google",options:{redirectTo:workspaceReturnUrl(window.location.origin)}});
      if(error)throw error;
    }catch{setMessage({kind:"error",text:"Couldn't start Google sign-in. Please try again."});setAuthStarting(false)}
  }
  if(loading)return <main className="login-page"><p role="status">Loading Rhythm…</p></main>;
  if(!cloud&&!allowDemo)return <main className="login-page"><div className="login-card"><Brand/><h1>Workspace unavailable</h1><p role="alert">Rhythm is not configured for cloud access. Please try again later.</p></div></main>;
  if(cloud&&!userId)return <main className="login-page"><div className="login-card"><Brand/><h1>Make progress your own.</h1><p>Rhythm brings every commitment into one intentional workspace, so you can focus on what matters and finish what you start.</p><button className="btn btn-primary" disabled={authStarting} onClick={()=>void signIn()}><ShieldCheck size={17}/> {authStarting?"Connecting…":"Continue with Google"}</button><p style={{fontSize:12}}>Your tasks are private to your account.</p>{message&&<p role="alert">{message.text}</p>}</div></main>;
  function reopen(task:Task){setSelectedTask(task);setReopenStage("ready");setModal("reopen")}
  function taskCard(t:Task){
    return <article key={t.id} className={`task-card ${dragId===t.id?"dragging":""}`} draggable={!busy&&view!=="history"} onDragStart={e=>{setDragId(t.id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",t.id)}} onDragEnd={()=>{setDragId(null);setDropStage(null)}}>
      <div className="task-project"><span className="priority-dot" style={{background:projectColorFor(t.projectId)}}/>{projectNameFor(t.projectId)}<GripVertical className="drag-handle" size={16}/></div>
      <button className="task-title task-title-button" onClick={()=>openEditTask(t)}>{t.title}</button>
      {t.description&&<p className="task-desc">{t.description.length>95?t.description.slice(0,95)+"…":t.description}</p>}
      <div className="task-meta"><span className="small-tag"><span className="priority-dot" style={{background:priorityColors[t.priority]}}/>{t.priority}</span>{t.dueDate&&<span className="small-tag"><CalendarDays size={12}/>{t.dueDate}{t.dueDate<todayStr()&&t.stage!=="done"?" · late":""}</span>}{t.blocked&&<span className="small-tag"><AlertCircle size={12}/> Blocked</span>}</div>
      {t.stage==="done"&&t.completedAt&&<p className="task-desc completed-date">Completed {new Date(t.completedAt).toLocaleDateString()}</p>}
      <div className="task-bottom">
        {t.stage==="done"?<button className="btn btn-sm" disabled={busy} onClick={()=>reopen(t)}><RotateCcw size={15}/> Reopen task</button>:<select aria-label={`Move ${t.title} to stage`} className="field move-select" value={t.stage} disabled={busy} onChange={e=>void moveTask(t.id,e.target.value as Stage)}>{STAGES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select>}
        <button className="icon-btn" aria-label={`Edit ${t.title}`} title="Edit task" onClick={()=>openEditTask(t)}><Pencil size={16}/></button>
      </div>
    </article>;
  }
  return <div className={`app-shell ${sidebarCollapsed?"collapsed":""}`}>
    <aside className={`sidebar ${menuOpen?"open":""}`} aria-label="Workspace navigation">
      <Brand/>
      <div className="side-nav"><div className="side-label">WORKSPACE</div>
        <button className={`side-btn ${view==="board"&&projectId==="all"?"active":""}`} aria-current={view==="board"&&projectId==="all"?"page":undefined} onClick={()=>navigate("board")}><LayoutDashboard size={17}/> Master board</button>
        <div className="nav-with-help"><button className={`side-btn ${view==="today"?"active":""}`} aria-current={view==="today"?"page":undefined} onClick={()=>navigate("today")}><CalendarDays size={17}/> Due today</button><Help label="About Due today">Unfinished tasks due today, across all projects.</Help></div>
        <button className={`side-btn ${view==="history"?"active":""}`} aria-current={view==="history"?"page":undefined} onClick={()=>navigate("history")}><History size={17}/> Completed tasks</button>
      </div>
      <div className="side-nav"><div className="side-label">PROJECTS</div>
        {workspace.projects.map(p=><button key={p.id} className={`side-btn ${view==="board"&&projectId===p.id?"active":""}`} aria-current={view==="board"&&projectId===p.id?"page":undefined} onClick={()=>navigate("board",p.id)}><span className="project-dot" style={{background:p.color}}/>{p.name}</button>)}
        <div className="nav-with-help"><button className={`side-btn ${view==="board"&&projectId==="unassigned"?"active":""}`} onClick={()=>navigate("board","unassigned")}><FolderClosed size={16}/> No project</button><Help label="About No project">Tasks that don&apos;t belong to any project.</Help></div>
        <button className="side-btn" disabled={!loaded} onClick={()=>{setMenuOpen(false);openNewProject()}}><Plus size={16}/> New project</button>
      </div>
      <div className="sidebar-footer"><button className="side-btn" onClick={()=>{setMenuOpen(false);setGuideOpen(true)}}><CircleHelp size={17}/> Help</button><button className="side-btn" disabled={!loaded} onClick={()=>{setMenuOpen(false);openSettings()}}><Settings2 size={17}/> Preferences</button>{cloud&&<button className="side-btn" onClick={()=>void supabase().auth.signOut()}><LogOut size={17}/> Sign out</button>}</div>
    </aside>
    <main className="workspace">
      <header className="topbar">
        <div className="topbar-heading"><div className="greeting-row"><button className="btn btn-ghost btn-icon mobile-menu" aria-label="Open navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}><Menu size={19}/></button><button className="btn btn-ghost btn-icon desktop-sidebar-toggle" aria-label={sidebarCollapsed?"Expand sidebar":"Collapse sidebar"} onClick={()=>setSidebarCollapsed(v=>!v)}>{sidebarCollapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button><p className="greeting">{greeting}</p></div><h1 className="page-title">{title}</h1><p className="subtitle">{view==="today"?"Unfinished tasks due today.":view==="history"?"Review completed work or reopen a task.":projectId==="all"?capacitySummary(active,workspace.wipLimit):projectId==="unassigned"?"Tasks without a project.":"Tasks in this project."}</p></div>
        <div className="toolbar-actions"><button className="btn btn-ghost" onClick={()=>{setMessage(null);void refresh()}} disabled={busy}><RefreshCw size={16}/> Refresh</button>{currentProject&&view==="board"&&<button className="btn btn-ghost" onClick={()=>openEditProject(currentProject)}><Pencil size={16}/> Project</button>}<button className="btn btn-primary" disabled={!loaded||busy} onClick={openNewTask}><Plus size={17}/> New task</button></div>
      </header>
      {guideOpen&&<section className="welcome-guide" aria-label="Welcome guide"><div className="guide-heading"><h2>How Rhythm works</h2><button className="icon-btn" aria-label="Dismiss welcome guide" onClick={()=>{setGuideOpen(false);updateDisplay({...display,guideDismissed:true})}}><X size={18}/></button></div><div className="guide-stages">{STAGES.map(s=><div key={s.id}><strong>{s.label}</strong><p>{stageHelp[s.id]}</p></div>)}</div><p>Start with a limit of three active tasks. Adjust it in Preferences if you need to.</p><button className="btn btn-sm" onClick={()=>{setGuideOpen(false);updateDisplay({...display,guideDismissed:true})}}>Got it</button></section>}
      <section className="stats" aria-label="Workspace summary">
        <div className="stat"><div className="stat-label">Open tasks</div><div className="stat-value">{workspace.tasks.filter(t=>t.stage!=="done").length}</div><div className="stat-note">Across all projects</div></div>
        <div className="stat"><div className="stat-label">Active work <Help label="About work in progress">Your global work-in-progress limit includes every started task, even when blocked or filtered out.</Help></div><div className="stat-value">{active}<span className="stat-limit"> / {workspace.wipLimit}</span></div><div className="stat-note">{capacityText(active,workspace.wipLimit)}</div></div>
        <button className="stat stat-link" onClick={()=>navigate("history","all","week")}><div className="stat-label">Completed</div><div className="stat-value">{weekCompleted}</div><div className="stat-note">This week · View history</div></button>
      </section>
      <div className="feedback-strip" aria-live="polite"><span>{busy?"Saving changes…":cloud?(lastSynced?`Last synced: ${lastSynced.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}`:"Not yet synced"):"Demo · This browser only"}</span><Help label="About sync">Rhythm refreshes after saving or returning to this tab. It does not continuously sync in real time.</Help></div>
      {message&&<div className={`message ${message.kind}`} role={message.kind==="error"?"alert":"status"}>{message.kind==="info"?<Check size={17}/>:<AlertCircle size={17}/>}<span>{message.text}</span>{message.kind==="error"&&<button className="btn btn-sm" onClick={()=>{setMessage(null);void refresh()}}>Retry sync</button>}<button className="icon-btn dismiss-message" onClick={()=>setMessage(null)} aria-label="Dismiss message"><X size={16}/></button></div>}
      <div className={`filterbar ${filtersOpen?"filters-open":""}`}>
        <label className="searchbox"><Search size={16}/><input aria-label="Search tasks" placeholder="Search tasks…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        <button className="btn mobile-filters-toggle" aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(v=>!v)}><Settings2 size={16}/> Filters{filtered?" · active":""}</button>
        <select className="field" aria-label="Project filter" value={projectId} onChange={e=>setProjectId(e.target.value)}><option value="all">All projects</option><option value="unassigned">No project</option>{workspace.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        {view==="board"&&<select className="field" aria-label="Due date filter" value={dateFilter} onChange={e=>setDateFilter(e.target.value)}><option value="all">All dates</option><option value="today">Today</option><option value="week">This week</option><option value="overdue">Overdue</option><option value="undated">No due date</option></select>}
        <select className="field" aria-label="Priority filter" value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select>
        {view==="history"&&<select className="field history-period" aria-label="Completion period" value={historyPeriod} onChange={e=>setHistoryPeriod(e.target.value as HistoryPeriod)}><option value="week">This week</option>{COMPLETION_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>}
        {filtered&&<button className="btn btn-ghost clear-filters" onClick={clearFilters}>Clear filters</button>}<span className="filters-hint">{view==="history"?history.length:matching.length} matching tasks · Active work is global</span>
      </div>
      {view==="history"?<section className="history-list" aria-label="Completed tasks">{history.length?history.map(taskCard):<div className="empty-col">No completed tasks match these filters.</div>}</section>:<>
        {view==="board"&&<div className="board-controls"><span>Done: {COMPLETION_OPTIONS.find(o=>o.value===display.completed)?.label}</span><Help label="About completed visibility">Older completions stay in your workspace. View their history at any time.</Help><button className="text-btn" onClick={()=>navigate("history",projectId)}>View completed tasks</button></div>}
        <div className="stage-tabs" role="group" aria-label="Board stages">{STAGES.map(s=><button key={s.id} type="button" aria-pressed={activeStage===s.id} className={activeStage===s.id?"selected":""} onClick={()=>setMobileStage(s.id)}>{s.label}<span>{matching.filter(t=>t.stage===s.id).length}</span></button>)}</div>
        {view==="today"&&!matching.length&&<p className="empty-note">No unfinished tasks due today.</p>}
        <section className={`board ${display.layout}`} aria-label="Kanban board">{STAGES.map(stage=>{const cards=matching.filter(t=>t.stage===stage.id).sort((a,b)=>a.position-b.position);return <section key={stage.id} className={`column ${activeStage===stage.id?"mobile-active":""} ${dropStage===stage.id?"drop-target":""}`} aria-label={stage.label} onDragOver={e=>{if(dragId){e.preventDefault();e.dataTransfer.dropEffect="move";setDropStage(stage.id)}}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDropStage(null)}} onDrop={e=>{e.preventDefault();setDropStage(null);if(dragId){const t=workspace.tasks.find(t=>t.id===dragId);if(t?.stage==="done"&&stage.id!=="done"){setSelectedTask(t);setReopenStage(stage.id);setModal("reopen")}else void moveTask(dragId,stage.id);setDragId(null)}}}><div className="column-head"><h2 className="column-title">{stage.label}</h2><Help label={`About ${stage.label}`}>{stageHelp[stage.id]}</Help><span className="count-pill">{cards.length}</span></div><div className="column-accent" style={{background:stageColors[stage.id]}}/>{cards.length?cards.map(taskCard):<div className="empty-col">{filtered?"No matching tasks.":stage.hint}</div>}</section>})}</section>
      </>}
    </main>
    {menuOpen&&<button className="nav-overlay" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
    {pendingMove&&<Dialog title="You're at your limit" onClose={()=>setPendingMove(null)}><p>{active} of {workspace.wipLimit} active tasks. Finish or pause a task before starting another, or make an exception.</p><div className="dialog-actions"><button className="btn" onClick={()=>setPendingMove(null)}>Not now</button><button className="btn btn-gold" onClick={()=>{const m=pendingMove;setPendingMove(null);void actuallyMove(m.id,m.to,true)}}>Start anyway</button></div></Dialog>}
    {modal&&<Dialog title={modal==="new-task"?"New task":modal==="edit-task"?"Edit task":modal==="new-project"?"New project":modal==="edit-project"?"Project details":modal==="reopen"?"Reopen task":"Workspace preferences"} onClose={()=>setModal(null)} busy={busy}>
    {message?.kind==="error"&&<p className="form-error" role="alert">{message.text}</p>}
    {modal==="reopen"&&selectedTask&&<><p>Move this task out of Done. Its previous workflow events are retained.</p><div className="form-row"><label htmlFor="reopen-stage">Move to</label><select className="field" id="reopen-stage" value={reopenStage} onChange={e=>setReopenStage(e.target.value as Stage)}>{STAGES.filter(s=>s.id!=="done").map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></div><div className="dialog-actions"><button className="btn" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={()=>{setModal(null);void moveTask(selectedTask.id,reopenStage)}}>Reopen task</button></div></>}
      {(modal==="new-task"||modal==="edit-task")&&<form onSubmit={e=>void submitTask(e)}><div className="form-row"><label htmlFor="task-title">Task title *</label><input id="task-title" className="field" maxLength={200} required placeholder="What needs to get done?" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/></div><div className="form-row"><label htmlFor="task-desc">Description</label><textarea id="task-desc" rows={3} className="field" placeholder="Add useful context…" value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})}/></div><div className="form-grid"><div className="form-row"><label htmlFor="task-project">Project</label><select id="task-project" className="field" value={taskForm.projectId} onChange={e=>setTaskForm({...taskForm,projectId:e.target.value})}><option value="">No project</option>{workspace.projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></div><div className="form-row"><div className="field-label"><label htmlFor="task-priority">Priority</label><Help label="About priority">High, medium or low helps you choose what to work on next. It does not automatically move tasks.</Help></div><select id="task-priority" className="field" value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value as Priority})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div></div><div className="form-row"><label htmlFor="task-due">Due date</label><input type="date" id="task-due" className="field" value={taskForm.dueDate} onChange={e=>setTaskForm({...taskForm,dueDate:e.target.value})}/></div>{selectedTask?.stage==="in_progress"&&<><label style={{display:"flex",gap:9,alignItems:"center"}}><input type="checkbox" checked={taskForm.blocked} onChange={e=>setTaskForm({...taskForm,blocked:e.target.checked})}/> Mark as blocked</label><Help label="About blocked tasks">Blocked tasks stay In progress and count towards your limit.</Help>{taskForm.blocked&&<div className="form-row"><label htmlFor="block-reason">What&apos;s blocking progress?</label><input className="field" id="block-reason" value={taskForm.blockReason} onChange={e=>setTaskForm({...taskForm,blockReason:e.target.value})}/></div>}</>}
      <div className="dialog-actions">{selectedTask&&<button type="button" className="btn" style={{marginRight:"auto",color:"#C96E61"}} onClick={()=>void removeTask(selectedTask)} disabled={busy}><Trash2 size={14}/> Delete</button>}<button type="button" className="btn" disabled={busy} onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" type="submit" disabled={!taskForm.title.trim()||busy}><Check size={16}/> {busy?"Saving…":"Save task"}</button></div></form>}
      {(modal==="new-project"||modal==="edit-project")&&<form onSubmit={e=>void submitProject(e)}><div className="form-row"><label htmlFor="project-name">Project name *</label><input id="project-name" maxLength={70} className="field" required placeholder="e.g. Portfolio project" value={projectName} onChange={e=>setProjectName(e.target.value)}/></div><div className="form-row"><label>Project color</label><div style={{display:"flex",gap:9,flexWrap:"wrap"}}>{colors.map(c=><button key={c} type="button" aria-label={`Select color ${c}`} onClick={()=>setProjectColor(c)} style={{width:30,height:30,borderRadius:10,background:c,border:projectColor===c?"3px solid var(--text)":"2px solid transparent"}}/>)}</div></div><div className="dialog-actions">{selectedProject&&<button type="button" className="btn" style={{marginRight:"auto",color:"#C96E61"}} onClick={()=>void removeProject(selectedProject)} disabled={busy}><Trash2 size={14}/> Delete</button>}<button type="button" className="btn" disabled={busy} onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" disabled={!projectName.trim()||busy}>Save project</button></div></form>}
      {modal==="settings"&&<><p>Desktop board layout and completed visibility are saved for this account in this browser. On phones, the board always uses stage tabs.</p><div className="form-row"><label htmlFor="wip-limit">Maximum work in progress (recommended 1–3)</label><select id="wip-limit" className="field" value={draftLimit} onChange={e=>setDraftLimit(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}{i+1===3?" · default":""}</option>)}</select></div><div className="form-row"><label htmlFor="appearance">Appearance</label><select id="appearance" className="field" value={draftAppearance} onChange={e=>setDraftAppearance(e.target.value as Appearance)}><option value="system">Follow system</option><option value="light">Light mode</option><option value="dark">Dark mode</option></select></div><p style={{fontSize:12}}>Three is the default. We recommend one to three active tasks across all projects. Blocked work counts towards your limit.</p><div className="form-row"><label htmlFor="layout">Desktop board layout</label><select id="layout" className="field" value={draftLayout} onChange={e=>setDraftLayout(e.target.value as BoardLayout)}><option value="horizontal">Horizontal · four columns</option><option value="wrapped">Wrapped · two rows of two</option></select></div><div className="form-row"><label htmlFor="completed">Show completed tasks</label><select id="completed" className="field" value={draftCompleted} onChange={e=>setDraftCompleted(e.target.value as CompletionPeriod)}>{COMPLETION_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></div><button className="btn" onClick={exportJson}><Download size={16}/> Export workspace</button><InstallHelp/><div className="dialog-actions"><button className="btn" disabled={busy} onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={()=>void saveSettings()} disabled={busy}>Save preferences</button></div></>}
    </Dialog>}
  </div>;
}
