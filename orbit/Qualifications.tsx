import {useState} from 'react'
import {FileUp, Search} from 'lucide-react'
import {extract,blank,standings,tokens,type Qualifications} from './matching'
import {resumeText} from './resume'

type Props={
  initial: Qualifications
  saving: boolean
  submit:(data:Qualifications)=>void
  mode:string
}
export default function QualificationForm({initial,saving,submit,mode}:Props){
  const [draft,setDraft]=useState(initial)
  const [reading,setReading]=useState(false)
  const [feedback,setFeedback]=useState('')
  const [error,setError]=useState('')
  function field(key:keyof Qualifications){
    return {value:draft[key],onChange:(event:{target:{value:string}})=>{
      const value=event.target.value
      setDraft(previous=>({...previous,[key]:value}))
    }}
  }
  async function upload(file?:File){
    if(!file)return
    setReading(true);setFeedback('');setError('')
    try{
      const detected=extract(await resumeText(file))
      const next={...draft}
      for(const key of Object.keys(detected) as (keyof Qualifications)[]){
        if(detected[key]&&!draft[key])next[key]=detected[key]
      }
      next.skills=tokens([draft.skills,detected.skills].join(',')).join(', ')
      setDraft(next)
      setFeedback(Object.values(detected).some(Boolean)?'Review the suggested fields. Existing entries were kept.':'No recognized qualifications found. Enter them below.')
    }catch(e){
      setError(e instanceof Error && /^(Choose|Could not read this Word|No readable)/.test(e.message)?e.message:'Could not read this file. Try an unlocked, text-based PDF, DOCX or TXT.')
    }finally{setReading(false)}
  }
  const hasData=Object.values(draft).some(value=>value.trim())
  return <form className="qualify" onSubmit={e=>{
    e.preventDefault()
    const clean={...draft}
    for(const key of Object.keys(clean) as (keyof Qualifications)[])clean[key]=draft[key].trim()
    submit(clean)
  }}>
    <h2>Qualifications</h2>
    <p>Upload a résumé or enter your details to rank opportunities.</p>
    <fieldset disabled={reading||saving}>
      <label className="resume-file">
        <FileUp/><b>{reading?'Reading résumé…':'Upload résumé'}</b>
        <span>PDF, DOCX or TXT · 5 MB</span>
        <input type="file" aria-label="Upload résumé" accept=".pdf,.docx,.txt" onChange={event=>{
          void upload(event.target.files?.[0]);event.target.value=''
        }}/>
      </label>
      <p className="privacy">Your file stays on this device. {mode==='cloud'?'Only the fields you save sync to your account.':mode==='browser'?'Saved fields are encrypted in this browser.':'Saved fields stay in this browser’s previous tracker.'}</p>
      {feedback&&<p role="status">{feedback}</p>}
      {error&&<p role="alert">{error}</p>}
      <div className="fields">
        <label>School<input {...field('school')} placeholder="Georgia Tech" maxLength={160}/></label>
        <label>Major<input {...field('major')} placeholder="Mechanical Engineering" maxLength={120}/></label>
        <label>Class standing<select {...field('standing')}><option value="">Select year</option>{standings.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Graduation year<input {...field('graduation')} type="number" min="1900" max="2100" placeholder="2030"/></label>
        <label className="gpa">GPA on a 4.0 scale<input {...field('gpa')} type="number" min="0" max="4" step="0.001" placeholder="Optional"/></label>
        <label>Skills, separated by commas<textarea {...field('skills')} maxLength={2000} placeholder="SolidWorks, Python, CAD"/></label>
        <label>Interests, separated by commas<input {...field('interests')} maxLength={500} placeholder="Robotics, product design"/></label>
      </div>
      <div className="row"><button type="button" disabled={!hasData} onClick={()=>{setDraft(blank);setFeedback('Save to clear your qualifications.')}}>Clear fields</button>
      <button className="primary"><Search/>{saving?'Saving…':hasData?'Save & find matches':'Save changes'}</button></div>
    </fieldset>
  </form>
}
