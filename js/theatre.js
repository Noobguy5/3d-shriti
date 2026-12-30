import {T,scene,screen,poster,D,fmt} from './world.js'
const light=new T.PointLight(0xbcdcff,0,9,1.4)
light.position.set(-12,3,-15.9)
scene.add(light)
const audio=document.querySelector('audio')
export const film=document.createElement('video')
film.playsInline=true;film.preload='metadata'
const bar=document.createElement('section')
bar.id='cinema'
bar.hidden=true
bar.innerHTML='<strong></strong><div><button id="prev">‹</button><button id="play">▶</button><button id="next">›</button><input id="timeline" type="range" min="0" max="1000" value="0"><small id="clock"></small><button id="mute">♫</button><input type="range" min="0" max="1" step=".01" value="1" id="volume"><button id="expand">⤢</button><button id="full">⛶</button><button id="stop">×</button></div>'
document.body.append(bar)
const get=k=>bar.querySelector('#'+k),name=bar.querySelector('strong')
const frame=document.createElement('div');frame.id='largeFilm';frame.hidden=true;frame.append(film);document.body.append(frame)
const L=D.labels
let index=0,texture
const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
export const cinema={active:false,close(){
 if(!this.active)return
 this.active=false;film.pause();film.removeAttribute('src');film.load()
 screen.backing.visible=false;screen.visible=false;screen.material.map=null;poster.visible=true;texture?.dispose();texture=null
 bar.hidden=frame.hidden=true;document.body.classList.remove('showing')
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
},start(i=0){
 this.active=true;document.body.classList.add('showing')
 const n=D.films.length;index=n?(i+n)%n:0
 bar.hidden=false;frame.hidden=true;film.pause();screen.backing.visible=false;screen.visible=false;poster.visible=true
 get('prev').hidden=get('next').hidden=n<2
 let entry=D.films[index]
 name.textContent=fmt(entry?.title||L.watch)
 get('clock').textContent='';get('timeline').value=0
 film.removeAttribute('src');film.load()
 if(!entry?.src){name.textContent+=' · '+L.missing;return}
 film.src=entry.src
 play()
},tick(dt){
 light.intensity=T.MathUtils.damp(light.intensity,this.active&&!film.paused?9:0,5,dt)
}}
function play(){
 if(!film.hasAttribute('src'))return
 film.play().catch(e=>{if(e.name==='NotAllowedError')name.textContent=fmt(D.films[index].title)+' · '+L.play})
}
film.onloadedmetadata=()=>{
 if(!cinema.active)return
 texture?.dispose();texture=new T.VideoTexture(film);texture.colorSpace=T.SRGBColorSpace
 screen.material.map=texture;screen.material.needsUpdate=true
 let ratio=film.videoWidth/film.videoHeight
 screen.scale.set(Math.min(7.36,3.71*ratio),Math.min(3.71,7.36/ratio),1)
 screen.backing.visible=true;screen.visible=true;poster.visible=false
}
film.onplay=()=>{audio.pause();get('play').textContent='Ⅱ'}
film.onpause=()=>get('play').textContent='▶'
film.onerror=()=>{if(cinema.active){name.textContent=L.missing;poster.visible=true;screen.visible=false;screen.backing.visible=false}}
film.ontimeupdate=()=>{
 if(!isFinite(film.duration))return
 get('clock').textContent=clock(film.currentTime)+' / '+clock(film.duration)
 get('timeline').value=film.currentTime/film.duration*1000||0
}
get('timeline').oninput=e=>{if(isFinite(film.duration))film.currentTime=film.duration*e.target.value/1000}
get('play').onclick=()=>film.paused?play():film.pause()
get('prev').onclick=()=>cinema.start(index-1)
get('next').onclick=()=>cinema.start(index+1)
get('volume').oninput=e=>{film.volume=+e.target.value;film.muted=false}
get('mute').onclick=()=>film.muted=!film.muted
film.onvolumechange=()=>get('mute').textContent=film.muted?'×':'♫'
get('stop').onclick=()=>cinema.close()
get('expand').onclick=()=>{frame.hidden=!frame.hidden;film.controls=!frame.hidden}
get('full').onclick=async()=>{
 if(!film.hasAttribute('src'))return
 frame.hidden=false;film.controls=true
 try{if(film.requestFullscreen)await film.requestFullscreen();else film.webkitEnterFullscreen()}catch{frame.hidden=false}
}
for(const [k,t]of Object.entries({prev:L.prev,next:L.next,play:L.play,volume:L.volume,stop:L.close,timeline:L.seek,expand:L.enlarge,full:L.fullscreen,mute:L.mute})){
 get(k).title=t;get(k).setAttribute('aria-label',t)
}

