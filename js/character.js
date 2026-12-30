import {T,scene,group,orb,cyl,mesh,shadow,cream,lilac,pink} from './world.js'
export const player=group(scene,0,0,.68)
const body=group(player),head=group(body,0,1.46,0),hair=0x271f31,skin=0xffcfad,arms=[],legs=[],eyes=[],buns=[],knees=[],elbows=[]
shadow(player,0,0,1.58,1.12)
orb(head,hair,0,0,-.08,1.23,1.16,1.14)
orb(head,skin,0,-.05,.075,1.11,.99,1.04)
for(let a of [-1,1]){
 buns.push(orb(head,hair,a*.49,.29,-.29,.47,.47,.45))
 orb(head,hair,a*.51,-.13,.05,.23,.7,.61)
 orb(head,hair,a*.26,.306,.346,.64,.4,.35).rotation.z=-a*.46
 const eye=group(head,a*.204,-.07,.559);eyes.push(eye)
 orb(eye,hair,0,0,0,.101,.169,.068)
 orb(eye,0xffffff,-.012,.032,.033,.036,.044,.017)
 orb(head,0xfa8e90,a*.326,-.17,.485,.132,.06,.05)
 let arm=group(body,a*.258,.91,0);arms.push(arm)
 orb(arm,cream,0,-.09,0,.2,.285,.22)
 let elbow=group(arm,0,-.183,0);elbows.push(elbow)
 orb(elbow,cream,0,-.05,0,.176,.21,.19);orb(elbow,skin,0,-.166,0,.17,.18,.17)
 let leg=group(body,a*.14,.49,0);legs.push(leg)
 cyl(leg,cream,0,-.1,0,.16,.215,.16)
 let knee=group(leg,0,-.19,0);knees.push(knee)
 orb(knee,cream,0,0,0,.164,.16,.16)
 cyl(knee,cream,0,-.11,0,.16,.22,.16);orb(knee,0x68425b,0,-.21,.052,.22,.19,.33)
 orb(head,lilac,a*.115,.08,-.622,.34,.215,.12).rotation.z=a*.36
}
orb(head,pink,0,.08,-.68,.14,.14,.1)
for(let i=0;i<5;i++)orb(head,cream,.425+.085*Math.sin(i*1.257),.24+.085*Math.cos(i*1.257),.453,.11,.12,.08)
orb(head,0xffb136,.425,.24,.506,.1,.1,.07)
const smile=mesh(head,new T.TorusGeometry(.064,.011,6,12,Math.PI),hair,0,-.153,.585,1,.67,1);smile.rotation.z=Math.PI
orb(body,lilac,0,.75,0,.61,.69,.49)
const skirt=group(body);mesh(skirt,new T.CylinderGeometry(.23,.39,.33,22),lilac,0,.55,0,1,1,1)
cyl(skirt,cream,0,.395,0,.785,.056,.785)
orb(body,cream,0,.963,.11,.58,.13,.38)
orb(body,pink,0,.86,.237,.12,.12,.09)
let phase=0,sit=0,wave=0,walk=0,last=0
export function greet(){wave=2}
export function animate(dt,t,v,seat,reduce,step){
 sit=T.MathUtils.damp(sit,seat?1:0,10,dt)
 walk=T.MathUtils.damp(walk,Math.min(v/3,1),16,dt)
 const run=T.MathUtils.smoothstep(v,2.95,5.35);phase+=dt*(4.68-run*1.22)*v
 if(Math.floor(phase/Math.PI)!==last&&v>.6){last=Math.floor(phase/Math.PI);step()}
 body.position.y=.365*sit+(reduce?0:.012*Math.sin(t*3)+.048*walk*Math.abs(Math.sin(phase)))
 head.rotation.z=reduce?0:.046*Math.sin(t*2)
 wave=Math.max(0,wave-dt)
 const bounce=Math.sin(phase*2)*walk
 const blink=reduce?1:1-.95*Math.max(0,1-Math.abs((t%4.13)-.22)*10)
 smile.scale.y=.67+Math.min(1,wave)*.35+.12*walk
 head.rotation.x=reduce?0:.038*bounce-.075*Math.min(1,wave)
 skirt.rotation.z=reduce?0:Math.sin(phase)*.064*walk
 body.rotation.x=.12*run
 for(let i=0;i<2;i++){
 const a=i?1:-1,cycle=a*Math.sin(phase),lift=Math.max(0,a*Math.cos(phase)),swing=walk*cycle*(.66+.24*run)
 eyes[i].scale.y=blink
 buns[i].position.y=.29+(reduce?0:.023*bounce)
 const bend=walk*(.09+lift*(.74+.27*run))
 legs[i].rotation.x=-swing-bend*.51-1.46*sit
 knees[i].rotation.x=bend+1.41*sit
 arms[i].rotation.x=swing-.68*sit
 elbows[i].rotation.x=-.16-.57*run-.33*sit
 arms[i].rotation.z=a*(.17+(i?Math.min(1,wave*4,(2-wave)*4)*(2.15+.36*Math.sin(t*12)):0))
 }
}

