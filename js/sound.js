// Short filtered noise bursts and resonances, no external recordings.
let ctx,master,grain
export function enable(level){
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);volume(level)
 grain=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let data=grain.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 air.buffer=grain;air.loop=true;filter.frequency.value=415;gain.gain.value=.038
 air.connect(filter).connect(gain).connect(master);air.start()
}
export function volume(v){if(master)master.gain.setTargetAtTime(v,ctx.currentTime,.04)}
export function sound(hz,duration=.08){
 if(!ctx||!master.gain.value)return
 const at=ctx.currentTime,jitter=.94+.13*Math.random()
 function voice(freq,amp,length,delay,noise=false){
 const src=noise?ctx.createBufferSource():ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=at+delay
 f.frequency.value=freq*jitter
 if(noise)src.buffer=grain
 else{src.frequency.value=freq*jitter;src.frequency.exponentialRampToValueAtTime(freq*.79,t+length);f.frequency.value=1800}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(f).connect(g).connect(master);src.start(t);src.stop(t+length)
 }
 if(hz===135){voice(104,.12,.094,0);voice(930,.63,.12,.009,true);voice(1450,.18,.068,.041,true)}
 else if(hz===360){voice(512,.38,.32,0,true);voice(179,.049,.22,.02);voice(111,.092,.14,.19)}
 else if(hz===200){voice(650,.64,.28,0,true);voice(123,.086,.18,.06)}
 else {voice(780,.067,.19,0);voice(1130,.035,.14,.034)}
}
