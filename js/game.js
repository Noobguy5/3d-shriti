import {cinema,film} from "./theatre.js"
import {sound,volume,enable} from "./sound.js"
import {mood,T,D,scene,fmt,centers,build,nearby,obstacles,exhibits,moving,signs} from './world.js'
import {player,animate,greet} from './character.js'
const $=id=>document.getElementById(id),L=D.labels,dialog=document.querySelector('dialog'),panel=document.querySelector('article'),audio=$('audio')
const local=['localhost','127.0.0.1','[::1]',''].includes(location.hostname)
function add(p,tag,text='',cls=''){let n=document.createElement(tag);n.className=cls;n.textContent=fmt(text);p.append(n);return n}
function button(p,t,f,cls=''){let b=add(p,'button',t,cls);b.onclick=f;return b}
let engine
try{engine=new T.WebGLRenderer({antialias:devicePixelRatio<=1.25,powerPreference:'high-performance'})}catch{$('loading').textContent='Please enable WebGL 2 in your browser.';throw Error('WebGL2 unavailable')}
const canvas=engine.domElement;document.body.append(canvas)
const camera=new T.PerspectiveCamera(58,1,.045,42),pos=player.position,vel=new T.Vector3(),target=new T.Vector3(),keys=new Set()
let angle=0,pitch=.31,running=false,stickId,lookId,x0,y0,dx=0,dy=0,current=-1,closest=null,seat=null,standing=null,music=0,shuffle=false,quality=1,res=1,sensitivity=1,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,effects=.25,ctx,editor
const touch=matchMedia('(pointer:coarse),(max-width:780px)')
function resize(){
 const w=document.documentElement.clientWidth,h=window.innerHeight;camera.aspect=w/h;camera.fov=w<h?74:65;camera.updateProjectionMatrix()
 engine.setPixelRatio(Math.min(devicePixelRatio,[.85,1.35,2][quality])*res);engine.setSize(w,h)
}
window.onresize=resize;resize()
function clear(){keys.clear();stickId=lookId=null;dx=dy=0;running=false;vel.setScalar(0);$('stick').firstChild.style.transform=''}
function show(title,wide=false){
 clear();panel.querySelector('video')?.pause();panel.replaceChildren()
 dialog.className=wide?'wide':'';add(panel,'h2',title);if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function close(){panel.querySelector('video')?.pause();dialog.close();panel.replaceChildren();clear()}
$('close').onclick=close;$('close').title=L.close;dialog.oncancel=e=>{e.preventDefault();close()}
function welcome(){
 show(D.welcome);add(panel,'p',D.credit);add(panel,'p',touch.matches?L.touch:L.move)
 button(panel,L.start,()=>{try{enable(effects)}catch{}close();greet()},'primary')
}
function map(){
 show(D.directory)
 const grid=add(panel,'div','','map')
 for(const i of [3,4,5,1,0,2])add(grid,'div',i===5&&current!==5?'✦ ?':D.rooms[i],i===current?'here':'')
}
function range(name,min,max,val,set){
 let n=add(add(panel,'label',name),'input');Object.assign(n,{type:'range',min,max,value:val,step:.01});n.oninput=()=>set(+n.value)
}
function settings(){
 show(L.settings);range(L.volume,0,1,audio.volume,v=>audio.volume=v);range(L.sfx,0,1,effects,v=>volume(effects=v));range(L.sensitivity,.3,2,sensitivity,v=>sensitivity=v)
 let s=add(add(panel,'label',L.quality),'select');for(const t of ['Low','Medium','High'])add(s,'option',t);s.selectedIndex=quality;s.onchange=()=>{quality=s.selectedIndex;res=1;resize()}
 const r=add(add(panel,'label',L.reduce),'input');r.type='checkbox';r.checked=reduced;r.onchange=()=>reduced=r.checked
 button(panel,L.reset,()=>{pos.set(0,0,.68);seat=standing=null;angle=0;pitch=.31;target.copy(pos);close()})
}
audio.volume=.45
function play(i){
 const n=D.songs.length;if(!n)return
 music=(i+n)%n
 const f=D.songs[music];audio.pause()
 if(f.src){audio.src=f.src;audio.play().catch(()=>{if($('song'))$('song').textContent=L.missing})}
 else audio.removeAttribute('src')
 if($('song'))$('song').textContent=fmt(f.title)+(f.src?'':' · '+L.missing)
}
audio.onended=()=>play(shuffle?Math.floor(Math.random()*D.songs.length):music+1)
function songs(){
 show(L.music);let f=D.songs[music];if(!f)return add(panel,'p',L.missing)
 add(panel,'p',fmt(f.title)+(f.src?'':' · '+L.missing)).id='song'
 let row=add(panel,'div','','row');button(row,'‹',()=>play(music-1)).title=L.prev
 button(row,L.play,()=>{if(!audio.paused)audio.pause();else if(audio.hasAttribute('src'))audio.play().catch(()=>$('song').textContent=L.missing);else play(music)},'primary')
 button(row,'›',()=>play(music+1)).title=L.next
 range(L.volume,0,1,audio.volume,v=>audio.volume=v)
 for(let k of ['shuffle','repeat']){let n=add(add(panel,'label',L[k]),'input');n.type='checkbox';n.checked=k==='shuffle'?shuffle:audio.loop;n.onchange=()=>{if(k==='shuffle')shuffle=n.checked;else audio.loop=n.checked}}
 D.songs.forEach((t,i)=>button(panel,t.title,()=>play(i)))
}
function open(k,i=0){
 if(k==='films'&&D.films.length){clear();cinema.start(i);return}
 if(k==='directory')return map()
 if(k==='secret'){show(D.secret);add(panel,'p',D.ending);add(panel,'b',D.signature);return}
 const list=D[k];if(!list.length){show(L.missing);return}
 i=(i+list.length)%list.length
 const entry=list[i];show(entry.title,['films','photos'].includes(k))
 if(k==='photos'||k==='films'){
 if(entry.src){
 let media=add(panel,k==='films'?'video':'img');media.onerror=()=>{media.replaceWith(document.createTextNode(L.missing))}
 if(k==='films'){media.controls=true;media.playsInline=true;media.preload='metadata';media.onplay=()=>audio.pause()}
 media.src=entry.src
 }else add(panel,'p',L.missing)
 if(entry.caption)add(panel,'p',entry.caption)
 }else{add(panel,'p',entry.text,k==='letters'?'letter':'');if(entry.signature)add(panel,'b',entry.signature)}
 if(list.length>1){let r=add(panel,'div','','row');button(r,L.prev,()=>open(k,i-1));button(r,L.next,()=>open(k,i+1))}
}
function interact(){
 if(dialog.open||cinema.active)return
 if(seat){if(!standing){sound(200);standing=seat.from};return}
 if(!closest)return
 const {k,i}=closest;sound(690)
 if(k==='seat'){
 sound(200);seat={...closest,from:pos.clone(),time:0};clear();return
 }
 open(k,i)
}
$('action').onclick=interact
$('title').textContent=document.title=fmt(D.title)
for(const [symbol,title,fn] of [['♬',L.music,songs],['⌖',L.map,map],['✋',L.wave,greet],['⚙',L.settings,settings]])button($('tools'),symbol,fn).title=title
if(local){
 const util=await import('./editor.js')
 editor=util.init({D,show,panel,add,button,close,dialog})
 button($('tools'),'Edit Website',editor.start).id='edit'
}
window.onkeydown=e=>{
 if(cinema.active){if(e.key==="Escape")cinema.close();return}
 if(dialog.open)return
 if(e.code==='KeyE'&&!e.repeat)interact()
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code);window.onblur=clear
$('run').textContent=L.run
$('run').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);running=true}
$('run').onlostpointercapture=()=>running=false
const stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;stick.onpointermove(e)}
stick.onpointermove=e=>{
 if(stickId!==e.pointerId)return
 let r=stick.getBoundingClientRect(),a=e.clientX-r.x-r.width/2,b=e.clientY-r.y-r.height/2,m=Math.max(32,Math.hypot(a,b))
 dx=a/m;dy=b/m;if(Math.hypot(a,b)<3)dx=dy=0;stick.firstChild.style.transform='translate('+dx*37+'px,'+dy*37+'px)'
}
stick.onlostpointercapture=()=>{stickId=null;dx=dy=0;stick.firstChild.style.transform=''}
canvas.onpointerdown=e=>{
 if(dialog.open||cinema.active||lookId!=null)return
 lookId=e.pointerId;canvas.setPointerCapture(lookId);x0=e.clientX;y0=e.clientY
}
let travel=0
canvas.onpointermove=e=>{
 if(lookId!==e.pointerId)return
 travel+=Math.abs(e.clientX-x0)+Math.abs(e.clientY-y0);angle-=(e.clientX-x0)*.006*sensitivity;pitch=T.MathUtils.clamp(pitch+(e.clientY-y0)*.004*sensitivity,.15,.73);x0=e.clientX;y0=e.clientY
}
canvas.onpointerup=e=>{
 if(lookId!==e.pointerId)return
 if(editor?.active&&travel<7){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x0/innerWidth*2-1,1-y0/innerHeight*2),camera)
 const sign=ray.intersectObjects(signs,false)[0]?.object
 if(sign&&ray.ray.origin.distanceTo(sign.getWorldPosition(new T.Vector3()))<11)editor.open(sign.userData.key,sign.userData.idx)
 else if(closest)editor.open(closest.k,closest.i)
 }
 travel=0
}
canvas.onlostpointercapture=()=>lookId=null
function slide(x,z){
 const radius=.33
 for(let pass=0;pass<2;pass++)for(const b of obstacles){
 const dx=x-T.MathUtils.clamp(x,b.x-b.w,b.x+b.w),dz=z-T.MathUtils.clamp(z,b.z-b.d,b.z+b.d)
 const d2=dx*dx+dz*dz
 if(d2>0&&d2<radius*radius){
 const push=radius/Math.sqrt(d2)-1;x+=dx*push;z+=dz*push
 }}
 pos.set(x,0,z)
}
// Intersect the camera boom with inflated wall and furniture bounds.
function limit(a,b,h,max){
 const ix=1/(Math.abs(a)<.00001?.00001:a),iz=1/(Math.abs(b)<.00001?.00001:b)
 for(const ob of obstacles){
 if(ob.height<h)continue
 const x=(ob.x-target.x)*ix,z=(ob.z-target.z)*iz
 const w=(ob.w+.19)*Math.abs(ix),d=(ob.d+.19)*Math.abs(iz)
 const enter=Math.max(x-w,z-d,0),exit=Math.min(x+w,z+d)
 if(exit>enter&&enter<max&&ob.height+.15>h+pitch*enter)max=Math.max(.08,enter-.08)
 }
 return max
}
const goal=new T.Vector3()
function walk(dt,t){
 let x=dx+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 let z=dy+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
 const a=Math.cos(angle),b=Math.sin(angle)
 goal.set(x*a+z*b,0,z*a-x*b).clampLength(0,1).multiplyScalar(running||keys.has('ShiftLeft')||keys.has('ShiftRight')?5.4:3)
 vel.lerp(goal,1-Math.exp(-(goal.lengthSq()?11:17)*dt))
 const oldX=pos.x,oldZ=pos.z
 if(!seat){
 slide(pos.x+vel.x*dt,pos.z+vel.z*dt)
 }else{
 seat.time+=dt
 pos.lerp(standing||goal.set(seat.x,0,seat.z-.32),1-Math.exp(-11*dt))
 if(standing&&pos.distanceTo(standing)<.03){pos.copy(standing);standing=seat=null}
 else if(!standing&&seat.time>.85&&!seat.watched){seat.watched=true;open('films')}
 }
 if(seat||vel.length()>.06){
 let turn=(seat?Math.PI:Math.atan2(vel.x,vel.z))-player.rotation.y
 player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-15*dt))
 }
 animate(dt,t,seat?0:Math.hypot(pos.x-oldX,pos.z-oldZ)/dt,seat&&seat.time>.24&&!standing,reduced,()=>sound(135,.055))
}
const marker=new T.Mesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffcc42}))
function detect(t){
 const idx=centers.findIndex(([x,z])=>Math.abs(pos.x-x)<=6&&Math.abs(pos.z-z)<=6)
 if(idx!==current&&idx>=0){if(current>=0)sound(360,.17);current=idx;nearby(idx);$('location').textContent=fmt(D.rooms[idx])}
 let dist=Infinity;closest=null
 for(const e of exhibits){if(e.room!==current)continue;const d=Math.hypot(e.x-pos.x,e.z-pos.z);if(d<dist&&d<e.r){dist=d;closest=e}}
 marker.visible=!!closest&&!seat
 if(marker.visible)marker.position.set(closest.x,closest.y+(reduced?0:.055*Math.sin(t*3)),closest.z)
 const prompt=$('action');prompt.hidden=!seat&&!closest
 if(prompt.hidden)return
 const {k,i}=closest||{}
 let label=seat?L.stand:k==='seat'?L.sit:k==='directory'?D.directory:k==='secret'?D.secret:D[k]?.[i]?.title||L.watch
 prompt.textContent=(touch.matches?'':'E  ·  ')+fmt(label)
}
let distance=4,view=0
const focus=new T.Vector3(),screenEye=new T.Vector3(-12,2.82,-10.36),screenLook=new T.Vector3(-12,2.1,-17.25)
function follow(dt){
 target.lerp(pos,1-Math.exp(-12*dt))
 const a=Math.sin(angle),b=Math.cos(angle),height=1.35+(seat ? .3 : 0)
 let max=limit(a,b,height,camera.aspect<.8?4.75:4.25)
 distance=Math.min(max,T.MathUtils.damp(distance,max,6,dt))
 camera.position.set(target.x+a*distance,Math.min(4.73,height+Math.max(1.32,pitch*distance)+Math.max(0,2.3-distance)*.67),target.z+b*distance)
 view=T.MathUtils.damp(view,cinema.active?1:0,reduced?90:6,dt)
 const base=camera.aspect<1?74:65
 const fov=T.MathUtils.lerp(base,Math.max(49,2*Math.atan(.59/camera.aspect)*180/Math.PI),view)
 if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix()}
 camera.position.lerp(screenEye,view)
 focus.set(target.x,height,target.z).lerp(screenLook,view)
 camera.lookAt(focus)
}
build();scene.add(marker);target.copy(pos)
let last=performance.now(),frames=0,start=last
function loop(now){
 let dt=T.MathUtils.clamp((now-last)/1000,.001,.045);last=now
 if(!dialog.open&&!cinema.active)walk(dt,now/1000)
 detect(now/1000);follow(dt)
 if(!reduced)moving.forEach((o,i)=>o.rotation.z=Math.sin(now*.0016+i)*.09)
 cinema.tick(dt)
 mood(now/1000,dt,current,cinema.active&&!film.paused,reduced,quality,camera)
 engine.render(scene,camera)
 frames++
 if(now-start>1800){
 const fps=frames*1000/(now-start)
 const next=fps<29?Math.max(.57,res*.83):fps>53?Math.min(1,res+.045):res
 if(!document.hidden&&next!==res){res=next;resize()}
 frames=0;start=now
 }
 requestAnimationFrame(loop)
}
loop(last);$('loading').remove();welcome()





