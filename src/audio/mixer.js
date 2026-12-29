import {edition,version} from "../edition.js";
import {asset} from "../runtime.js";
import {music,ambient,scene,soundId} from "./catalog.js";
const key=edition.audio;
const volumes={music:35,ambient:21,sfx:65};
let muted=false,ctx,master,enabled=false,current=["veil","rain"],panel;
const groups={},playing={},cache=new Map();
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved){
  for(const k in volumes)if(Number.isFinite(saved[k]))volumes[k]=Math.max(0,Math.min(100,saved[k]));
  muted=!!saved.muted;
 }
}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify({...volumes,muted}));}catch{}
}
const url=(group,id)=>asset("assets/audio/"+group+"/"+id+".mp3");
function update(){
 if(!ctx)return;
 const now=ctx.currentTime;
 master.gain.setTargetAtTime(muted?0:.84,now,.018);
 for(const k in volumes)groups[k].gain.setTargetAtTime(volumes[k]/100,now,.035);
}
function get(group,id){
 const path=url(group,id);
 if(!cache.has(path)){
  const request=fetch(path).then(r=>{
   if(!r.ok)throw Error("Arquivo de áudio ausente: "+id);
   return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data)).catch(e=>{
   cache.delete(path);console.warn(e);return null;
  });
  cache.set(path,request);
 }
 return cache.get(path);
}
async function loop(group,id){
 if(!ctx||!enabled||playing[group]?.wanted===id)return;
 const slot=playing[group]??={};
 slot.wanted=id;
 const token=slot.token=Symbol();
 if(slot.src&&slot.id===id)return;
 const buffer=id?await get(group,id):null;
 if(token!==slot.token)return;
 if(id&&!buffer){slot.wanted=null;return;}
 const now=ctx.currentTime;
 if(slot.src){
  const old=slot.fade.gain;
  old.cancelScheduledValues(now);old.setValueAtTime(old.value,now);
  old.linearRampToValueAtTime(0,now+.85);slot.src.stop(now+.9);slot.src=null;
 }
 if(!buffer)return;
 const src=ctx.createBufferSource(),fade=ctx.createGain();
 src.buffer=buffer;src.loop=true;
 fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(1,now+.85);
 src.connect(fade).connect(groups[group]);src.start(now);
 Object.assign(slot,{src,fade,id});
}
function sync(){
 if(!ctx||!enabled)return;
 loop("music",current[0]);loop("ambient",current[1]);
}
export function unlock(){
 if(typeof AudioContext==="undefined")return;
 try{
  if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
   for(const k in volumes){groups[k]=ctx.createGain();groups[k].connect(master);}
   update();
  }
  if(ctx.state!=="running")ctx.resume().catch(()=>{});
  enabled=true;sync();
 }catch(e){console.warn("Áudio indisponível",e);}
}
export function prime(ids,hero){
 if(!ctx||muted)return;
 for(const id of new Set(ids))get("sfx",soundId(id,hero));
}
export async function cue(id,hero,rate=1){
 if(!ctx||muted||!volumes.sfx)return;
 const start=performance.now();
 const buffer=await get("sfx",soundId(id,hero));
 if(!buffer||muted||performance.now()-start>700||document.hidden)return;
 const src=ctx.createBufferSource();src.buffer=buffer;
 src.playbackRate.value=rate>1?1.22:1;src.connect(groups.sfx);src.start();
}
export function setScene(s){
 current=scene(s);sync();refresh();
}
export function refresh(){
 if(!panel)return;
 panel.querySelector("[data-now]").textContent=current[0]?music[current[0]]+" · "+ambient[current[1]]:"Prévia de habilidades";
 panel.querySelector("[data-mute]").textContent=muted?"Ativar áudio":"Silenciar tudo";
 document.querySelectorAll(".mix-open").forEach(el=>el.textContent=muted?"Som off":"Áudio");
}
export function openMixer(){
 unlock();refresh();if(panel&&!panel.open)panel.showModal();
}
export function initMixer(preview=false){
 if(preview)current=[null,null];
 panel=document.createElement("dialog");
 panel.className="mix-dialog";panel.setAttribute("aria-label","Configurações de áudio");
 const labels={music:"Música",ambient:"Ambiente",sfx:"Habilidades e impactos"};
 panel.innerHTML=`<form method="dialog"><button aria-label="Fechar">×</button><h2>Áudio</h2></form>
 <p data-now></p>${Object.keys(labels).filter(k=>!preview||k==="sfx").map(k=>
 `<label>${labels[k]} <output>${volumes[k]}%</output><input type="range" min="0" max="100" value="${volumes[k]}" data-group="${k}"></label>`).join("")}
 <div><button type="button" data-mute></button><button type="button" data-test>Testar efeito</button></div>`;
 document.body.append(panel);
 panel.oninput=e=>{
  const k=e.target.dataset.group;if(!Object.hasOwn(volumes,k))return;
  volumes[k]=Number(e.target.value);e.target.parentElement.querySelector("output").value=volumes[k]+"%";update();save();
 };
 panel.querySelector("[data-mute]").onclick=()=>{muted=!muted;update();refresh();save();};
 panel.querySelector("[data-test]").onclick=()=>{muted=false;update();refresh();save();cue("shadow");};
 document.addEventListener("click",e=>{if(e.target.closest(".mix-open"))openMixer();});
 for(const event of ["pointerdown","keydown","click"])document.addEventListener(event,unlock,{once:true,capture:true});
 document.addEventListener("visibilitychange",()=>{
  if(!ctx)return;
  if(document.hidden)ctx.suspend().catch(()=>{});
  else if(enabled)ctx.resume().catch(()=>{});
 });
 refresh();
}
