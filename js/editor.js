export function init({D,show,panel,add,button,close,dialog}){
 let data,dir,raw,bar,files=new Map(),active=false,saving=false
 const types={photos:'jpg,jpeg,png,webp,gif',songs:'mp3,wav,m4a,aac,ogg',films:'mp4,webm,m4v'},folders={photos:'photos',films:'videos',songs:'music'}
 const title=s=>s[0].toUpperCase()+s.slice(1)
 const pattern=/(<script type="application\/json" id="museum-data">)[\s\S]*?(<\/script>)/
 function html(source){
 if(!pattern.test(source))throw Error('Select the museum folder containing the original index.html.')
 return source.replace(pattern,(_,a,b)=>a+'\n'+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+'\n'+b)
 }
 function exit(){if(saving)return;active=false;bar?.remove();files.clear();dir=null;close()}
 function start(){
 if(!active){active=true;data=structuredClone(D);bar=add(document.body,'div','','');bar.id='editing';button(bar,'Edit content',()=>open());button(bar,'Exit Edit Mode',exit)}
 open()
 }
 async function connect(){
 try{
 const selected=await showDirectoryPicker({mode:'readwrite'})
 if(await selected.requestPermission({mode:'readwrite'})!=='granted')throw Error('Write permission required.')
 let source=await(await(await selected.getFileHandle('index.html')).getFile()).text()
 html(source)
 let stored=JSON.parse(source.split('<script type="application/json" id="museum-data">')[1].split('</script>')[0])
 if(JSON.stringify(stored)!==JSON.stringify(D))throw Error('This folder differs from the open museum. Start the server in that folder and reload.')
 dir=selected;raw=source;open()
 }catch(e){if(e.name!=='AbortError')alert(e.message)}
 }
 function download(name,blob){
 let link=add(panel,'a','Download '+name);link.download=name;link.href=URL.createObjectURL(blob);link.style.display='block';setTimeout(()=>URL.revokeObjectURL(link.href),300000)
 }
 async function write(folder,name,blob,overwrite=false){
 if(!overwrite){
 try{await folder.getFileHandle(name);throw Error('A file already exists: '+name)}catch(e){if(e.name!=='NotFoundError')throw e}
 }
 const handle=await folder.getFileHandle(name,{create:true}),writer=await handle.createWritable()
 await writer.write(blob);await writer.close()
 const check=await handle.getFile()
 if(typeof blob==='string'?await check.text()!==blob:check.size!==blob.size)throw Error('Could not verify '+name)
 }
 async function save(){
 if(saving)return;saving=true
 try{
 const assets=[...files].filter(([path])=>JSON.stringify(data).includes('"'+path+'"'))
 if(!dir){
 const source=location.protocol==='file:'?null:await(await fetch('index.html')).text()
 if(!source)throw Error('Start node server.cjs and use localhost to download the updated page.')
 const updated=html(source)
 show('Download changes');add(panel,'p','No folder write. Download the page and each new media file. Put them at the paths below, keeping the rest of the project.')
 download('index.html',new Blob([updated],{type:'text/html'}))
 for(const [name,file]of assets){add(panel,'small',name);download(name.split('/').pop(),file)}
 return
 }
 const handle=await dir.getFileHandle('index.html')
 if(await(await handle.getFile()).text()!==raw)throw Error('The page changed on disk. Reload before saving.')
 const next=html(raw),backup=await dir.getDirectoryHandle('backups',{create:true})
 await write(backup,'index-'+Date.now()+'.html',raw)
 for(const [name,file] of assets){
 const [,kind,base]=name.split('/'),root=await dir.getDirectoryHandle('assets',{create:true})
 await write(await root.getDirectoryHandle(kind,{create:true}),base,file);files.delete(name)
 }
 if(await(await handle.getFile()).text()!==raw)throw Error('File changed during save. Reload first.')
 await write(dir,'index.html',next,true)
 alert('Saved and verified index.html. Reloading the museum.');location.reload()
 }catch(e){alert('Save incomplete. '+e.message)}finally{saving=false}
 }
 function open(key='Museum',idx=0){
 if(!active||saving)return
 if(key==='seat')key='films'
 const sections=['Museum','rooms','labels','photos','flowers','letters','films','songs']
 const single=!sections.includes(key)?key:null
 if(single)key='Museum'
 show('Edit Website')
 if(window.showDirectoryPicker&&location.protocol!=='file:')button(panel,dir?'Connected · '+dir.name:'Connect Folder',connect)
 else add(panel,'small','Folder access unavailable. Use desktop Chrome or Edge on localhost, or download an updated index.html.')
 const nav=add(panel,'select');sections.forEach(s=>{const n=add(nav,'option',title(s));n.value=s});nav.value=key;nav.onchange=()=>open(nav.value)
 function field(o,k,label){
 let el=add(add(panel,'label',title(label)),['text','caption','ending'].includes(k)?'textarea':'input')
 el.value=o[k];el.oninput=()=>o[k]=el.value;return el
 }
 const list=data[key]
 if(key==='Museum'||key==='labels'){
 const o=key==='Museum'?data:data.labels
 for(let k in o)if(typeof o[k]==='string'){const f=field(o,k,k);if(single===k)setTimeout(()=>f.focus())}
 }else if(key==='rooms'){list.forEach((_,i)=>field(list,i,'Room '+(i+1)))}
 else{
 idx=Math.min(idx,Math.max(0,list.length-1))
 const select=add(panel,'select')
 list.forEach((o,j)=>add(select,'option',(j+1)+' · '+o.title))
 select.selectedIndex=idx;select.onchange=()=>open(key,select.selectedIndex)
 const o=list[idx]
 if(o){
 for(const k in o)if(k!=='src')field(o,k,k)
 if(types[key]){
 add(panel,'small',o.src||'No media selected')
 const input=add(add(panel,'label','Choose local media'),'input');input.type='file';input.accept=types[key].split(',').map(t=>'.'+t).join(',')
 input.onchange=()=>{
 const f=input.files[0];if(!f)return
 const ext=f.name.split('.').pop().toLowerCase()
 if(!types[key].split(',').includes(ext)||!f.size)return alert('Unsupported file')
 o.src='assets/'+folders[key]+'/'+crypto.randomUUID()+'.'+ext;files.set(o.src,f);open(key,idx)
 }
 if(o.src)button(panel,'Clear media',()=>{o.src='';open(key,idx)})
 }
 button(panel,'Remove',()=>{list.splice(idx,1);open(key,0)})
 }
 button(panel,'+ Add',()=>{const item={title:'New exhibit'};if(types[key])item.src='';if(key==='photos')item.caption='';if(['flowers','letters'].includes(key))item.text='';if(key==='letters')item.signature='— {creator}';list.push(item);open(key,list.length-1)})
 }
 add(panel,'p','Use {guest} and {creator} for linked names. Close this panel to select a sign in the museum.')
 button(panel,'Save Changes',save,'primary');button(panel,'Cancel',exit)
 }
 return {start,open,get active(){return active}}
}
