import type {Item} from './data'
const boards={dlrgroup:'DLR Group',doordashusa:'DoorDash',sharkninjaoperatingllc:'SharkNinja',ruggedrobotics:'Rugged Robotics',relativityspace:'Relativity Space',zipline:'Zipline',formenergy:'Form Energy',spacex:'SpaceX'}

export function postingText(content:string){
  return content.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]*>/g,' ')
    .replace(/&amp;/g,'&').replace(/&(?:nbsp|#160);/g,' ').replace(/\s+/g,' ').trim().slice(0,16000)
}
type Posting={title:string,id:number,absolute_url:string,location?:{name?:string},content?:string}

async function getBoard(key:string,org:string):Promise<Item[]>{
  const url='https://boards-api.greenhouse.io/v1/boards/'+key+'/jobs'
  const result=await fetch(url,{signal:AbortSignal.timeout(12000)})
  if(!result.ok)throw Error('Board unavailable')
  const data=await result.json() as {jobs:Posting[]}
  return listings(key,org,data.jobs)
}
function listings(key:string,org:string,postings:Posting[]):Item[]{
  return postings.filter(j=>/\bintern(ship)?s?\b|co-op|undergraduate|scholarship/i.test(j.title)&&!(/\b2026\b/.test(j.title)&&!/\b2027\b/.test(j.title))&&/^https:\/\//.test(j.absolute_url))
    .map(j=>({id:key+j.id,title:j.title,org,criteria:postingText(j.content||''),loc:j.location?.name||'See posting',
      type:/scholarship/i.test(j.title)?'Scholarship':/research/i.test(j.title)?'Research':'Internship',url:j.absolute_url,
      term:j.title.match(/(summer|spring|fall|winter) 20\d\d/i)?.[0]||'See posting',
      info:'From the employer’s live job board. Review the official posting for deadlines and eligibility.'}))
}

export async function searchBoards(detailed=false){
  const boardsFound=await Promise.allSettled(Object.entries(boards).map(async ([key,org])=>{
    if(!detailed)return getBoard(key,org)
    try{
      const response=await fetch('https://boards-api.greenhouse.io/v1/boards/'+key+'/jobs?content=true',{signal:AbortSignal.timeout(12000)})
      if(!response.ok)throw Error()
      const data=await response.json() as {jobs:Posting[]}
      return listings(key,org,data.jobs)
    }catch{return getBoard(key,org)}
  }))
  const available=boardsFound.filter(r=>r.status==='fulfilled')
  return {jobs:available.flatMap(r=>r.value),count:available.length}
}
