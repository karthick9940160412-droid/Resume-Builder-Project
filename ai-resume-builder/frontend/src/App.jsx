import { useEffect, useState } from "react";
import { Sparkles, Download, Plus, Trash2, FileText } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const initial = {
  name:"", title:"", email:"", phone:"", location:"", linkedin:"", website:"",
  summary:"", skills:"",
  experience:[{role:"",company:"",dates:"",description:""}],
  education:[{school:"",degree:"",dates:"",details:""}],
  projects:[{name:"",link:"",description:""}]
};

function Input({label,value,onChange,placeholder=""}) {
  return <label className="field"><span>{label}</span><input value={value || ""} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>;
}
function Textarea({label,value,onChange,placeholder="",rows=3}) {
  return <label className="field"><span>{label}</span><textarea rows={rows} value={value || ""} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>;
}
export default function App() {
  const [d,setD] = useState(()=>{try{return {...initial,...JSON.parse(localStorage.getItem("resume-draft")||"{}")}}catch{return initial}});
  const [tab,setTab] = useState("Personal");
  const [busy,setBusy] = useState("");
  const [message,setMessage] = useState("");
  useEffect(()=>localStorage.setItem("resume-draft",JSON.stringify(d)),[d]);
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const setItem=(k,i,f,v)=>setD(p=>({...p,[k]:p[k].map((x,n)=>n===i?{...x,[f]:v}:x)}));
  const add=(k)=>setD(p=>({...p,[k]:[...p[k],k==="experience"?{role:"",company:"",dates:"",description:""}:k==="education"?{school:"",degree:"",dates:"",details:""}:{name:"",link:"",description:""}]}));
  const remove=(k,i)=>setD(p=>({...p,[k]:p[k].filter((_,n)=>n!==i)}));

  async function ai(path,payload,tag) {
    setBusy(tag); setMessage("");
    try {
      const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const j=await r.json(); if(!r.ok) throw new Error(j.error||"AI request failed");
      return j.text;
    } catch(e) { setMessage(e.message+" Make sure the backend is running."); return ""; }
    finally { setBusy(""); }
  }
  async function summary() {
    const text=await ai("/api/generate-summary",{...d,experience:d.experience.map(x=>`${x.role} at ${x.company}: ${x.description}`).join("\n"),education:d.education.map(x=>`${x.degree} ${x.school}`).join("\n")},"summary");
    if(text)set("summary",text);
  }
  async function improve(i) {
    const text=await ai("/api/improve-experience",d.experience[i],`exp${i}`);
    if(text)setItem("experience",i,"description",text);
  }
  const skills=d.skills.split(",").map(x=>x.trim()).filter(Boolean);
  const tabs=["Personal","Experience","Education","Projects"];
  return <div className="shell">
    <header><a className="logo"><span className="logoicon"><FileText size={19}/></span> CareerCraft <b>AI</b></a><div className="headright"><small>● Draft saved automatically</small><button className="secondary" onClick={()=>{if(confirm("Clear this resume draft?"))setD(initial)}}>Reset</button><button className="primary" onClick={()=>window.print()}><Download size={15}/> Print / Save PDF</button></div></header>
    <main>
      <section className="editor">
        <div className="eyebrow"><Sparkles size={14}/> AI-POWERED RESUME STUDIO</div>
        <h1>Build a resume that<br/><span>opens doors.</span></h1>
        <p className="lead">Add your details, polish your writing with AI, and preview your resume as you go.</p>
        <nav>{tabs.map(t=><button className={tab===t?"selected":""} onClick={()=>setTab(t)} key={t}>{t}</button>)}</nav>
        {message&&<div className="alert">{message}</div>}
        {tab==="Personal"&&<div className="panel">
          <h2>Personal details</h2><p className="hint">The best way for employers to contact you.</p>
          <div className="grid">
            <Input label="Full name" value={d.name} onChange={v=>set("name",v)} placeholder="Alex Morgan"/>
            <Input label="Professional title" value={d.title} onChange={v=>set("title",v)} placeholder="Frontend Developer"/>
            <Input label="Email" value={d.email} onChange={v=>set("email",v)} placeholder="alex@email.com"/>
            <Input label="Phone" value={d.phone} onChange={v=>set("phone",v)} placeholder="+1 555 123 4567"/>
            <Input label="Location" value={d.location} onChange={v=>set("location",v)} placeholder="City, Country"/>
            <Input label="LinkedIn" value={d.linkedin} onChange={v=>set("linkedin",v)} placeholder="linkedin.com/in/you"/>
            <Input label="Portfolio / Website" value={d.website} onChange={v=>set("website",v)} placeholder="yourwebsite.com"/>
          </div>
          <div className="sectionhead"><div><h2>Professional summary</h2><p className="hint">A short introduction tailored to your target role.</p></div><button className="ai" disabled={!!busy} onClick={summary}><Sparkles size={15}/>{busy==="summary"?"Generating...":"Generate with AI"}</button></div>
          <Textarea label="Summary" value={d.summary} onChange={v=>set("summary",v)} placeholder="Your strengths, experience, and career goals..." rows={5}/>
          <Textarea label="Skills (comma separated)" value={d.skills} onChange={v=>set("skills",v)} placeholder="React, JavaScript, communication..." />
        </div>}
        {tab==="Experience"&&<div className="panel">
          <div className="sectionhead"><div><h2>Work experience</h2><p className="hint">Describe responsibilities and real results.</p></div><button className="secondary" onClick={()=>add("experience")}><Plus size={15}/> Add role</button></div>
          {d.experience.map((x,i)=><div className="repeat" key={i}><div className="repeathead"><b>Position {i+1}</b>{d.experience.length>1&&<button className="remove" onClick={()=>remove("experience",i)}><Trash2 size={15}/></button>}</div><div className="grid"><Input label="Job title" value={x.role} onChange={v=>setItem("experience",i,"role",v)} placeholder="Software Engineer"/><Input label="Company" value={x.company} onChange={v=>setItem("experience",i,"company",v)} placeholder="Company name"/><Input label="Dates" value={x.dates} onChange={v=>setItem("experience",i,"dates",v)} placeholder="2022 – Present"/></div><Textarea label="What did you do?" value={x.description} onChange={v=>setItem("experience",i,"description",v)} placeholder="Describe your work and accomplishments..." rows={4}/><button className="ai" disabled={!!busy||!x.description.trim()} onClick={()=>improve(i)}><Sparkles size={15}/>{busy===`exp${i}`?"Improving...":"Improve with AI"}</button></div>)}
        </div>}
        {tab==="Education"&&<div className="panel">
          <div className="sectionhead"><div><h2>Education</h2><p className="hint">Degrees, certificates, or relevant study.</p></div><button className="secondary" onClick={()=>add("education")}><Plus size={15}/> Add education</button></div>
          {d.education.map((x,i)=><div className="repeat" key={i}><div className="repeathead"><b>Education {i+1}</b>{d.education.length>1&&<button className="remove" onClick={()=>remove("education",i)}><Trash2 size={15}/></button>}</div><div className="grid"><Input label="School / Institution" value={x.school} onChange={v=>setItem("education",i,"school",v)} placeholder="University name"/><Input label="Degree / Program" value={x.degree} onChange={v=>setItem("education",i,"degree",v)} placeholder="B.Sc. Computer Science"/><Input label="Dates" value={x.dates} onChange={v=>setItem("education",i,"dates",v)} placeholder="2020 – 2024"/></div><Textarea label="Details (optional)" value={x.details} onChange={v=>setItem("education",i,"details",v)} placeholder="Honors, coursework, achievements..."/></div>)}
        </div>}
        {tab==="Projects"&&<div className="panel">
          <div className="sectionhead"><div><h2>Projects</h2><p className="hint">Show work that demonstrates your skills.</p></div><button className="secondary" onClick={()=>add("projects")}><Plus size={15}/> Add project</button></div>
          {d.projects.map((x,i)=><div className="repeat" key={i}><div className="repeathead"><b>Project {i+1}</b>{d.projects.length>1&&<button className="remove" onClick={()=>remove("projects",i)}><Trash2 size={15}/></button>}</div><div className="grid"><Input label="Project name" value={x.name} onChange={v=>setItem("projects",i,"name",v)} placeholder="Portfolio website"/><Input label="Project link" value={x.link} onChange={v=>setItem("projects",i,"link",v)} placeholder="github.com/you/project"/></div><Textarea label="Description" value={x.description} onChange={v=>setItem("projects",i,"description",v)} placeholder="What did you build? Which tools did you use?"/></div>)}
        </div>}
        <div className="bottomrow"><span>Keep every detail accurate. AI should polish your story, not invent it.</span><button className="primary" onClick={()=>setTab(tabs[(tabs.indexOf(tab)+1)%tabs.length])}>Next section →</button></div>
      </section>
      <aside className="preview">
        <div className="previewtitle"><b><i/> LIVE PREVIEW</b><small>ATS-friendly layout</small></div>
        <article className="paper">
          <div className="resumehead"><h2>{d.name||"Your Name"}</h2><h3>{d.title||"Professional Title"}</h3><p>{[d.email,d.phone,d.location,d.linkedin,d.website].filter(Boolean).join("  •  ")||"Email • Phone • Location • LinkedIn"}</p></div>
          {d.summary&&<section><h4>Professional Summary</h4><p>{d.summary}</p></section>}
          {skills.length>0&&<section><h4>Skills</h4><p>{skills.join(" • ")}</p></section>}
          {d.experience.some(x=>x.role||x.description)&&<section><h4>Experience</h4>{d.experience.filter(x=>x.role||x.description).map((x,i)=><div className="resumeitem" key={i}><div className="resumeline"><b>{x.role}</b><span>{x.dates}</span></div><p><i>{x.company}</i></p><p className="preline">{x.description}</p></div>)}</section>}
          {d.education.some(x=>x.school||x.degree)&&<section><h4>Education</h4>{d.education.filter(x=>x.school||x.degree).map((x,i)=><div className="resumeitem" key={i}><div className="resumeline"><b>{x.degree}</b><span>{x.dates}</span></div><p>{x.school}</p><p>{x.details}</p></div>)}</section>}
          {d.projects.some(x=>x.name||x.description)&&<section><h4>Projects</h4>{d.projects.filter(x=>x.name||x.description).map((x,i)=><div className="resumeitem" key={i}><div className="resumeline"><b>{x.name}</b><span>{x.link}</span></div><p>{x.description}</p></div>)}</section>}
          {!d.summary&&!skills.length&&!d.experience.some(x=>x.role||x.description)&&!d.education.some(x=>x.school||x.degree)&&<div className="empty"><FileText size={32}/><b>Your resume starts here</b><span>Add details to see your preview.</span></div>}
        </article><p className="previewhint">Draft is saved in this browser. Only AI requests are sent to your backend.</p>
      </aside>
    </main>
    <footer>CareerCraft AI <span>•</span> Create your next opportunity.</footer>
  </div>;
}
