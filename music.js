'use strict';
// "Сонная орбита" — 16 bars at 96 BPM. Wrap note tails across the loop boundary.
async function composeOrbit(){
 const rate=22050,step=.3125,len=rate*40;
 const out=new Float32Array(len);
 function voice(at,pitch,beats,level,kind){
  const pos=Math.round(at*step*rate),n=Math.round(beats*step*rate);
  const omega=2*Math.PI*440*2**((pitch-69)/12)/rate;
  const attack=rate*(kind===0?.04:.012);
  for(let i=0;i<n;i++){
   const t=i/n,phase=omega*i;
   const wave=Math.sin(phase)+(kind===1?.18*Math.sin(3*phase):kind===2?.32*Math.sin(2*phase):.13*Math.sin(2*phase));
   const env=Math.min(1,i/attack)*(1-t)**(kind===2?3:1.55);
   out[(pos+i)%len]+=level*wave*env
  }
 }
 const chords=[
 [38,57,61,64,66],[33,57,61,64,71],[35,54,59,62,69],[31,55,59,62,66],
 [38,57,61,64,66],[42,57,61,64,69],[31,55,59,62,69],[33,57,61,64,71],
 [35,54,59,62,69],[42,57,61,64,69],[31,55,59,62,66],[38,57,61,64,66],
 [40,55,59,62,66],[35,54,59,62,69],[31,55,59,62,66],[33,57,61,64,71]];
 const theme=[
 [78,0,81,0,0,76,74,0],[73,0,0,0,71,0,73,0],
 [74,0,78,0,81,0,83,0],[81,0,0,78,0,0,0,0],
 [78,0,81,0,85,0,81,0],[76,0,0,73,0,0,74,76],
 [79,0,78,0,74,0,71,0],[73,0,0,0,0,0,0,0],
 [71,0,74,78,0,0,81,0],[78,0,0,76,0,0,73,0],
 [74,0,79,0,83,0,81,0],[78,0,0,0,76,0,74,0],
 [71,0,76,0,79,0,78,0],[74,0,0,71,0,0,69,0],
 [71,0,74,0,78,0,79,0],[76,0,0,0,73,0,0,0]];
 for(const [bar,[bass,...notes]] of chords.entries()){
  await new Promise(resolve=>setTimeout(resolve,12));
  const start=bar*8;
  voice(start,bass,6,.019,0);voice(start+5,bass+12,3,.009,0);
  [0,2,1,3].forEach((j,i)=>voice(start+i*2+.035,notes[j],3.7,.010,2));
  theme[bar].forEach((key,i)=>{
   if(!key)return;
   voice(start+i,key,2.8,.015,1);voice(start+i+1.5,key,2.5,.0038,2)
  })
 }
 return out
}
let pcm=null;
composeOrbit().then(samples=>{pcm=samples;syncMusic()});
let musicEnabled=true,track=null,current=null,offset=0;
try{musicEnabled=localStorage.getItem('moonhop-music')!=='0'}catch{}
function syncMusic(){
 const play=sound&&musicEnabled&&!mute&&state==='playing'&&!document.hidden;
 if(!play&&current){
  const {source,gain,start}=current,now=sound.currentTime;
  offset=state==='pause'||state==='playing'?(offset+now-start)%track.duration:0;
  gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.018);
  source.stop(now+.12);current=null
 }
 if(state==='menu'||state==='end')offset=0;
 if(!play||current||(!pcm&&!track))return;
 if(!track){track=sound.createBuffer(1,pcm.length,22050);track.getChannelData(0).set(pcm);pcm=null}
 const source=sound.createBufferSource(),gain=sound.createGain(),start=sound.currentTime;
 source.buffer=track;source.loop=true;
 source.connect(gain);gain.connect(sound.destination);
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.77,start+.18);
 source.start(start,offset);current={source,gain,start}
}
function toggleMusic(){
 musicEnabled=!musicEnabled;
 try{localStorage.setItem('moonhop-music',musicEnabled?'1':'0')}catch{}
 syncMusic()
}
