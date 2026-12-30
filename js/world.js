import * as T from './three.module.js'
export {T}
export const scene=new T.Scene(), obstacles=[], exhibits=[],moving=[],signs=[],pictures=[]
export const D=JSON.parse(document.querySelector('#museum-data').textContent),fmt=s=>String(s).replaceAll('{guest}',D.guest).replaceAll('{creator}',D.creator)
export const centers=[[0,0],[-12,0],[12,0],[-12,-12],[0,-12],[12,-12]]
export const wood=0xb67550,honey=0xe6ab76,cream=0xfff0d5,pink=0xf393a9,lilac=0xaf92d6,sage=0x7cb78c,ink=0x49354f
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,14,10),tube=new T.CylinderGeometry(.5,.5,1,16), mats=new Map()
export function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export function mesh(p,geo,c,x,y,z,w,h,d){
 if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
 let m=new T.Mesh(geo,c.isMaterial?c:mats.get(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
export const box=(p,...a)=>mesh(p,cube,...a), orb=(p,...a)=>mesh(p,ball,...a), cyl=(p,...a)=>mesh(p,tube,...a)
function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#572f3399');g.addColorStop(1,'#572f3300');c.fillStyle=g;c.fillRect(0,0,64,64)})})
const flat=new T.PlaneGeometry()
export function shadow(g,x,z,w,d){mesh(g,flat,shade,x,.038,z,w,d,1).rotation.x=-Math.PI/2}
function sign(g,t,x,y,z,w,h,key='rooms',idx=room){
 const map=texture(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle='#fff4dc';c.fillRect(0,0,W,H);c.strokeStyle='#ca9271';c.lineWidth=6;c.strokeRect(9,9,W-18,H-18)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#513e61';let size=Math.min(H*.52,92)
 do{c.font='bold '+size+'px Georgia';size-=2}while(c.measureText(fmt(t)).width>W-56&&size>10)
 c.fillText(fmt(t),W/2,H*.52,W-32)
 })
 let s=mesh(g,flat,new T.MeshBasicMaterial({map}),x,y,z,w,h,1);s.userData={key,idx};signs.push(s);return s
}
let room=0,base
function solid(g,x,z,w,d,height=2){
 const v=g.localToWorld(new T.Vector3(x,0,z)),a=Math.abs(Math.cos(g.getWorldQuaternion(new T.Quaternion()).y?g.rotation.y:0))<.5
 obstacles.push({x:v.x,z:v.z,w:(a?d:w)/2,d:(a?w:d)/2,height})
}
function hit(g,k,i,x,y,z,r=2){
 const v=g.localToWorld(new T.Vector3(x,y,z));exhibits.push({k,i,...v,r,room})
}
function bloom(g,x,y,z,c,size){
 const b=group(g,x,y,z);b.scale.setScalar(size)
 for(let j=0;j<7;j++){let a=j*6.28/7;orb(b,c,.23*Math.sin(a),.23*Math.cos(a),0,.29,.4,.17).rotation.z=-a}
 orb(b,0xffbe47,0,0,.09,.28,.28,.17)
}
function plant(g,x,z,s=1,y=0,flower=-1){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 if(!y){solid(g,x,z,s*.88,s*.88);shadow(g,x,z,1.8*s,1.6*s)}
 cyl(p,flower<0?cream:0xf6a589,0,.32,0,.78,.64,.78);cyl(p,honey,0,.6,0,.88,.13,.88);cyl(p,wood,0,.68,0,.72,.02,.72)
 for(let j=0;j<9;j++){const a=j*2.4,l=group(p,0,.67,0);l.rotation.y=a;l.rotation.z=.32+j*.12;orb(l,[0x4a9669,sage,0xa3c86d][j%3],0,.44,0,.33,flower<0?1.22:.83,.16)}
 for(const y of [.13,.49])cyl(p,flower<0?honey:cream,0,y,0,.795,.044,.795)
 if(flower>=0){
 for(const a of [-1,1]){
 cyl(p,0x508450,a*.34,.99,0,.03,.82,.03).rotation.z=-a*.38
 bloom(p,a*.48,1.35,0,a<0?cream:pink,.63)
 }
 cyl(p,sage,0,1.15,0,.065,1.08,.065)
 const f=group(p,0,1.67,0);bloom(f,0,0,0,[cream,pink,0xffcf63,lilac][flower%4],1.45);moving.push(f)
 hit(g,'flowers',flower,x,2.44*s,z,1.95)
 }
}
function lamp(g,x,z,y=0){
 if(!y)solid(g,x,z,.6,.6)
 cyl(g,wood,x,y+.6,z,.09,1.2,.09);cyl(g,wood,x,y+.06,z,.52,.1,.52)
 mesh(g,new T.CylinderGeometry(.28,.48,.59,18),new T.MeshBasicMaterial({color:0xffe6a2}),x,y+1.32,z,1,1,1)
 orb(g,cream,x,y+1.62,z,.13,.14,.13)
}
function bench(g,x,z,c,seat=false){
 solid(g,x,z,2.4,1,1.4);shadow(g,x,z,3.7,1.8)
 for(const a of [-1,1])for(const b of [-1,1])box(g,wood,x+a,.27,z+b*.32,.14,.54,.14)
 box(g,wood,x,.48,z,2.44,.18,1)
 pad(g,c,x,.62,z,2.48,.34,1.14)
 pad(g,c,x,1.07,z+(seat?.45:-.45),2.48,seat?1.55:1.14,.39)
 for(let a of [-1,1]){
 pad(g,c,x+a*.6,1.18,z+(seat?.28:-.28),1.14,.82,.22)
 orb(g,cream,x+a*.6,1.21,z+(seat?.16:-.16),.084,.084,.04)
 if(!seat)pad(g,a===1?cream:lilac,x+a*.83,1.07,z,.55,.55,.21).rotation.z=a*.31
 }
 for(let i of [-1,1])orb(g,c,x+i*1.17,.82,z,.34,.55,1.18)
 if(seat)hit(g,'seat',0,x,1.74,z,2)
}
function table(g,x,z,w=2.4){
 solid(g,x,z,w,1.14,1.15);shadow(g,x,z,w*1.6,2)
 box(g,honey,x,.55,z,w-.16,1.1,1);pad(g,wood,x,1.09,z,w,.14,1.16);box(g,cream,x,.95,z,w-.06,.055,1.09)
 for(let j=-w/2+.24;j<w/2-.15;j+=.24)box(g,wood,x+j,.56,z+.5,.055,.87,.05)
}
function wall(g,door,to){
 const c=[0xf8dfcd,0xffead8,0xdcf1cf,0xd0bde2,0xffe6c8,0xecd9f3][room],trim=[lilac,sage,sage,0x896999,0xc18f70,lilac][room]
 for(const side of door?[-1,1]:[0]){
 const w=door?4.5:12,x=side*3.75
 box(g,c,x,2.6,-5.955,w,5.2,.09);solid(g,x,-6,w,.18,6)
 box(g,trim,x,.72,-5.88,w,1.44,.08)
 for(let i=0;i<w-.5;i+=.56)box(g,trim,x-w/2+i+.27,.72,-5.82,.035,1.35,.08)
 for(let j=0;j<Math.round(w/4);j++){
 const cx=x-w/2+(j+.5)*w/Math.round(w/4),u=w/Math.round(w/4)-.38
 for(const a of [-1,1]){
 box(g,cream,cx+a*u/2,3.14,-5.815,.043,2.73,.06)
 box(g,cream,cx,3.14+a*1.35,-5.815,u,.052,.06)
 }}
 for(let y of [.12,1.44,1.56,4.85])box(g,cream,x,y,-5.79,w,.14,.2)
 }
 if(door){
 box(g,c,0,4.65,-5.955,3,1.1,.09)
 for(let a of [-1,1])box(g,wood,a*1.49,1.4,-5.86,.19,2.8,.32)
 for(let j=0;j<=24;j++){let a=j*Math.PI/24,x=1.49*Math.cos(a),y=2.72+1.48*Math.sin(a)
 box(g,wood,x,y,-5.86,.18,.22,.31).rotation.z=a
 if(y<4.1)box(g,c,x,(4.1+y)/2,-5.955,.17,4.1-y,.09)}
 sign(g,to===5?'✦  ?  ✦':D.rooms[to],0,4.05,-5.61,3.45,.61,'rooms',to)
 }
}
function rug(c){
 cyl(base,c,0,.01,0,6.1,.02,5.2);cyl(base,cream,0,.022,0,5.65,.008,4.75);cyl(base,c,0,.029,0,5.52,.005,4.62)
 for(let i=0;i<24;i++)orb(base,cream,2.48*Math.sin(i*Math.PI/12),.032,2*Math.cos(i*Math.PI/12),.1,.01,.1)
}
const floorTex=texture(1024,1024,c=>{
 for(let i=0;i<24;i++)for(let j=-1;j<5;j++){
 const x=(j+i%3/3)*256,y=i*1024/24;c.fillStyle=['#edc69f','#efcaa8','#eac199','#f4ceaa'][(i*7+j+5)%4];c.fillRect(x,y,256,44)
 c.strokeStyle='#b3825844';c.strokeRect(x,y,256,43)
 for(let k=0;k<8;k++){c.fillStyle='#945b3511';c.fillRect(x+Math.random()*130,y+Math.random()*40,Math.random()*110,1)}
 }
})

const floorMat=new T.MeshLambertMaterial({map:floorTex})
const glowMap=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,'#fff9cded');g.addColorStop(.46,'#ffe4a77a');g.addColorStop(1,'#ffc07000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const warm=new T.MeshBasicMaterial({map:glowMap,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending})
function pool(g,x,y,z,w,h,floor=false){
 const n=mesh(g,flat,warm,x,y,z,w,h,1);if(floor)n.rotation.x=-Math.PI/2;return n
}
function grain(kind){
 const map=texture(256,256,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,256,256)
 c.fillStyle=kind===0?'#53242b06':'#4b304c18'
 for(let i=0;i<1900;i++)c.fillRect(Math.random()*256,Math.random()*256,kind===0?48:1,1)
 if(kind===1)for(let j=0;j<256;j+=5){c.fillRect(j,0,1,256);c.fillRect(0,j,256,1)}
 const g=c.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#57213725');g.addColorStop(.17,'#fff0');g.addColorStop(.65,'#fff0');g.addColorStop(1,'#37203540')
 c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 return new T.MeshLambertMaterial({map})
}
const lowBall=new T.SphereGeometry(.5,8,6),lowTube=new T.CylinderGeometry(.5,.5,1,12)
const finishes=[grain(0),grain(1),grain(2)]
const softBox=new T.BoxGeometry(1,1,1,4,4,4)
const attr=softBox.attributes.position
for(let i=0;i<attr.count;i++){
 const point=new T.Vector3().fromBufferAttribute(attr,i),core=point.clone().clampScalar(-.34,.34)
 core.add(point.sub(core).setLength(.16));attr.setXYZ(i,core.x,core.y,core.z)
}
softBox.computeVertexNormals()
const pad=(p,...args)=>mesh(p,softBox,...args)
export let screen,poster,houseLight,keyLight
let treasure,stageGlow,reveal=0
const specks=new T.BufferGeometry()
specks.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:54},()=>[Math.random()*10-5,Math.random()*4+.6,Math.random()*10-5]).flat(),3))
const dust=new T.Points(specks,new T.PointsMaterial({size:.038,color:0xfffce1,opacity:.72,transparent:true,depthWrite:false}))
scene.add(dust)
export function mood(t,dt,index,dim,reduced,quality,camera){
 houseLight.intensity=T.MathUtils.damp(houseLight.intensity,dim?.38:1.53,4,dt)
 keyLight.intensity=T.MathUtils.damp(keyLight.intensity,dim?.19:1.64,4,dt)
 floorMat.color.setScalar(dim?.39:1)
 dust.visible=!reduced&&quality>0&&!dim
 const [x,z]=centers[index]||centers[0]
 dust.position.set(x,.17*Math.sin(t*.64),z);dust.rotation.y=t*.019
 if(index===5){
 reveal=Math.min(1,reveal+dt*.78)
 treasure.scale.setScalar(reduced?1:.08+.92*(1-(1-reveal)**3))
 treasure.position.y=2+(reduced?0:.064*Math.sin(t*2))
 stageGlow.material.opacity=reduced?.58:reveal*(.62+.1*Math.sin(t*2))
 }else reveal=0
 // Reject adjoining rooms when their doorway is entirely behind the camera.
 camera.updateMatrixWorld()
 const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 rooms.forEach((r,i)=>{
 if(i===index||!walls[index]?.includes(i))return
 const [nx,nz]=centers[i]
 const center=new T.Vector3((nx+x)*.5,2.1,(nz+z)*.5)
 const portal=new T.Box3().setFromCenterAndSize(center,new T.Vector3(nx===x?3.4:.45,4.5,nz===z?3.4:.45))
 r.visible=view.intersectsBox(portal)||Math.abs(camera.position.x-nx)<6&&Math.abs(camera.position.z-nz)<6
 })
}

function reception(){
 table(base,0,-2.95,4.3)
 for(const a of [-1,1]){
 cyl(base,wood,a*1.73,1.49,-3.25,.082,.92,.082)
 pad(base,honey,a*1.95,.57,-2.42,.13,1.03,.15)
 pool(base,a*3.8,3.07,-5.7,4,3.7)
 for(let i=0;i<4;i++)orb(base,cream,a*(2.25+i*.75),4.78,-5.42,.13,.14,.13)
 }
 for(let j=0;j<3;j++)pad(base,[sage,cream,lilac][j],-1.22,1.21+j*.097,-2.67,.77,.09,.41).rotation.y=.09*j
 cyl(base,wood,1.04,1.21,-2.62,.47,.09,.47)
 orb(base,0xe3a451,1.04,1.28,-2.62,.39,.25,.39);cyl(base,wood,1.04,1.43,-2.62,.08,.12,.08)
 sign(base,D.title,0,2.12,-3.18,4.25,.96,'title')
 sign(base,D.directory,0,.72,-2.36,2.4,.46,'directory')
 hit(base,'directory',0,0,2.65,-2.42,2.25)
 for(const side of [-1,1]){
 for(let j=0;j<5;j++){
 const x=side*(2.08+.72*j),y=4.44-.39*Math.sin(j*.78)
 const tri=new T.ConeGeometry(.3,.59,3);mesh(base,tri,[pink,cream,lilac,sage,cream][j],x,y,-5.57,1,1,1).rotation.z=Math.PI
 box(base,wood,x,y+.3,-5.58,.78,.034,.036).rotation.z=-side*.31*Math.cos(j*.78)
 }
 for(let i=0;i<4;i++)bloom(base,side*(4.13+.29*i),1.64+.14*Math.sin(i*3.8),-3.79,i%2?pink:cream,.64)
}

 for(const j of [-1,1]){
 plant(base,j*4.57,-4.52,1.43);plant(base,j*4.83,4,1.15)
 bench(base,j*3.85,2.66,j===1?sage:pink)
 sign(base,(j<0?'← ':'')+D.rooms[j<0?1:2]+(j>0?' →':''),j*3.77,2.9,-5.67,3.7,.7,'rooms',j<0?1:2)
 }
 const g=group(base);g.rotation.y=Math.PI
 for(let a of [-1,1]){
 box(g,wood,a*.94,1.84,-5.69,1.85,3.68,.16);box(g,0xb5dbe2,a*.94,2.25,-5.59,1.54,2.27,.08);orb(g,honey,a*.24,1.26,-5.4,.16,.16,.22)
 }
}
function gallery(){
 const n=Math.min(8,D.photos.length)
 for(let i=0;i<n;i++){
 const g=group(base);g.rotation.y=i<4?Math.PI/2:Math.PI
 const x=((i%4)-(Math.min(4,D.photos.length-4*Math.floor(i/4))-1)/2)*2.74
 const h=i%2?2.18:2.58,cy=i%2?2.57:2.73
 pad(g,[wood,0x856a96,0x578879,honey][i%4],x,cy,-5.66,2.4,h,.21)
 box(g,cream,x,cy,-5.52,2.15,h-.22,.09)
 pool(g,x,3.41,-5.39,2.53,2.75)
 pool(g,x,.044,-4.7,2.6,2.2,true)
 box(g,wood,x,4.53,-5.48,.09,.09,.7)
 box(g,wood,x,1.1,-5.72,2.13,.46,.1)
 const map=texture(320,320,(c,w,h)=>{
 c.fillStyle=['#ded2ef','#f6c9c7','#bedaca'][i%3];c.fillRect(0,0,w,h);c.fillStyle='#fff6e2';c.beginPath();c.arc(229,80,37,0,7);c.fill()
 for(const [a,b,color] of [[60,141,'#9eafac'],[242,90,'#749d85']]){c.beginPath();c.ellipse(a,320,196,b,0,0,7);c.fillStyle=color;c.fill()}
 })
 let m=mesh(g,flat,new T.MeshBasicMaterial({map}),x,cy,-5.45,1.94,h-.44,1)
 sign(g,D.photos[i].title,x,1.1,-5.64,2,.36,'photos',i)
 cyl(g,cream,x,4.35,-5.2,.38,.36,.38);cyl(g,0xffdd87,x,4.16,-5.2,.32,.04,.32)
 hit(g,'photos',i,x,4,-5.24,2.35);pictures.push({m,i,h:h-.44})
 }
 bench(base,0,0,sage);plant(base,4,-4)
}
function garden(){
 for(let j=-1;j<=1;j++){
 pad(base,0x99c7cc,j*2.46,3.16,-5.76,2.28,2.58,.12)
 for(const a of [-1,0,1])box(base,cream,j*2.46+a*1.11,3.16,-5.64,.075,2.55,.12)
 box(base,cream,j*2.46,3.32,-5.64,2.32,.08,.12)
 pool(base,j*2.46,3.56,-5.5,3,3)
 }
 box(base,wood,0,1.78,-5.56,7.7,.16,.46)
 for(let i=-5;i<=5;i++)bloom(base,i*.66,2.04+.15*Math.sin(i),-5.4,i%2?pink:cream,.69)
 for(let i=0;i<Math.min(8,D.flowers.length);i++){
 const a=2*Math.PI*i/Math.min(8,D.flowers.length),x=Math.sin(a)*3.65,z=-Math.cos(a)*3.65
 const g=group(base,x,0,z);g.rotation.y=-a;plant(g,0,0,1,0,i)
 }
 for(const a of [-1,1])for(const b of [-1,1]){
 plant(base,4.6*a,4.5*b,1.5);plant(base,4.55*a,4.5*b,.8,2.75);cyl(base,wood,4.55*a,4.5,4.5*b,.04,2.9,.04)
 }
 bench(base,0,0,pink)
}
function cinema(){
 box(base,ink,0,2.6,-5.58,7.8,4.1,.36)
 box(base,cream,0,2.6,-5.37,7.4,3.75,.06)
 poster=sign(base,D.films[0]?.title||D.rooms[3],0,2.6,-5.3,6,1.24,'films',0)
 for(let j of [-1,1]){
 pad(base,0x75395d,0,4.75,-5.09,11,.53,.55)
 for(let k=0;k<9;k++)orb(base,cream,j*(.24+k*.53),4.6,-4.77,.085,.085,.085)
 for(let i=0;i<8;i++)cyl(base,i%2?0xa94f72:0xc75c86,j*(3.6+.26*i),2.45,-5.14,.41,4.9,.45)
 lamp(base,j*4,-3.5)
 }
 for(let z of [.1,3.2])for(let x of [-2.3,2.3])bench(base,x,z,0xc95d85,true)
 screen=mesh(base,flat,new T.MeshBasicMaterial({color:0xffffff}),0,2.6,-5.28,7.36,3.72,1)
 screen.visible=false
 screen.backing=mesh(base,flat,new T.MeshBasicMaterial({color:0x171121}),0,2.6,-5.31,7.38,3.73,1)
 screen.backing.visible=false
 hit(base,'films',0,0,3.75,-4.88,3)
}
function library(){
 for(let j of [-1,1]){
 const g=group(base,j*4.9,0,-3.25);g.rotation.y=-j*Math.PI/2
 box(g,wood,0,2,-.5,3.6,4,.26);solid(g,0,0,3.8,1.3,4)
 for(let k=0;k<5;k++){
 box(g,honey,0,.15+k*.79,0,3.85,.11,1)
 for(let n=0;n<12;n++){
 box(g,cream,-1.49+n*.27,.33+k*.79,.33,.17,.036,.017)
 box(g,[pink,cream,sage,lilac][(n+k)%4],-1.49+n*.27,.46+k*.79,0,.24,.54+(n%3)*.067,.64)}
 }
 bench(base,j*3,3.85,sage)
 }
 D.letters.slice(0,3).forEach((o,i)=>{
 let x=(i-1)*2.86,z=i===1?-3.9:-1.81
 table(base,x,z);lamp(base,x-.86,z,1.16)
 pool(base,x-.55,1.17,z,1.6,1,true)
 cyl(base,lilac,x+.84,1.36,z,.28,.39,.28)
 for(let j=0;j<4;j++)cyl(base,j%2?wood:sage,x+.78+j*.05,1.64,z,.027,.57,.027).rotation.z=.22-j*.16
 const g=group(base,x,1.58,z);g.rotation.x=-.33
 box(g,cream,0,0,0,1.22,.77,.07)
 for(let a of [-1,1])box(g,honey,a*.29,.17,.055,.74,.026,.02).rotation.z=a*.57
 orb(g,pink,0,-.03,.08,.24,.24,.12)
 sign(base,o.title,x,.66,z+.62,2,.43,'letters',i);hit(base,'letters',i,x,2.5,z,2.1)
 })
}
function secret(){
 cyl(base,cream,0,.65,0,2,1.3,2);solid(base,0,0,2,2,2.6);shadow(base,0,0,4,4)
 box(base,new T.MeshBasicMaterial({color:0xbdeaff,transparent:true,opacity:.18}),0,2,0,1.55,1.5,1.55)
 for(let j of [-1,1]){
 
 lamp(base,3*j,-3);plant(base,4*j,3,1.34)
 }
 treasure=group(base,0,2,0)
 for(const j of [-1,1])orb(treasure,pink,j*.23,0,0,.63,1,.56).rotation.z=-j*.63
 stageGlow=pool(base,0,2,-.98,4,4);stageGlow.material=warm.clone()
 for(let j=0;j<12;j++)bloom(base,1.2*Math.cos(j*.524),.29,1.2*Math.sin(j*.524),j%2?lilac:cream,.62)
 sign(base,D.secret,0,.89,1,2.3,.49,'secret');hit(base,'secret',0,0,3,0,2.8)
 for(let i=0;i<16;i++)bloom(base,4*Math.cos(i*.393),2.3+Math.sin(i*.393),-5.64,i%2?pink:cream,1)
}


const rooms=[],walls=[[4,1,-1,2],[3,-1,-1,0],[-1,0,-1,-1],[-1,-1,1,-1],[-1,-1,0,5],[-1,4,-1,-1]]
function batch(root){
 root.updateWorldMatrix(true,true)
 const map=new Map(),inv=root.matrixWorld.clone().invert()
 root.traverse(m=>{
 if(!m.isMesh||m.material.transparent||m.parent===treasure||moving.some(f=>f===m.parent||m.parent.parent===f)||m.geometry===flat)return
 if(!map.has(m.geometry))map.set(m.geometry,[])
 map.get(m.geometry).push(m)
 })
 for(const [geo,list]of map){
 if(list.length<3)continue
 const inst=new T.InstancedMesh(geo===ball?lowBall:geo===tube?lowTube:geo,finishes[geo===cube?0:geo===softBox?1:2],list.length)
 list.forEach((m,i)=>{inst.setMatrixAt(i,inv.clone().multiply(m.matrixWorld));inst.setColorAt(i,m.material.color);m.removeFromParent()})
 root.add(inst)
 }
}
export function build(){
 scene.background=new T.Color(0xffedd6)
 houseLight=new T.HemisphereLight(0xfff9f3,0xffdfed,1.53);scene.add(houseLight)
 const lamp=keyLight=new T.DirectionalLight(0xfff5dd,1.62);lamp.position.set(4,8,5);scene.add(lamp)
 for(room=0;room<6;room++){
 let [x,z]=centers[room];base=group(scene,x,0,z);rooms.push(base)
 mesh(base,flat,floorMat,0,0,0,12,12,1).rotation.x=-Math.PI/2
 box(base,cream,0,5.24,0,12,.1,12)
 for(let i=0;i<4;i++){
 const g=group(base);g.rotation.y=i*Math.PI/2
 wall(g,walls[room][i]>=0,walls[room][i])
 }
 rug([0xd2acda,0xebaea6,0xadd785,0xb481ab,0xdaa67b,0xe7b1bb][room])
 for(let a of [-1,1]){
 cyl(base,wood,3*a,4.88,0,.055,.64,.055)
 orb(base,0xffe7a8,3*a,4.43,0,.84,.56,.84)
 }
 ;[reception,gallery,garden,cinema,library,secret][room]()
 batch(base)
 }
}
export function nearby(index){
 rooms.forEach((g,i)=>g.visible=i===index||walls[index].includes(i))
 if(index===1)for(const entry of pictures){
 let {i,m}=entry,src=D.photos[i].src;if(!src||entry.done)continue;entry.done=true
 const img=new Image();img.onload=()=>{
 const scale=Math.min(768/img.width,768/img.height,1)
 const map=texture(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)),(c,w,h)=>c.drawImage(img,0,0,w,h))
 m.material.map.dispose();m.material.map=map;const fit=Math.min(1.94/img.width,entry.h/img.height);m.scale.set(img.width*fit,img.height*fit,1)
 };img.src=src
 }
}


