import type {Session, Tracker} from './session'
import {loadTracker,storeTracker} from './storage'

const encoder=new TextEncoder()
const bytes=(length:number)=>crypto.getRandomValues(new Uint8Array(length))
function encode(data:Uint8Array){
  let text=''
  for(let i=0;i<data.length;i+=8192)text+=String.fromCharCode(...data.subarray(i,i+8192))
  return btoa(text)
}
const decode=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0))
type Envelope={salt:string,iv:string,ciphertext:string,revision:number}

export function previousTracker():Session{
  return {
    name:'Previous tracker',mode:'legacy',
    async read(){return {...loadTracker(),revision:0}},
    async write({revision,...tracker}){storeTracker(tracker);return revision+1}
  }
}

export async function openProfile(username:string,password:string,create:boolean):Promise<Session>{
  const name=username.trim().normalize('NFKC').toLowerCase()
  if(!/^[a-z0-9._-]{3,32}$/.test(name))throw Error('Use 3–32 letters, numbers, periods, underscores or hyphens.')
  if(create && password.length<12)throw Error('Use at least 12 characters for your password.')
  const path='orbit.profile.v1.'+name
  const load=():Envelope|null=>JSON.parse(localStorage.getItem(path) || 'null')
  const saved=load()
  if(create && saved)throw Error('That username is already in use in this browser.')
  if(!create && !saved)throw Error('Check your username and password on the browser you registered with.')
  const salt=saved?.salt ?? encode(bytes(16))
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(salt),iterations:600000,hash:'SHA-256'},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const session:Session={
    name, mode:'browser',
    async read(){
      const entry=load()
      if(!entry)throw Error('This profile is unavailable.')
      try{
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(entry.iv),additionalData:encoder.encode(path)},key,decode(entry.ciphertext))
        return JSON.parse(new TextDecoder().decode(plain)) as Tracker
      }catch{throw Error('Check your username and password.')}
    },
    async write(tracker){
      const revision=tracker.revision+1
      const iv=bytes(12)
      const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(path)},key,
        encoder.encode(JSON.stringify({...tracker,revision})))
      const persist=()=>{
        const current=load()
        if((current?.revision??0)!==tracker.revision || (current && current.salt!==salt))
          throw Error('Profile changed in another tab. Reopen the tracker before editing.')
        localStorage.setItem(path,JSON.stringify({salt,iv:encode(iv),ciphertext:encode(new Uint8Array(ciphertext)),revision}))
        return revision
      }
      return navigator.locks ? navigator.locks.request(path,persist) : persist()
    }
  }
  if(create)await session.write({items:[],preferences:'',revision:0})
  else await session.read()
  return session
}
