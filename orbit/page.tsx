'use client'
import {useState,useEffect,useRef,useMemo} from 'react'
import {Compass,Layers,CalendarDays,Settings2,ContactRound,Plus,Search,BriefcaseBusiness,FlaskConical,GraduationCap,Bookmark,MapPin,Clock3,Sparkles,SlidersHorizontal,X,Globe2,ChevronDown,Check,Orbit,LayoutGrid,Trash2,Download} from 'lucide-react'
import {catalog,types,stages,Item} from './data'
import type {Session,Tracker} from './session'
import QualificationForm from './Qualifications'
import {blank,match,type Qualifications} from './matching'
import Sky from './Sky'
import {importApplications} from './storage'
import {searchBoards} from './search'
const icons=[BriefcaseBusiness,FlaskConical,GraduationCap],nav=['Discover','My tracker','Deadlines'],defaults='Mechanical engineering, Robotics, Design, Atlanta, Summer 2027'
const date=(s:string)=>new Date(s+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
function Logo({org}:{org:string}){
 if(org==='NASA')return <svg width="52" height="52" viewBox="0 0 54 54"><circle cx="27" cy="27" r="24" fill="#10459f"/>{Array.from({length:36},(_,i)=><circle key={i} cx={27+Math.sin(i*23)*(i%21)} cy={27+Math.cos(i*23)*(i%21)} r=".55" fill="white"/>)}<ellipse cx="27" cy="27" rx="8" ry="22" transform="rotate(-42 27 27)" fill="none" stroke="white" strokeWidth=".7"/><path d="M0 39Q39 19 53 8Q35 29 2 46Q25 32 37 22Z" fill="#ff3d2c"/><text x="5" y="32" fill="white" fontFamily="Georgia" fontWeight="bold" fontSize="15">NASA</text></svg>
 if(org==='Georgia Tech')return <svg width="56" height="52" viewBox="0 0 62 52"><g fontFamily="Georgia" fontWeight="bold" fontSize="45" fill="#b6a064" stroke="#102841" strokeWidth="1.7"><text x="2" y="35">G</text><text x="26" y="46">T</text></g></svg>
 if(org==='ASME')return <svg width="59" height="52" viewBox="0 0 60 52"><path fill="#0065ad" d="M10 14L40 3 50 38 21 49Z"/><path fill="#0782ca" d="M0 15H60V37H0Z"/><text x="3" y="32" fill="white" fontSize="18" fontWeight="900">ASME</text></svg>
 return <strong className={'logo l'+org.charCodeAt(0)%5}>{({'SharkNinja':'Shark','SME Education Foundation':'SME','U.S. Department of Energy':'DOE','DLR Group':'DLR'} as any)[org]||org.slice(0,3).toUpperCase()}</strong>
}
function Select({value,on,options,label}:any){return <span className="select" onClick={e=>e.stopPropagation()}><select aria-label={label} value={value} onChange={e=>on(e.target.value)}>{options.map((o:string)=><option key={o}>{o}</option>)}</select><ChevronDown size={16}/></span>}
export default function Page({session,onAccount}:{session:Session|null,onAccount:()=>void}){
 const revision=useRef(0)
 const [profile,setProfile]=useState<Qualifications>(blank)
 const [onlyMatches,setOnlyMatches]=useState(false)
 const hasProfile=Object.values(profile).some(Boolean)
 const request=useRef(0)
 function editProfile(){
   if(!session){onAccount();return}
   if(ready&&!busy){E('');M('qualifications')}
 }
 async function saveProfile(qualifications:Qualifications){
   if(!ready||busy)return
   B(true);E('')
   try{
     await persist({items,preferences:pref,revision:revision.current,qualifications})
     M('');change(0)
     if(Object.values(qualifications).some(Boolean))void search(true)
     else {request.current++;A('');J([])}
   }catch(error){failure(error)}finally{B(false)}
 }
 function applyTracker(tracker:Tracker){
   revision.current=tracker.revision
   setProfile(tracker.qualifications??blank)
   I(tracker.items)
   P(tracker.preferences||defaults)
 }
 async function persist(tracker:Tracker){
   if(!session)return
   tracker.qualifications??=profile
   tracker.items=tracker.items.map(({criteria,...saved})=>saved)
   const updated=await session.write(tracker)
   applyTracker({...tracker,revision:updated})
 }
 function failure(error:unknown){
   E(error instanceof Error?error.message:'Could not save changes.')
 }

 const [view,V]=useState(0),[type,T]=useState('All'),[q,Q]=useState(''),[sort,S]=useState('Best match'),[filter,F]=useState(false),[location,L]=useState(''),[term,H]=useState(''),[status,U]=useState('All stages')
 const [items,I]=useState<Item[]>([]),[jobs,J]=useState<Item[]>([]),[live,A]=useState(''),[pref,P]=useState(defaults),[ready,R]=useState(false),[err,E]=useState(''),[busy,B]=useState(false)
 const [modal,M]=useState(''),[cur,C]=useState<Item>(catalog[0]),dialog=useRef<HTMLDialogElement>(null)
 const [notice,setNotice]=useState('')
 const importInput=useRef<HTMLInputElement>(null)
 useEffect(()=>{
   if(!session)return
   let active=true
   session.read().then(data=>{if(active){applyTracker(data);R(true);if(data.qualifications&&Object.values(data.qualifications).some(Boolean))void search(true)}}).catch(failure)
   return ()=>{active=false}
 },[session])
 async function importFile(file?:File){
   if(!file || !ready || busy)return
   B(true); E('')
   try{
     const added=importApplications(await file.text(),items)
     await persist({items:[...added,...items],preferences:pref,revision:revision.current})
     setNotice('Imported '+added.length+' applications. Existing entries were kept.')
   }catch(error){failure(error)}finally{B(false)}
   if(importInput.current)importInput.current.value=''
 }
 useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal])
 async function save(item:any,remove=false){
 if(!session){M('');onAccount();return}
 if(!ready||busy)return
 B(true);E('')
 try{
   const next={items,preferences:pref,revision:revision.current}
   if(item.id==='prefs')next.preferences=item.value
   else next.items=[...(remove?[]:[item]),...items.filter(x=>x.id!==item.id)]
   await persist(next)
   M('')
 }catch(error){failure(error)}finally{B(false)}
 }
 async function search(detailed=hasProfile){
 const current=++request.current
 A('Checking employer boards…')
 try{let {count,jobs}:any=await searchBoards(detailed)
 if(current!==request.current)return
 J(jobs);A(count?'Checked '+count+' employer boards. Results include the program catalog.':'Employer boards unavailable. Showing the program catalog.')}
 catch{if(current===request.current)A('Employer boards unavailable. Showing the program catalog.')}
 }
 function reset(){setOnlyMatches(false);Q('');T('All');L('');H('');U('All stages');S('Best match');F(false)}
 function change(i:number){if(i && !session){onAccount();return}V(i);reset()}
 function open(x:Item,m='details'){if(!session&&m!=='details'){M('');onAccount();return}C(x);M(m)}
 function add(){open({id:crypto.randomUUID(),type:type==='All'?types[0]:type,title:'',org:'',url:'',info:'',loc:'',term:'',status:'Applied',applied:new Date().toLocaleDateString('sv-SE')},'edit')}
 const lower=(s:string)=>s.toLowerCase(),words=(s:string)=>lower(s).split(/[,\s]+/).filter(Boolean)
 const desc=(x:Item)=>lower([x.org,x.title,x.loc,x.term,x.type,x.info,x.notes,x.criteria].join(' '))
 const matches=(x:Item)=>pref.split(',').map(s=>s.trim()).filter(s=>s&&words(s).every(w=>desc(x).includes(w)))
 const all=useMemo(()=>{
   const indexed=new Map(jobs.map(job=>[job.url.split('?')[0],job]))
   const picks=catalog.map(item=>{
     const liveJob=indexed.get(item.url)
     indexed.delete(item.url)
     return liveJob?{...item,criteria:liveJob.criteria}:item
   })
   return [...picks,...indexed.values()]
 },[jobs])
 const assessments=useMemo(()=>new Map(hasProfile?all.map(x=>[x.id,match(x,profile)]):[]),[all,profile,hasProfile])
 const scores=useMemo(()=>new Map(all.map(x=>[x.id,(assessments.get(x.id)?.points??0)*5+matches(x).length+(x.id.startsWith('pick')?1:0)])),[all,assessments,pref])
 const score=(x:Item)=>scores.get(x.id)??0
 const lookup=(x:Item)=>items.find(y=>y.id===x.id)
 const list=(view?items:all).filter(x=>(!onlyMatches||view||(assessments.get(x.id)?.points??0)>0)&&(view!==2||x.due)&&(type==='All'||x.type===type)&&words(q).every(w=>desc(x).includes(w))&&lower(x.loc).includes(lower(location))&&lower(x.term).includes(lower(term))&&(status==='All stages'||status===x.status))
 const byDate=(a:Item,b:Item)=>(a.due||'9999').localeCompare(b.due||'9999')
 if(view===2||sort==='Deadline')list.sort(byDate)
 else if(sort==='Organization')list.sort((a,b)=>a.org.localeCompare(b.org))
 else if(!view&&(hasProfile||pref!==defaults))list.sort((a,b)=>score(b)-score(a))
 else if(!view&&jobs.length)list.sort((a,b)=>Math.min(2,score(b))-Math.min(2,score(a)))
 const web='https://www.google.com/search?q='+encodeURIComponent([q||pref.split(',')[0],location,term||'2027',type==='All'?'(internship OR scholarship OR undergraduate research)':type,'undergraduate application'].join(' '))
 const tracked=lookup(cur)
 const assessment=assessments.get(cur.id)
 function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['title','org','type','status','applied','due','url','loc','term','notes'].join(',')+'\n'+items.map(x=>['title','org','type','status','applied','due','url','loc','term','notes'].map(k=>'"'+String((x as any)[k]||'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n')],{type:'text/csv'}));a.download='orbit.csv';a.click();URL.revokeObjectURL(a.href)}
 return <>
 <header><div className="wrap bar"><button className="brand" onClick={()=>change(0)}><Orbit/>Orbit</button>
 <nav>{nav.map((n,i)=>{let Icon=[Compass,Layers,CalendarDays][i];return <button key={n} className={view===i?'active':''} onClick={()=>change(i)}><Icon/>{n}</button>})}<button className="qnav" disabled={!!session&&(!ready||busy)} onClick={editProfile}><ContactRound/>Qualifications</button></nav>
 <div className="actions"><button title="Match preferences" aria-label="Match preferences" onClick={()=>session?M('prefs'):onAccount()}><Settings2/></button><button className="primary add-record" onClick={add}><Plus/>Add application</button>
 <button className="account-btn" disabled={busy} onClick={onAccount}>{session?'Sign out':'Sign in'}</button></div></div></header>
 <main className="wrap">
 <section className="hero"><Sky/><div className="intro"><h1>{['Discover opportunities','My tracker','Deadlines'][view]}</h1>
 <p>{['Find internships, research, and scholarships that fit your goals.',items.length+(items.length===1?' opportunity':' opportunities')+' tracked · '+items.filter(x=>x.status==='Applied').length+' awaiting a response','Your tracked opportunities with application deadlines.'][view]}</p>
 <form className="search" onSubmit={e=>{e.preventDefault();if(!view)search();else document.querySelector('.heading')?.scrollIntoView({behavior:'smooth'})}}><Search/><input aria-label="Search" placeholder="Search by role, organization, or keyword" value={q} onChange={e=>Q(e.target.value)}/>{q&&<button type="button" aria-label="Clear search" onClick={()=>Q('')}><X/></button>}<button className="primary" disabled={live.includes('…')&&!view}>Search</button></form></div></section>
 {err&&<p role="alert">{err}</p>}{view===1&&<p className="local-note"><b>{session?.name}</b> · {session?.mode==='cloud'?'Saved to your cloud account.':session?.mode==='legacy'?'Previous browser data. Export CSV, sign out and import the file in your new account.':'Encrypted in this browser. Back up with Export CSV.'}</p>}{notice&&view===1&&<p role="status">{notice}</p>}
 <div className="toolbar"><div className="tabs">{['All',...types].map((t,i)=>{let Icon=[LayoutGrid,...icons][i];return <button key={t} className={type===t?'selected':''} onClick={()=>T(t)}><Icon/>{t}{i===1||i===3?'s':''}</button>})}</div>
 <div className="actions"><button className={'border '+(filter||location||term||status!=='All stages'?'selected':'')} onClick={()=>F(!filter)}><SlidersHorizontal/>Filters</button>{view!==2&&<Select label="Sort by" options={[view?'Recently updated':'Best match','Deadline','Organization']} value={view&&sort==='Best match'?'Recently updated':sort} on={S}/>}</div></div>
 {filter&&<div className="filters"><input placeholder="Location" aria-label="Location" value={location} onChange={e=>L(e.target.value)}/><input placeholder="Term" aria-label="Term" value={term} onChange={e=>H(e.target.value)}/>{!!view&&<Select label="Stage" options={['All stages',...stages]} value={status} on={U}/>}<button onClick={reset}>Reset all</button></div>}
 <div className="row heading"><h2>{!view&&<Sparkles/>}{view===2?'By deadline':view?'Applications':q||location||term?'Search results':'Recommended for you'} <small>{list.length}</small></h2>{!view?<a target="_blank" rel="noreferrer" href={web}><Globe2/>Search the web</a>:<div className="actions"><input hidden type="file" accept=".csv,text/csv" ref={importInput} onChange={e=>importFile(e.target.files?.[0])}/><button disabled={!ready||busy} onClick={()=>importInput.current?.click()}>Import CSV</button><button onClick={backup} disabled={!items.length}><Download/>Export CSV</button></div>}</div>
 {!view&&hasProfile&&<div className="qsummary"><button onClick={editProfile}><ContactRound/>Edit qualifications</button>
 <label><input type="checkbox" checked={onlyMatches} onChange={event=>setOnlyMatches(event.target.checked)}/> Show matches only</label></div>}
 {!view&&live&&<p role="status">{live}</p>}
 <div className="grid">{list.map(x=>{let fit=assessments.get(x.id),saved=lookup(x),i=types.indexOf(x.type),Icon=icons[i];return <article key={x.id} onClick={()=>open(saved||x)}>
 <div className="row"><Logo org={x.org}/><span className={'tag t'+i}><Icon/>{x.type}</span><button aria-label={saved?'Manage '+x.title:'Save '+x.title} className={'mark '+(saved?'purple':'')} disabled={!!session&&(!ready||busy)} onClick={e=>{e.stopPropagation();saved?saved.status==='Saved'&&!saved.notes&&!saved.applied&&saved.id.startsWith('pick')&&!view?open(saved,'delete'):open(saved,'edit'):save({...x,status:'Saved'})}}><Bookmark fill={saved?'currentColor':'none'}/></button></div>
 <h3><button onClick={e=>{e.stopPropagation();open(saved||x)}}>{x.title}</button></h3><div className="org">{x.org}</div>
 <div className="meta"><span><MapPin/>{x.loc||'Unspecified'}</span>{x.term&&<span><CalendarDays/>{x.term}</span>}</div>
 {!view&&fit&&(fit.reasons.length>0||fit.flags.length>0)&&<p className={fit.flags.length?'warning fit':'fit'}>{fit.flags.length?fit.flags[0]:'Matches '+fit.reasons.slice(0,3).join(' · ')}</p>}
 <footer>{view?<Select label="Application stage" value={x.status} options={stages} on={(s:string)=>save({...x,status:s,applied:s==='Applied'&&!x.applied?new Date().toLocaleDateString('sv-SE'):x.applied})}/>:<span><Clock3/>{x.due?'Due '+date(x.due):'Check deadline'}</span>}<button>{view&&x.due?date(x.due):'View details'}</button></footer>
 </article>})}</div>
 {!list.length&&<section className="empty"><h2>{view&&!items.length?'Start tracking opportunities':view===2?'No matching deadlines':'No matches found'}</h2><p>{view===2?'Add a deadline to an application to see it here.':view&&!items.length?'Bookmark a recommendation or add your own application.':'Try fewer keywords or clear your filters.'}</p><button className="primary" onClick={()=>view&&!items.length?change(0):reset()}>{view&&!items.length?'Discover opportunities':'Clear filters'}</button></section>}
 {!view&&<p className="note">Search checks employer job boards alongside the curated catalog. Research and scholarship programs are curated. Confirm availability and eligibility on each official page.</p>}
 </main>
 <dialog ref={dialog} onCancel={()=>M('')} onClick={e=>{if(e.target===dialog.current)M('')}}><div className="panel"><button className="close" aria-label="Close" onClick={()=>M('')}><X/></button>
 {modal==='qualifications'?<QualificationForm initial={profile} mode={session?.mode||''} saving={busy} submit={saveProfile}/>:modal==='prefs'?<form onSubmit={e=>{e.preventDefault();save({id:'prefs',value:new FormData(e.currentTarget).get('value')})}}><h2>Match preferences</h2><p>Rank opportunities by matching interests, locations and terms. Separate each preference with a comma.</p><textarea name="value" aria-label="Preferences" defaultValue={pref}/><button className="primary" disabled={busy||!ready}>Save preferences</button></form>
 :modal==='details'?<><Logo org={cur.org}/><h2>{cur.title}</h2><p>{[cur.org,cur.loc,cur.term].filter(Boolean).join(' · ')}</p><p>{cur.info}</p>{assessment&&<div className="assessment">
 {assessment.reasons.length>0&&<p>Matches {assessment.reasons.join(', ')}</p>}
 {assessment.flags.map(flag=><p key={flag} className="warning">{flag}</p>)}
 <p>Matches reflect the available listing text. Check all requirements on the official page.</p></div>}<p><b>Deadline</b> {cur.due?date(cur.due):'Check the official listing'}</p>{cur.status&&<p><b>{cur.status}</b> {cur.applied&&' · Applied '+date(cur.applied)}</p>}{cur.notes&&<p className="notes">{cur.notes}</p>}{matches(cur).length>0&&<p>Matches your preferences for {matches(cur).join(', ')}.</p>}
 <div className="actions">{/^https?:\/\//i.test(cur.url)&&<a className="border" href={cur.url} target="_blank" rel="noreferrer">Official listing</a>}<button className="primary" onClick={()=>M('edit')}>{tracked?'Edit application':'Add to tracker'}</button></div></>
 :modal==='delete'?<><h2>Remove application?</h2><p>{cur.title} and your notes will be removed from the tracker.</p><button className="primary" onClick={()=>save(cur,true)}>Remove</button></>
 :modal==='edit'?<form key={cur.id} onSubmit={e=>{e.preventDefault();save({...cur,...Object.fromEntries(new FormData(e.currentTarget))})}}><h2>{tracked?'Edit':'Add'} application</h2><div className="fields">
 {Object.entries({title:'Opportunity',org:'Organization',type:'Category',status:'Stage',loc:'Location',term:'Term',applied:'Applied on',due:'Deadline',url:'Listing URL',notes:'Notes and next steps'}).map(([k,l])=><label key={k}>{l}{k==='type'||k==='status'?<select name={k} defaultValue={cur[k]||'Saved'}>{(k==='type'?types:stages).map(v=><option key={v}>{v}</option>)}</select>:k==='notes'?<textarea name={k} defaultValue={cur.notes}/>:<input required={k==='title'||k==='org'} type={k==='due'||k==='applied'?'date':k==='url'?'url':'text'} name={k} defaultValue={(cur as any)[k]||''}/>}</label>)}</div><div className="row">{tracked&&<button type="button" onClick={()=>M('delete')}><Trash2/>Remove</button>}<button className="primary" disabled={busy||!ready}><Check/>Save application</button></div></form>:null}
 {err&&<p role="alert">{err}</p>}</div></dialog></>
}
