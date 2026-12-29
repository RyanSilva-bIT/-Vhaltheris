import {edition,version} from "../edition.js";
import {effects} from "./catalog.js";
import {draw} from "./draw.js";
import {cue,unlock} from "../audio/mixer.js";
import {SKILLS} from "../data/skills.js";
import {ASSETS} from "../data/assets.js";

const key=edition.animation;
const settings={speed:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:1};
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if([0,1,2].includes(saved?.speed))Object.assign(settings,{speed:saved.speed});
}catch{}
export function controls(){
 return `<div class="fx-options">
 <button data-action="fxSpeed" ${settings.speed?"":"data-disabled"} title="Alternar velocidade dos efeitos">Efeitos ${settings.speed?settings.speed+"×":"off"}</button>
 <button type="button" class="mix-open">Áudio</button></div>`;
}
export function toggle(action){
 if(action==="fxSpeed")settings.speed=({1:2,2:0,0:1})[settings.speed];

 try{localStorage.setItem(key,JSON.stringify(settings));}catch{}
}
export function phases(action){
 const v=action.visual,fx=effects[action.skillId]||effects.basic;
 const list=[{fx,source:"ally",target:fx.target,amount:v.direct,critical:v.critical,heal:v.heal,duration:630}];
 if(v.pet)list.push({fx:effects.pet,source:"familiar",target:"opponent",amount:v.pet,duration:290});
 if(v.tick)list.push({fx:effects[v.burn?"burn":"tick"],target:"opponent",amount:v.tick,duration:220});
 if(v.enemy)list.push({fx:effects[v.enemy],source:"opponent",target:v.target,amount:v.hit,block:action.blocked,duration:v.enemy==="enemy"?350:510});
 if(v.reflect)list.push({fx:effects.reflect,source:"ally",target:"opponent",amount:v.reflect,duration:280});
 return list;
}
function animate(el,frames,duration,fill="none"){
 return el?.animate?.(frames,{duration,fill,easing:"ease-out"});
}
function number(arena,pos,text,color,ms){
 const label=document.createElement("strong");
 label.className="fx-number";label.textContent=text;
 Object.assign(label.style,{left:pos.x+"px",top:pos.y+"px",color});
 arena.append(label);
 animate(label,[{transform:"translate(-50%,0)",opacity:1},{transform:"translate(-50%,-36px)",opacity:0}],ms,"forwards");
}
export async function play(root,battle,hero){
 const action=battle.lastAction,arena=root.querySelector(".battle-arena");
 if(!arena||!action?.visual)return;
 const speed=settings.speed;
 if(typeof window!=="undefined")unlock();
 if(!speed){
  cue(action.skillId,hero);
  if(action.visual.enemy)cue(action.visual.enemy,hero,2);
  return;
 }
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
 if(!ctx)return;
 canvas.className="fx-layer";canvas.setAttribute("aria-hidden","true");arena.append(canvas);
 const floor=arena.querySelector(".arena-floor");
 const sprite=id=>floor.querySelector("."+id+" .unit-sprite");
 const actionName=SKILLS[action.skillId]?.name||(action.skillId==="brace"?"Defender":"Poção de Vida");
 const status=arena.querySelector(".battle-scene-footer > div");
 if(status)status.textContent=actionName;
 const pet=battle.summon;
 if(pet&&effects[action.skillId]?.target==="familiar"){
  let img=sprite("familiar");
  if(!img){
   const slot=document.createElement("div");slot.className="unit familiar fx-pet";
   img=document.createElement("img");img.className="unit-sprite";slot.append(img);
   floor.insertBefore(slot,floor.querySelector(".opponent"));
  }
  img.src=ASSETS.sprites[pet.sprite];img.closest(".unit").classList.remove("fallen");
  animate(img,[{opacity:0,clipPath:"inset(100% 0 0 0)"},{opacity:1,clipPath:"inset(0)"}],590/speed);
 }
 const scale=arena.clientWidth<500?2:3;
 canvas.width=Math.round(arena.clientWidth/scale);canvas.height=Math.round(arena.clientHeight/scale);
 const box=arena.getBoundingClientRect();
 function center(id){
  const r=sprite(id)?.getBoundingClientRect();
  return r?{x:r.left-box.left+r.width/2,y:r.top-box.top+r.height*.54}:{x:box.width/2,y:box.height/2};
 }
 const at=pos=>({x:pos.x/scale,y:pos.y/scale});
 const radius=Math.min(58,box.width*.105,box.height*.15)/scale;
 const run=(ms,fn)=>new Promise((resolve,reject)=>{
  const start=performance.now();
  const stop=()=>{clearTimeout(timer);cancelAnimationFrame(frame);resolve();};
  let frame;
  const timer=setTimeout(stop,ms+180);
  function paint(now){
   try{
    const t=Math.min(1,Math.max(0,(now-start)/ms));fn(t);
    if(t<1)frame=requestAnimationFrame(paint);else stop();
   }catch(err){stop();console.warn(err);}
  }
  frame=requestAnimationFrame(paint);
 });
 const queue=phases(action);
 const rate=speed*Math.max(1,queue.reduce((sum,p)=>sum+p.duration,0)/1230);
 for(const phase of queue){
  if(document.hidden||!arena.isConnected)break;
  const {fx,source,target,amount,heal,critical,block}=phase;
  const src=center(source||target),dest=center(target),ms=phase.duration/rate;
  const id=phase===queue[0]?action.skillId:Object.keys(effects).find(k=>effects[k]===fx);
  if(id)cue(id,hero,speed);
  if(source&&source!==target){
   const shift=Math.sign(dest.x-src.x)*Math.min(42,Math.abs(dest.x-src.x)*.18);
   animate(sprite(source),[{translate:"0px"},{translate:shift+"px",offset:.42},{translate:"0px"}],ms);
  }
  let impact=false;
  await run(ms,t=>{
   ctx.clearRect(0,0,canvas.width,canvas.height);
   draw(ctx,fx,at(src),at(dest),t,radius);
   if(t<.56||impact)return;
   impact=true;
   const hold=550/speed;
   if(amount||block||source==="opponent"){
    const text=amount?(critical?"CRÍTICO ":"")+"−"+amount:block?"Bloqueio":"Esquiva";
    number(arena,{x:dest.x,y:dest.y-(phase.source==="familiar"?22:phase.fx===effects.tick||phase.fx===effects.burn?40:0)},text,critical?"#ffd666":amount?"#ffb3a5":"#a8e4ff",hold);
    if(amount)animate(sprite(target),[{filter:"brightness(2)",translate:"5px"},{translate:"-3px"},{filter:"brightness(1)",translate:"0px"}],170/speed);
    if(critical||fx.shape==="slam")animate(floor,[{translate:"-3px"},{translate:"3px"},{translate:"0px"}],140/speed);
   }
   if(heal)number(arena,center("ally"),"+"+heal,"#8fffc1",hold);
  });
 }
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const fallen=[battle.enemyHp<=0&&"opponent",battle.status==="lost"&&"ally",((pet&&pet.hp<=0)||(!pet&&sprite("familiar")))&&"familiar"].filter(Boolean);
 for(const id of fallen)animate(sprite(id),[{opacity:1},{opacity:0,filter:"grayscale(1)",translate:"0 12px"}],260/speed,"forwards");
 await run((fallen.length?270:135)/speed,()=>{});
}
