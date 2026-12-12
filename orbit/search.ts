const boards={dlrgroup:'DLR Group',doordashusa:'DoorDash',sharkninjaoperatingllc:'SharkNinja',ruggedrobotics:'Rugged Robotics',relativityspace:'Relativity Space',zipline:'Zipline',formenergy:'Form Energy',spacex:'SpaceX'}
export async function searchBoards(){
 let count=0
 const jobs=(await Promise.all(Object.entries(boards).map(async ([key,org])=>{
 try{
 const r=await fetch('https://boards-api.greenhouse.io/v1/boards/'+key+'/jobs',{signal:AbortSignal.timeout(6500)})
 if(!r.ok)return []
 const data:any=await r.json()
 count++
 return data.jobs.filter((j:any)=>/\bintern(ship)?s?\b|co-op|undergraduate|scholarship/i.test(j.title)&&!(/2026/.test(j.title))&&/^https:\/\//.test(j.absolute_url)).map((j:any)=>({id:key+j.id,title:j.title,org,loc:j.location?.name||'See posting',type:/scholarship/i.test(j.title)?'Scholarship':/research/i.test(j.title)?'Research':'Internship',url:j.absolute_url,term:j.title.match(/(summer|spring|fall|winter) 20\d\d/i)?.[0]||'See posting',info:'From the employer’s live job board. Check class year, location and requirements on the official listing.'}))
 }catch{return []}
 }))).flat()
 return {jobs,count}
}
