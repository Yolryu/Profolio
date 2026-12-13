import type { Item } from './data'

export type Qualifications = {
  school: string
  major: string
  standing: string
  graduation: string
  gpa: string
  skills: string
  interests: string
}
export const blank: Qualifications = {
  school:'', major:'', standing:'', graduation:'', gpa:'', skills:'', interests:''
}
export const standings=['First year','Sophomore','Junior','Senior','Graduate']
const years = ['freshman|freshmen|first[- ]year','sophomore|second[- ]year','junior|third[- ]year','senior|fourth[- ]year','graduate student|postgraduate']
export function tokens(input: string){
  return [...new Set(input.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean))]
}

const majors = ['Mechanical Engineering','Electrical Engineering','Civil Engineering','Computer Engineering','Industrial Engineering','Aerospace Engineering','Biomedical Engineering','Chemical Engineering','Materials Science','Computer Science','Computer Information Systems','Data Science','Business Administration','Public Health','Finance','Accounting','Marketing','Statistics','Psychology','Biology','Chemistry','Mathematics','Economics','Architecture','Nursing','Physics','Political Science','English','Communications','Graphic Design']
const skills = ['SolidWorks','Fusion 360','AutoCAD','CATIA','Creo','Onshape','CAD','GD&T','ANSYS','FEA','CFD','Simulink','MATLAB','Arduino','Raspberry Pi','Robotics','Mechatronics','3D printing','CNC','Machining','Prototyping','Manufacturing','Mechanical design','Product design','Python','C++','C#','Java','JavaScript','TypeScript','React','SQL','Git','Linux','Excel','Tableau','Power BI','Data analysis','Machine learning','Research','Technical writing','Project management','Leadership','Public speaking','Figma','Photoshop','Customer service','Financial modeling','Marketing','Statistics','HTML','CSS','AWS','Docker','TensorFlow','Pandas','LabVIEW','Welding','Soldering','Revit']
const normalize=(s:string)=>s.toLowerCase().replace(/georgia institute of technology/g,'georgia tech').replace(/\bsolid works\b/g,'solidworks').replace(/\bcomputer[- ]aided design\b/g,'cad').replace(/\bfinite element analysis\b/g,'fea').replace(/\bmechanical engineer(?:s|ing)?\b/g,'mechanical engineering').replace(/[^a-z0-9+#&]+/g,' ').trim()
const contains=(text:string,term:string)=>!!normalize(term)&&text.includes(' '+normalize(term)+' ')

export function extract(text:string):Qualifications{
  const body=' '+normalize(text)+' '
  const gpa=text.match(/\b(?:c?gpa|grade point average)\s*[:=–-]?\s*([0-4](?:\.\d{1,3})?)\b(?!\s*\/\s*[5-9])/i)?.[1]??''
  const school=text.match(/Georgia (?:Institute of Technology|Tech)\b/i)?.[0]??
    text.match(/^(?:[A-Z][\w&'.-]* ){1,6}(?:University|College|Institute of Technology)\b/m)?.[0]??''
  const graduation=text.match(/\b(?:expected|anticipated|graduating|graduation|graduate|class of)\b[^\n]{0,28}?\b(20[2-5]\d)\b/i)?.[1]??''
  const year=years.findIndex(y=>new RegExp('\\b(?:'+y+')\\b','i').test(text))
  const major=majors.find(m=>contains(body,m))??''
  const found=skills.filter(s=>contains(body,s))
  return {...blank,school,major,graduation,standing:standings[year]??'',gpa:Number(gpa)<=4?gpa:'',skills:found.join(', ')}
}

export function match(item:Item,profile:Qualifications) {
  const description = [item.org,item.title,item.info,item.criteria].join(' ')
  const text = ' '+normalize(description)+' '
  const reasons:string[]=[], flags:string[]=[]
  let points=0
  function reward(label:string,value:number){
    if(!reasons.includes(label)){reasons.push(label);points+=value}
  }
  if(contains(text,profile.major))reward(profile.major,6)
  if(contains(text,profile.school))reward(profile.school,4)
  for(const skill of tokens(profile.skills))if(contains(text,skill))reward(skill,3)
  for(const interest of tokens(profile.interests))if(contains(text,interest))reward(interest,2)
  const year=standings.indexOf(profile.standing)
  if(year>=0){
    const required=description.match(/\b(?:must (?:currently )?be (?:at least )?(?:a |an )?|minimum (?:class )?standing(?: of)?[: ]+|rising )?(sophomore|junior|senior)(?:s)?(?: or (?:higher|above|later|senior)| and above| standing required|s? only)\b/i)
    if(required && years.findIndex(y=>y.includes(required[1].toLowerCase()))>year)flags.push('Check '+required[0].toLowerCase())
    else if(new RegExp('\\b(?:'+years[year]+')s?\\b','i').test(description))reward(profile.standing,2)
  }
  if(profile.graduation && new RegExp('(?:graduat(?:ion|ing|e)|class of).{0,40}\\b'+profile.graduation+'\\b','i').test(description)) reward('Class of '+profile.graduation,2)
  const minimum=description.match(/\b(?:minimum (?:cumulative )?gpa(?: of)?|gpa (?:of )?(?:at least|minimum)|minimum grade point average(?: of)?)\s*[:=]?\s*([0-4](?:\.\d{1,2})?)\b/i)?.[1] ??
    description.match(/\bminimum (?:of )?([0-4](?:\.\d{1,2})?)\s+(?:cumulative )?gpa\b/i)?.[1] ??
    description.match(/\b([0-4]\.\d{1,2})\s*(?:\+|or higher)?\s*gpa\s+(?:or higher|(?:(?:is|are) )?(?:typically )?required|minimum)/i)?.[1]
  if(minimum && Number(minimum)<=4){
    if(!profile.gpa)flags.push('Check '+minimum+' GPA requirement')
    else if(Number(profile.gpa)<Number(minimum))flags.push('Below listed '+minimum+' GPA')
    else reward('Meets '+minimum+' GPA',1)
  }
  return {reasons,flags,points:points-(flags.some(flag=>!flag.endsWith('GPA requirement'))?100:0)}
}
