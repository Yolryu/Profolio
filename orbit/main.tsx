import {createRoot} from 'react-dom/client'
import {useState,useRef,useEffect} from 'react'
import {X,Cloud,LockKeyhole} from 'lucide-react'
import Page from './page'
import {openProfile,previousTracker} from './profiles'
import type {Session} from './session'

function AccountDialog({close,enter}:{close:()=>void,enter:(s:Session)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [create,setCreate]=useState(false)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{dialog.current?.showModal()},[])
  let legacy=false
  try{legacy=!!localStorage.getItem('orbit.github.tracker.v1')}catch{}
  return <dialog ref={dialog} onCancel={close} className="account">
    <div className="panel">
      <button className="close" aria-label="Close" onClick={close}><X/></button>
      <h2>{create?'Create a browser profile':'Sign in to Orbit'}</h2>
      <a className="primary" href="https://orbit-student-accounts.compassionateokapi8.chatgpt.site/signin-with-chatgpt?return_to=%2F"><Cloud/>Continue with ChatGPT</a>
      <p>Open your synced tracker on any device.</p>
      <form onSubmit={async event=>{
        event.preventDefault()
        const form=new FormData(event.currentTarget)
        setBusy(true);setError('')
        try{
          const password=String(form.get('password'))
          if(create && password!==form.get('confirm'))throw Error('Passwords must match.')
          const user=await openProfile(String(form.get('username')),password,create)
          if(dialog.current?.open)enter(user)
        }catch(e){setError(e instanceof Error?e.message:'Could not open this profile.')}
        finally{setBusy(false)}
      }}>
        <strong><LockKeyhole size={17}/> This browser only</strong>
        <p>Encrypted profiles stay on this device. Clearing site data removes them. Keep your password and a CSV backup.</p>
        <label>Username<input autoComplete="username" name="username" required maxLength={32}/></label>
        <label>Password<input autoComplete={create?'new-password':'current-password'} name="password" type="password" required minLength={12} placeholder="At least 12 characters"/></label>
        {create&&<label>Confirm password<input name="confirm" autoComplete="new-password" type="password" required/></label>}
        {error&&<p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy?'Opening…':create?'Create profile':'Sign in locally'}</button>
        <button type="button" className="purple" disabled={busy} onClick={()=>{setCreate(!create);setError('')}}>{create?'Use an existing profile':'Create a browser profile'}</button>
      </form>
      {legacy&&<button className="old" onClick={()=>enter(previousTracker())}>Open previous browser tracker</button>}
    </div>
  </dialog>
}
function App(){
  const [session,setSession]=useState<Session|null>(null)
  const [login,setLogin]=useState(false)
  return <>
    <Page key={session?.mode??'guest'} session={session} onAccount={()=>session?setSession(null):setLogin(true)}/>
    {login&&<AccountDialog close={()=>setLogin(false)} enter={s=>{setLogin(false);setSession(s)}}/>}
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
