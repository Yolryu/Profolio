import {unzipSync,strFromU8} from 'fflate'

export async function resumeText(file:File){
  if(file.size>5*1024*1024)throw Error('Choose a file under 5 MB.')
  const extension=file.name.split('.').pop()?.toLowerCase()
  let text=''
  if(extension==='txt')text=await file.text()
  else if(extension==='docx'){
    const parts=unzipSync(new Uint8Array(await file.arrayBuffer()),{
      filter: entry=>entry.name==='word/document.xml' && entry.originalSize<=10000000
    })
    if(!parts['word/document.xml'])throw Error('Could not read this Word document. Try PDF or TXT.')
    const documentXml=new DOMParser().parseFromString(strFromU8(parts['word/document.xml']),'application/xml')
    text=Array.from(documentXml.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n')
  } else if(extension==='pdf'){
    const pdfUrl=new URL('./pdf.js',document.baseURI).href
    const pdf=await import(/* @vite-ignore */ pdfUrl)
    pdf.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.js',document.baseURI).href
    const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false})
    task.onPassword=()=>{void task.destroy()}
    try{
      const doc=await task.promise
      for(let n=1;n<=Math.min(doc.numPages,10);n++){
        const page=await doc.getPage(n)
        const content=await page.getTextContent()
        for(const item of content.items)if('str' in item)text+=item.str+(item.hasEOL?'\n':' ')
        text+='\n'
      }
    }finally{await task.destroy()}
  }else throw Error('Choose a PDF, DOCX or TXT résumé.')
  if(!text.trim())throw Error('No readable text found. Try a text-based file or fill out the fields below.')
  return text.slice(0,100000)
}
