import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, Archive, ArrowDownToLine, BarChart3, BookOpen, Boxes, CalendarDays,
  CheckSquare, ChevronDown, ClipboardCheck, Cpu, FileCheck2, FileText, FolderKanban,
  HardDrive, LayoutDashboard, Menu, Package, Plus, RadioTower, ShieldAlert,
  Upload, Wrench, X
} from "lucide-react";
import type { Project, Task, BOMItem, FMEAItem, DocumentRecord, CheckStatus } from "./types";
import { loadWorkspace, saveWorkspace, replaceWorkspace } from "./database";
import { migrateBackup } from "./migration";
import { DFM_ITEMS, EMC_ITEMS, RELEASE_TEAMS, RELEASE_CHECKS } from "./data/defaults";

type ModuleKey = "dashboard"|"schedule"|"documents"|"bom"|"dfm"|"emc"|"fmea"|"cost"|"gerber"|"reports";
const nav: {key: ModuleKey; label: string; icon: typeof LayoutDashboard}[] = [
  {key:"dashboard",label:"Dashboard",icon:LayoutDashboard},
  {key:"schedule",label:"Schedule",icon:CalendarDays},
  {key:"documents",label:"Documents",icon:FileText},
  {key:"bom",label:"BOM",icon:Package},
  {key:"dfm",label:"DFM",icon:Wrench},
  {key:"emc",label:"EMC",icon:RadioTower},
  {key:"fmea",label:"FMEA",icon:ShieldAlert},
  {key:"cost",label:"Cost",icon:BarChart3},
  {key:"gerber",label:"Gerber",icon:FileCheck2},
  {key:"reports",label:"Reports",icon:BookOpen}
];
const money = (n:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
const date = () => new Date().toISOString().slice(0,10);
const uid = () => crypto.randomUUID();

export default function App() {
  const [workspace,setWorkspace] = useState<{schemaVersion:number;projects:Project[]}|null>(null);
  const [activeId,setActiveId] = useState("");
  const [mobileOpen,setMobileOpen] = useState(false);
  const [notice,setNotice] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { loadWorkspace().then(w => {setWorkspace(w);setActiveId(w.projects[0]?.id || "");}).catch(e=>setNotice(String(e))); }, []);
  const project = workspace?.projects.find(p=>p.id===activeId);
  useEffect(() => { if (workspace) saveWorkspace(workspace).catch(e=>setNotice(`Save failed: ${String(e)}`)); }, [workspace]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const updateProject = (fn:(p:Project)=>Project) => {
    setWorkspace(w => w ? {...w,projects:w.projects.map(p=>p.id===activeId?fn({...p,updatedAt:new Date().toISOString()}):p)} : w);
  };
  const exportJSON = () => {
    if (!workspace) return;
    download("edic-backup.json",JSON.stringify(workspace,null,2),"application/json");
    setNotice("Workspace backup exported.");
  };
  const importJSON = async (file?:File) => {
    if (!file) return;
    try {
      const parsed = migrateBackup(JSON.parse(await file.text()));
      if (!confirm(`Import ${parsed.projects.length} project(s)? This replaces the current local workspace.`)) return;
      await replaceWorkspace(parsed); setWorkspace(parsed); setActiveId(parsed.projects[0]?.id || "");
      setNotice("Backup imported successfully.");
    } catch(e) { setNotice(`Import failed: ${e instanceof Error?e.message:String(e)}`); }
  };
  const createNewProject = () => {
    const name = prompt("Project name");
    if (!name?.trim()) return;
    const p = emptyProject(name.trim());
    setWorkspace(w=>w?{...w,projects:[...w.projects,p]}:{schemaVersion:1,projects:[p]});
    setActiveId(p.id);
  };
  if (!workspace || !project) return <div className="loading">Loading EDIC workspace…</div>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Cpu size={21}/></div><div><strong>EDIC</strong><span>ENGINEERING DESIGN INSPECTION CONTROL</span></div><button className="icon-button mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="project-switch">
        <select aria-label="Active project" value={activeId} onChange={e=>setActiveId(e.target.value)}>
          {workspace.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <button className="icon-button add-project" title="Create project" onClick={createNewProject}><Plus size={16}/></button>
      </div>
      <div className="nav-label">ENGINEERING</div>
      <nav className="side-nav">{nav.map(item=><NavLink key={item.key} to={`/${item.key}`} className={({isActive})=>`nav-link ${isActive?"active":""}`}><item.icon size={18}/><span>{item.label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="local-status"><span className="status-dot"/> Local workspace <small>Saved in this browser</small></div>
        <NavLink
          to="/data"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <HardDrive size={18} />
          Data & Backup
        </NavLink>
      </div>
      <div className="sidebar-footer">EDIC V1.0 <span>LOCAL-FIRST EDITION</span></div>
    </aside>
    {mobileOpen && <button className="scrim" aria-label="Close navigation" onClick={()=>setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button menu-button" onClick={()=>setMobileOpen(true)}><Menu/></button>
        <div className="breadcrumb">Engineering Workspace <span>/</span> {nav.find(n=>`/${n.key}`===location.pathname)?.label || (location.pathname==="/data"?"Data & Backup":"Workspace")}</div>
        <div className="topbar-right"><span className="local-pill"><span className="status-dot"/> Local data</span><button className="button button-secondary button-small" onClick={exportJSON}><ArrowDownToLine size={15}/> Backup</button></div>
      </header>
      <div className="page-content">
        {notice && <div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
        <Routes>
          <Route path="/" element={<Dashboard project={project} allProjects={workspace.projects} onNavigate={(k)=>navigate(`/${k}`)}/>}/>
          <Route path="/dashboard" element={<Dashboard project={project} allProjects={workspace.projects} onNavigate={(k)=>navigate(`/${k}`)}/>}/>
          <Route path="/schedule" element={<Schedule project={project} update={updateProject}/>}/>
          <Route path="/documents" element={<Documents project={project} update={updateProject}/>}/>
          <Route path="/bom" element={<BOM project={project} update={updateProject}/>}/>
          <Route path="/dfm" element={<Checks title="Design for Manufacturing" group="DFM" items={DFM_ITEMS} project={project} update={updateProject}/>}/>
          <Route path="/emc" element={<Checks title="Electromagnetic Compatibility" group="EMC" items={EMC_ITEMS} project={project} update={updateProject}/>}/>
          <Route path="/fmea" element={<FMEA project={project} update={updateProject}/>}/>
          <Route path="/cost" element={<Cost project={project} update={updateProject}/>}/>
          <Route path="/gerber" element={<Gerber project={project} update={updateProject}/>}/>
          <Route path="/reports" element={<Reports project={project}/>}/>
          <Route path="/data" element={<DataPage onExport={exportJSON} onImport={importJSON} projectCount={workspace.projects.length} onReset={()=>{if(confirm("Delete all local EDIC projects from this browser? Export a backup first.")){const fresh={schemaVersion:1,projects:[emptyProject("New engineering project")]};setWorkspace(fresh);setActiveId(fresh.projects[0].id);}}}/>}/>
        </Routes>
      </div>
    </main>
  </div>;
}

function emptyProject(name:string):Project {
  const p = {
    id:uid(),name,revision:"A",description:"",category:"General engineering",status:"Planning" as const,
    createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),
    schedule:[],documents:[],bom:[],checks:{},fmea:[],
    cost:{pcb:0,assembly:0,test:0,pack:0,overhead:0,volume:1000,yield:98,nre:0},
    gerber:[],releaseTeams:{},releaseChecks:{}
  };
  return p;
}
function download(name:string,data:string,type:string) {
  const a=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type}));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function PageHeading({eyebrow,title,description,actions}:{eyebrow:string;title:string;description:string;actions?:React.ReactNode}) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{actions&&<div className="heading-actions">{actions}</div>}</div>;
}
function Metric({label,value,sub,icon:Icon,tone="blue"}:{label:string;value:string|number;sub:string;icon:typeof Activity;tone?:string}) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={19}/></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-sub">{sub}</div></div>;
}
function Dashboard({project,allProjects,onNavigate}:{project:Project;allProjects:Project[];onNavigate:(k:string)=>void}) {
  const done=project.schedule.filter(t=>Number(t.progress)===100).length;
  const openFmea=project.fmea.filter(f=>f.status!=="Closed"||!f.evidence).length;
  const checks=Object.values(project.checks),passed=checks.filter(c=>c.status==="Pass").length;
  const failed=checks.filter(c=>c.status==="Fail").length;
  const totalChecks=DFM_ITEMS.length+EMC_ITEMS.length;
  const completedChecks=checks.filter(c=>c.status==="Pass"||c.status==="Fail"||c.status==="N/A").length;
  const progress=project.schedule.length?Math.round(project.schedule.reduce((a,t)=>a+Math.max(0,Math.min(100,Number(t.progress)||0)),0)/project.schedule.length):0;
  const upcoming=project.schedule.filter(t=>t.progress<100).slice(0,5);
  return <>
    <PageHeading eyebrow="ENGINEERING OVERVIEW" title="Project dashboard" description="A consolidated view of design progress, engineering actions and release readiness." actions={<span className="project-revision">REV {project.revision}</span>}/>
    <div className="project-banner"><div><span className="banner-kicker">ACTIVE PROJECT</span><h2>{project.name}</h2><p>{project.description||"No project description added."}</p></div><div className="banner-meta"><span className={`status-badge ${project.status.toLowerCase().replace(" ","-")}`}>{project.status}</span><span>Updated {new Date(project.updatedAt).toLocaleDateString()}</span></div></div>
    <div className="metric-grid">
      <Metric label="Schedule progress" value={`${progress}%`} sub={`${done} of ${project.schedule.length} activities complete`} icon={Activity}/>
      <Metric label="BOM line items" value={project.bom.length} sub="Component records" icon={Boxes} tone="purple"/>
      <Metric label="Open FMEA actions" value={openFmea} sub="Require attention or evidence" icon={ShieldAlert} tone="orange"/>
      <Metric label="Checklist failures" value={failed} sub={`${passed} checks passed`} icon={ClipboardCheck} tone={failed?"red":"green"}/>
    </div>
    <div className="dashboard-grid">
      <section className="panel"><div className="panel-heading"><div><h3>Engineering checklist</h3><p>DFM and EMC checkpoint status</p></div><button className="text-button" onClick={()=>onNavigate("dfm")}>Open reviews <ChevronDown size={14}/></button></div>
        <div className="progress-row"><div><strong>{completedChecks} / {totalChecks}</strong><span>Reviewed checkpoints</span></div><strong>{Math.round(completedChecks/totalChecks*100)}%</strong></div>
        <div className="progress-track"><div style={{width:`${completedChecks/totalChecks*100}%`}}/></div>
        <div className="legend-row"><span><i className="legend-dot green"/>Pass {passed}</span><span><i className="legend-dot red"/>Fail {failed}</span><span><i className="legend-dot gray"/>Not reviewed {totalChecks-completedChecks}</span></div>
      </section>
      <section className="panel"><div className="panel-heading"><div><h3>Project portfolio</h3><p>Projects stored in this browser</p></div><span className="subtle-count">{allProjects.length} total</span></div>
        <div className="portfolio-list">{allProjects.slice(0,5).map(p=><div className="portfolio-item" key={p.id}><div className="portfolio-symbol"><FolderKanban size={17}/></div><div className="portfolio-name"><strong>{p.name}</strong><span>{p.category}</span></div><span className={`status-badge ${p.status.toLowerCase().replace(" ","-")}`}>{p.status}</span></div>)}</div>
      </section>
      <section className="panel wide-panel"><div className="panel-heading"><div><h3>Upcoming engineering activities</h3><p>Next incomplete items in the project schedule</p></div><button className="text-button" onClick={()=>onNavigate("schedule")}>View schedule <ChevronDown size={14}/></button></div>
        {upcoming.length?<div className="activity-list">{upcoming.map(t=><div className="activity-item" key={t.id}><div className="activity-marker"/><div className="activity-main"><strong>{t.name}</strong><span>{t.owner||"Unassigned"} · Due {t.end||"Not scheduled"}</span></div><div className="activity-progress"><div className="mini-track"><div style={{width:`${Math.min(100,Math.max(0,t.progress))}%`}}/></div><span>{t.progress}%</span></div></div>)}</div>:<Empty text="No scheduled activities. Add activities in the Schedule module."/>}
      </section>
    </div>
  </>;
}
function Empty({text}:{text:string}) { return <div className="empty-state">{text}</div>; }
function Table({headers,children}:{headers:string[];children:React.ReactNode}) {return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;}
function Input({value,onChange,type="text",placeholder=""}:{value:string|number|undefined;onChange:(v:string)=>void;type?:string;placeholder?:string}) {return <input type={type} value={value??""} placeholder={placeholder} onChange={e=>onChange(e.target.value)} />;}
function Select({value,onChange,options}:{value:string;onChange:(v:string)=>void;options:string[]}) {return <select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select>;}

function Schedule({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const patch=(id:string,key:keyof Task,value:string|number)=>update(p=>({...p,schedule:p.schedule.map(t=>t.id===id?{...t,[key]:value}:t)}));
  const add=()=>update(p=>({...p,schedule:[...p.schedule,{id:uid(),name:"New activity",owner:"",start:date(),end:date(),baseline:date(),actual:"",dependency:"",progress:0}]}));
  return <><PageHeading eyebrow="PROJECT PLANNING" title="Project schedule" description="Manage engineering activities, ownership, dates, dependencies and progress." actions={<button className="button button-primary" onClick={add}><Plus size={16}/> Add activity</button>}/>
    <div className="panel"><div className="panel-heading"><div><h3>Activity register</h3><p>Baseline dates are retained for comparison. Dependencies are recorded but are not automatically rescheduled.</p></div><span className="subtle-count">{project.schedule.length} activities</span></div>
    <Table headers={["Activity","Owner","Start","End","Baseline end","Actual end","Dependency","Progress",""]}>{project.schedule.map(t=><tr key={t.id}>
      <td className="wide-cell"><Input value={t.name} onChange={v=>patch(t.id,"name",v)}/></td><td><Input value={t.owner} onChange={v=>patch(t.id,"owner",v)} placeholder="Owner"/></td>
      <td><Input type="date" value={t.start} onChange={v=>patch(t.id,"start",v)}/></td><td><Input type="date" value={t.end} onChange={v=>patch(t.id,"end",v)}/></td><td><Input type="date" value={t.baseline} onChange={v=>patch(t.id,"baseline",v)}/></td><td><Input type="date" value={t.actual} onChange={v=>patch(t.id,"actual",v)}/></td><td><Input value={t.dependency} onChange={v=>patch(t.id,"dependency",v)} placeholder="Task ID"/></td>
      <td><div className="progress-input"><Input type="number" value={t.progress} onChange={v=>patch(t.id,"progress",Math.max(0,Math.min(100,Number(v))))}/><span>%</span></div></td>
      <td><button className="icon-button danger-icon" title="Delete activity" onClick={()=>update(p=>({...p,schedule:p.schedule.filter(x=>x.id!==t.id)}))}><X size={16}/></button></td>
    </tr>)}</Table></div>
    <div className="panel gantt-panel"><div className="panel-heading"><div><h3>Schedule timeline</h3><p>Visual date-range overview. Bars are proportional to the current schedule window.</p></div></div><Gantt tasks={project.schedule}/></div>
  </>;
}
function Gantt({tasks}:{tasks:Task[]}) {
  const valid=tasks.filter(t=>t.start&&t.end&&new Date(t.end)>=new Date(t.start));
  if(!valid.length)return <Empty text="Add valid start and end dates to display the schedule timeline."/>;
  const min=Math.min(...valid.map(t=>new Date(t.start).getTime())),max=Math.max(...valid.map(t=>new Date(t.end).getTime()+86400000)),span=Math.max(86400000,max-min);
  return <div className="gantt">{valid.map(t=>{const left=(new Date(t.start).getTime()-min)/span*100,width=Math.max(1,(new Date(t.end).getTime()+86400000-new Date(t.start).getTime())/span*100);return <div className="gantt-row" key={t.id}><span title={t.name}>{t.name}</span><div className="gantt-track"><div className="gantt-bar" style={{left:`${left}%`,width:`${width}%`}}><i style={{width:`${Math.max(0,Math.min(100,t.progress))}%`}}/></div></div></div>})}</div>;
}
function Documents({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const patch=(id:string,key:keyof DocumentRecord,value:string)=>update(p=>({...p,documents:p.documents.map(d=>d.id===id?{...d,[key]:value}:d)}));
  return <><PageHeading eyebrow="ENGINEERING RECORDS" title="Document register" description="Track controlled engineering documents, revisions, owners and references." actions={<button className="button button-primary" onClick={()=>update(p=>({...p,documents:[...p.documents,{id:uid(),phase:"",name:"",revision:"A",owner:"",reference:"",status:"Draft"}]}))}><Plus size={16}/> Add document</button>}/>
    <div className="panel"><Table headers={["Phase","Document","Revision","Owner","Reference / path","Status",""]}>{project.documents.map(d=><tr key={d.id}>{(["phase","name","revision","owner","reference"] as const).map(k=><td key={k}><Input value={d[k]} onChange={v=>patch(d.id,k,v)}/></td>)}<td><Select value={d.status} onChange={v=>patch(d.id,"status",v)} options={["Draft","In review","Approved","Released","Obsolete"]}/></td><td><button className="icon-button danger-icon" onClick={()=>update(p=>({...p,documents:p.documents.filter(x=>x.id!==d.id)}))}><X size={16}/></button></td></tr>)}</Table>{!project.documents.length&&<Empty text="No documents registered for this project yet."/>}</div>
  </>;
}
const bomKeys=["ref","mpn","maker","qty","price","aec","lifecycle","alternate"] as const;
function BOM({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const patch=(id:string,key:keyof BOMItem,value:string)=>update(p=>({...p,bom:p.bom.map(b=>b.id===id?{...b,[key]:["qty","price"].includes(key)?Number(value):value}:b)}));
  const importCSV=async(file?:File)=>{if(!file)return;try{const rows=parseCSV(await file.text());const headers=rows.shift()?.map(x=>x.trim().toLowerCase())||[];if(!bomKeys.every(k=>headers.includes(k)))throw new Error(`CSV must include: ${bomKeys.join(", ")}`);const items=rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(bomKeys.map(k=>[k,r[headers.indexOf(k)]||""])) as unknown as BOMItem).map(b=>({...b,id:uid(),qty:Number(b.qty)||0,price:Number(b.price)||0}));update(p=>({...p,bom:items}));}catch(e){alert(e instanceof Error?e.message:String(e));}};
  const exportCSV=()=>download("edic-bom.csv",[bomKeys.join(","),...project.bom.map(b=>bomKeys.map(k=>csvEscape(String(b[k]??""))).join(","))].join("\n"),"text/csv");
  return <><PageHeading eyebrow="COMPONENT ENGINEERING" title="Bill of materials" description="Maintain component references, supplier information, qualification declarations and pricing." actions={<><label className="button button-secondary"><Upload size={15}/> Import CSV<input hidden type="file" accept=".csv" onChange={e=>importCSV(e.target.files?.[0])}/></label><button className="button button-secondary" onClick={exportCSV}><ArrowDownToLine size={15}/> Export CSV</button><button className="button button-primary" onClick={()=>update(p=>({...p,bom:[...p.bom,{id:uid(),ref:"",mpn:"",maker:"",qty:1,price:0,aec:"",lifecycle:"",alternate:""}]}))}><Plus size={15}/> Add line</button></>}/>
    <div className="panel"><div className="panel-heading"><div><h3>Component register</h3><p>Qualification fields are declarations and must be supported by supplier evidence.</p></div><span className="subtle-count">{project.bom.length} line items</span></div>
    <Table headers={["Reference","MPN","Manufacturer","Qty","Unit ₹","AEC qualification","Lifecycle","Alternate","Screening",""]}>{project.bom.map(b=>{const review=!b.mpn||!b.maker||!/^AEC-Q(100|101|102|103|104|200)$/i.test(b.aec)||!/^active$/i.test(b.lifecycle)||b.qty<=0||b.price<0;return <tr key={b.id}>{bomKeys.map(k=><td key={k}><Input type={k==="qty"||k==="price"?"number":"text"} value={b[k]} onChange={v=>patch(b.id,k,v)}/></td>)}<td><span className={`status-badge ${review?"review":"approved"}`}>{review?"Review":"Declared OK"}</span></td><td><button className="icon-button danger-icon" onClick={()=>update(p=>({...p,bom:p.bom.filter(x=>x.id!==b.id)}))}><X size={16}/></button></td></tr>})}</Table>{!project.bom.length&&<Empty text="No BOM components. Add a line or import a CSV file."/>}</div>
  </>;
}
function parseCSV(text:string) {const rows:string[][]=[];let row:string[]=[],value="",quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}else if(!quoted&&c===","){row.push(value);value="";}else if(!quoted&&c==="\n"){row.push(value.replace(/\r$/,""));rows.push(row);row=[];value="";}else value+=c;}if(quoted)throw new Error("CSV contains an unclosed quoted field.");if(value||row.length){row.push(value.replace(/\r$/,""));rows.push(row);}return rows;}
function csvEscape(s:string){return `"${s.replace(/"/g,'""')}"`;}

function Checks({title,group,items,project,update}:{title:string;group:"DFM"|"EMC";items:string[];project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const patch=(i:number,key:"status"|"note",value:string)=>update(p=>({...p,checks:{...p.checks,[`${group}${i}`]:{...(p.checks[`${group}${i}`]||{status:"Open",note:""}),[key]:value}}}));
  const count=items.reduce((a,_,i)=>{const s=project.checks[`${group}${i}`]?.status;return a+(s==="Pass"?1:0);},0);
  return <><PageHeading eyebrow="ENGINEERING REVIEW" title={title} description="Evidence-based review. Any N/A disposition should include a technical justification."/>
    <div className="metric-grid compact-metrics"><Metric label="Checkpoints" value={items.length} sub="Defined review items" icon={CheckSquare}/><Metric label="Passed" value={count} sub="Recorded pass status" icon={ClipboardCheck} tone="green"/><Metric label="Failed" value={items.filter((_,i)=>project.checks[`${group}${i}`]?.status==="Fail").length} sub="Requires action" icon={ShieldAlert} tone="red"/></div>
    <div className="panel"><Table headers={["ID","Design checkpoint","Status","Evidence / action / owner"]}>{items.map((item,i)=>{const k=`${group}${i}`,c=project.checks[k]||{status:"Open" as CheckStatus,note:""};return <tr key={k}><td className="mono">{k}</td><td className="checkpoint-cell">{item}</td><td><Select value={c.status} onChange={v=>patch(i,"status",v)} options={["Open","Pass","Fail","N/A"]}/></td><td className="evidence-cell"><Input value={c.note} onChange={v=>patch(i,"note",v)} placeholder="Evidence, action or owner"/></td></tr>})}</Table></div>
  </>;
}
const fmeaFields: (keyof FMEAItem)[]=["category","item","function","mode","effect","cause","prevention","detectionControl","standard","severity","occurrence","detection","AP","action","owner","taskID","target","revisedS","revisedO","revisedD","revisedAP","status","evidence"];
const fmeaLabels=["Category","Item","Function","Failure mode","Effect","Cause","Prevention control","Detection control","Standard / reference","S","O","D","AP","Recommended action","Owner","Task ID","Target date","Revised S","Revised O","Revised D","Revised AP","Status","Evidence"];
function risk(b:FMEAItem,keys:(keyof FMEAItem)[]){const values=keys.map(k=>Number(b[k]));return values.every(v=>Number.isInteger(v)&&v>=1&&v<=10)?values.reduce((a,v)=>a*v,1):"Pending";}
function FMEA({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const patch=(id:string,key:keyof FMEAItem,value:string)=>update(p=>({...p,fmea:p.fmea.map(f=>f.id===id?{...f,[key]:value}:f)}));
  return <><PageHeading eyebrow="DESIGN RISK MANAGEMENT" title="Design FMEA" description="Track failure modes, effects, causes, controls, actions and closure evidence." actions={<button className="button button-primary" onClick={()=>update(p=>({...p,fmea:[...p.fmea,{id:`F-${String(p.fmea.length+1).padStart(3,"0")}`,category:"Design",item:"",function:"",mode:"",effect:"",cause:"",prevention:"",detectionControl:"",standard:"",severity:"",occurrence:"",detection:"",AP:"Pending",action:"",owner:"",taskID:"",target:"",revisedS:"",revisedO:"",revisedD:"",revisedAP:"Pending",status:"Open",evidence:""}]}))}><Plus size={15}/> Add failure mode</button>}/>
    <div className="callout"><ShieldAlert size={17}/><span>Ratings require cross-functional team approval. AP is manually selected using the approved AIAG-VDA method. The RPN shown here is a supplementary S × O × D calculation, not an AP substitute.</span></div>
    <div className="panel"><div className="table-wrap"><table className="wide-table"><thead><tr>{["ID",...fmeaLabels,"Initial RPN","Revised RPN",""].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{project.fmea.map(b=><tr key={b.id}><td className="mono">{b.id}</td>{fmeaFields.map(k=><td key={k}>{k==="category"?<Select value={b[k]} onChange={v=>patch(b.id,k,v)} options={["Design","DFM","EMC"]}/>:k==="AP"||k==="revisedAP"?<Select value={b[k]} onChange={v=>patch(b.id,k,v)} options={["Pending","H","M","L"]}/>:k==="status"?<Select value={b[k]} onChange={v=>patch(b.id,k,v)} options={["Open","In progress","Review","Closed"]}/>:<Input type={k==="target"?"date":"text"} value={b[k]} onChange={v=>patch(b.id,k,v)}/>}</td>)}<td>{risk(b,["severity","occurrence","detection"])}</td><td>{risk(b,["revisedS","revisedO","revisedD"])}</td><td><button className="icon-button danger-icon" onClick={()=>update(p=>({...p,fmea:p.fmea.filter(f=>f.id!==b.id)}))}><X size={16}/></button></td></tr>)}</tbody></table></div></div>
  </>;
}
function Cost({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
  const c=project.cost,bomTotal=project.bom.reduce((a,b)=>a+(Number(b.qty)||0)*(Number(b.price)||0),0);
  const direct=bomTotal+c.pcb+c.assembly+c.test+c.pack+c.overhead;
  const valid=c.volume>0&&Number.isInteger(c.volume)&&c.yield>0&&c.yield<=100;
  const build=valid?Math.ceil(c.volume/(c.yield/100)):0,total=valid?build*direct+c.nre:0,unit=valid?total/c.volume:0;
  const patch=(key:keyof typeof c,value:string)=>update(p=>({...p,cost:{...p.cost,[key]:Number(value)}}));
  const fields:[keyof typeof c,string,string][]=[["pcb","Bare PCB","₹ / board"],["assembly","Assembly","₹ / board"],["test","Testing","₹ / board"],["pack","Packaging","₹ / board"],["overhead","Overhead","₹ / board"],["volume","Good units required","units"],["yield","Expected manufacturing yield","%"],["nre","Tooling / NRE","one-time ₹"]];
  return <><PageHeading eyebrow="MANUFACTURING ECONOMICS" title="Cost estimation" description="Estimate volume-based manufacturing cost using BOM pricing, yield and one-time NRE."/>
    <div className="panel"><div className="form-grid">{fields.map(([k,label,unitLabel])=><label className="field" key={k}><span>{label} <small>{unitLabel}</small></span><Input type="number" value={c[k]} onChange={v=>patch(k,v)}/></label>)}</div></div>
    <div className="metric-grid cost-metrics"><Metric label="BOM / PCB" value={money(bomTotal)} sub="Extended component cost" icon={Package}/><Metric label="Direct cost / PCB" value={money(direct)} sub="Before yield adjustment" icon={Archive} tone="purple"/><Metric label="Estimated build quantity" value={valid?build.toLocaleString("en-IN"):"Invalid"} sub="Good units adjusted for yield" icon={Boxes} tone="orange"/><Metric label="Cost / good PCB" value={valid?money(unit):"Pending"} sub="Includes allocated NRE" icon={BarChart3} tone="green"/></div>
    <div className="panel"><h3>Cost calculation</h3><p className="muted">Lot cost = build quantity × direct cost per board + NRE. Excludes taxes and freight unless included in overhead. Supplier price breaks are not modeled.</p><div className="cost-total"><span>Estimated total lot cost</span><strong>{valid?money(total):"Check volume and yield inputs"}</strong></div></div>
  </>;
}

function Gerber({project,update}:{project:Project;update:(fn:(p:Project)=>Project)=>void}) {
    type GerberInspectionResult = {
    id: string;
    name: string;
    units: string;
    format: string;
    apertures: number;
    end: boolean;
    note: string;
  };
  const inspect=async(files:FileList|null)=>{if(!files)return;const results: GerberInspectionResult[] = [];for(const file of Array.from(files)){if(file.size>20_000_000){results.push({id:uid(),name:file.name,units:"",format:"",apertures:0,end:false,note:"Skipped: file exceeds 20 MB"});continue;}const text=await file.text(),u=text.match(/%MO(MM|IN)\*%/),fs=text.match(/%FS([^%]+)%/),end=/M02\*/.test(text);results.push({id:uid(),name:file.name,units:u?.[1]||"Unknown",format:fs?.[1]||"Unknown",apertures:(text.match(/%ADD\d+/g)||[]).length,end,note:u&&fs&&end?"Metadata present; geometry unverified":"Unsupported or incomplete metadata"});}update(p=>({...p,gerber:[...p.gerber,...results]}));};
  const patchRelease=(section:"releaseTeams"|"releaseChecks",i:number,key:"owner"|"status"|"note"|"date",value:string)=>update(p=>({...p,[section]:{...p[section],[String(i)]:{...(p[section][String(i)]||{owner:"",status:"Open",note:"",date:""}),[key]:value}}}));
  return <><PageHeading eyebrow="PCB RELEASE CONTROL" title="Gerber inspection & release" description="Inspect limited RS-274X metadata and record cross-functional release verification." actions={<label className="button button-primary"><Upload size={15}/> Inspect Gerber files<input hidden type="file" multiple onChange={e=>inspect(e.target.files)}/></label>}/>
    <div className="callout warning"><FileCheck2 size={17}/><span>This tool reads RS-274X text metadata only. It does not perform geometric DRC, aperture rendering, clearance or drill verification. Use PCB CAD and fabricator CAM review for sign-off.</span></div>
    <div className="panel"><div className="panel-heading"><div><h3>File inspection results</h3><p>{project.gerber.length} files inspected or recorded</p></div><button className="button button-secondary button-small" onClick={()=>update(p=>({...p,gerber:[]}))}>Clear results</button></div>
      <Table headers={["File","Units","Format","Apertures","End marker","Review"]}>{project.gerber.map(g=><tr key={g.id}><td>{g.name}</td><td>{g.units}</td><td>{g.format}</td><td>{g.apertures}</td><td>{g.end?"Present":"Missing"}</td><td>{g.note}</td></tr>)}</Table>{!project.gerber.length&&<Empty text="No Gerber files inspected yet."/>}
    </div>
    <ReleaseTable title="Gerber release team" items={RELEASE_TEAMS} section="releaseTeams" data={project.releaseTeams} patch={patchRelease} team/>
    <ReleaseTable title="Gerber verification checklist" items={RELEASE_CHECKS} section="releaseChecks" data={project.releaseChecks} patch={patchRelease}/>
  </>;
}
function ReleaseTable({title,items,section,data,patch,team=false}:{title:string;items:string[];section:"releaseTeams"|"releaseChecks";data:Project["releaseTeams"];patch:(section:"releaseTeams"|"releaseChecks",i:number,key:"owner"|"status"|"note"|"date",value:string)=>void;team?:boolean}) {
  return <div className="panel release-panel"><div className="panel-heading"><div><h3>{title}</h3><p>Manual sign-off. N/A requires justification.</p></div></div><Table headers={[team?"Required team":"Verification checkpoint","Owner / reviewer","Status","Evidence / remarks","Date"]}>{items.map((item,i)=>{const r=data[String(i)]||{owner:"",status:"Open",note:"",date:""};return <tr key={i}><td className="checkpoint-cell">{item}</td><td><Input value={r.owner} onChange={v=>patch(section,i,"owner",v)}/></td><td><Select value={r.status} onChange={v=>patch(section,i,"status",v)} options={team?["Open","Approved","Rejected","N/A"]:["Open","Pass","Fail","N/A"]}/></td><td><Input value={r.note} onChange={v=>patch(section,i,"note",v)}/></td><td><Input type="date" value={r.date} onChange={v=>patch(section,i,"date",v)}/></td></tr>})}</Table></div>;
}
function Reports({project}:{project:Project}) {
  const progress=project.schedule.length?Math.round(project.schedule.reduce((a,t)=>a+t.progress,0)/project.schedule.length):0;
  const print=()=>window.print();
  return <><PageHeading eyebrow="ENGINEERING OUTPUT" title="Project reports" description="Review a consolidated project snapshot and print or save it as PDF." actions={<button className="button button-primary" onClick={print}><FileText size={15}/> Print / Save PDF</button>}/>
    <div className="report-sheet"><div className="report-head"><div><div className="eyebrow">ENGINEERING DESIGN INSPECTION CONTROL</div><h2>{project.name}</h2><p>Revision {project.revision} · {project.category}</p></div><span className="status-badge">{project.status}</span></div>
      <div className="report-kpis"><div><span>Schedule progress</span><strong>{progress}%</strong></div><div><span>Schedule activities</span><strong>{project.schedule.length}</strong></div><div><span>BOM lines</span><strong>{project.bom.length}</strong></div><div><span>FMEA actions open</span><strong>{project.fmea.filter(f=>f.status!=="Closed"||!f.evidence).length}</strong></div></div>
      <h3>Schedule summary</h3><Table headers={["Activity","Owner","Start","End","Progress"]}>{project.schedule.map(t=><tr key={t.id}><td>{t.name}</td><td>{t.owner}</td><td>{t.start}</td><td>{t.end}</td><td>{t.progress}%</td></tr>)}</Table>
      <h3>Engineering checks</h3><Table headers={["Checkpoint group","Pass","Fail","Open / N/A"]}>{(["DFM","EMC"] as const).map((g,i)=>{const n=(i===0?DFM_ITEMS:EMC_ITEMS).length,vals=Array.from({length:n},(_,j)=>project.checks[`${g}${j}`]?.status||"Open");return <tr key={g}><td>{g}</td><td>{vals.filter(v=>v==="Pass").length}</td><td>{vals.filter(v=>v==="Fail").length}</td><td>{vals.filter(v=>v==="Open"||v==="N/A").length}</td></tr>})}</Table>
      <h3>BOM summary</h3><Table headers={["Reference","MPN","Manufacturer","Qty","Unit price","Extended"]}>{project.bom.map(b=><tr key={b.id}><td>{b.ref}</td><td>{b.mpn}</td><td>{b.maker}</td><td>{b.qty}</td><td>{money(b.price)}</td><td>{money(b.qty*b.price)}</td></tr>)}</Table>
      <h3>FMEA summary</h3><Table headers={["ID","Category","Item","Failure mode","Action","Owner","Status"]}>{project.fmea.map(f=><tr key={f.id}><td>{f.id}</td><td>{f.category}</td><td>{f.item}</td><td>{f.mode}</td><td>{f.action}</td><td>{f.owner}</td><td>{f.status}</td></tr>)}</Table>
      <p className="report-foot">Generated locally by EDIC. Checklist completion does not itself constitute engineering approval or product release authorization.</p>
    </div>
  </>;
}
function DataPage({onExport,onImport,projectCount,onReset}:{onExport:()=>void;onImport:(f?:File)=>void;projectCount:number;onReset:()=>void}) {
  return <><PageHeading eyebrow="WORKSPACE SETTINGS" title="Data & backup" description="Manage the data stored in this browser and move project data between devices."/>
    <div className="data-grid"><section className="panel"><div className="settings-icon"><HardDrive/></div><h3>Local workspace</h3><p>Your project data is stored in IndexedDB in this browser profile. It is not automatically synchronized with other engineers or devices.</p><div className="setting-stat"><strong>{projectCount}</strong><span>Projects in this browser</span></div></section>
      <section className="panel"><div className="settings-icon"><ArrowDownToLine/></div><h3>Export workspace</h3><p>Download a JSON backup containing all projects and their engineering records. Store it somewhere safe and repeat backups regularly.</p><button className="button button-primary" onClick={onExport}><ArrowDownToLine size={16}/> Export JSON backup</button></section>
      <section className="panel"><div className="settings-icon"><Upload/></div><h3>Import / restore</h3><p>Restore an EDIC backup or import a legacy V3 JSON export. Import replaces the current local workspace after confirmation.</p><label className="button button-secondary"><Upload size={16}/> Choose JSON file<input hidden type="file" accept=".json,application/json" onChange={e=>onImport(e.target.files?.[0])}/></label></section>
      <section className="panel danger-panel"><div className="settings-icon"><Archive/></div><h3>Reset local workspace</h3><p>Remove the current browser workspace and start a new project. Export a backup first if you need to preserve existing records.</p><button className="button button-danger" onClick={onReset}>Reset local data</button></section>
    </div>
    <div className="callout warning"><Activity size={17}/><span>Local-first limitation: another engineer opening the same GitHub Pages URL sees their own browser database. To collaborate on shared live data, EDIC will need a backend and synchronization layer in a later release.</span></div>
  </>;
}
