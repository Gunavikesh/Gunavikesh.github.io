onmessage=async({data:{src,tests,sql,example}})=>{
 try{
  const url='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
  importScripts(url+'pyodide.js')
  const py=await loadPyodide({indexURL:url})
  if(sql)await py.loadPackage("sqlite3")
  postMessage({start:true})
  let output=''
  py.setStdout({batched:line=>{if(output.length<4000)output+=line+'\n'}})
  try{
   if(example){
    await py.runPythonAsync(src)
    postMessage({ok:true,message:output.trimEnd()||'Completed.'})
    return
   }
   py.runPython(src)
   for(const test of tests){
    try{py.runPython(test)}catch(error){postMessage({message:output+'Failed: '+test+'\n'+error.message});return}
   }
   postMessage({ok:true,message:output+'Passed all '+tests.length+' tests.'})
  }catch(e){postMessage({message:output+e.message})}
 }catch{postMessage({message:'Python could not load. Check your connection or save the .py file and run it locally.'})}
}
