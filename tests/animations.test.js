import {syncRangedWeapon} from "../src/engine/state.js";
import {test} from "node:test";
import assert from "node:assert/strict";
import {SKILLS} from "../src/data/skills.js";
import {CLASSES} from "../src/data/characters.js";
import {pathArts} from "../src/data/paths.js";
import {createCharacter} from "../src/engine/state.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {effects} from "../src/animations/catalog.js";
import {draw} from "../src/animations/draw.js";
import {phases,play,toggle,controls} from "../src/animations/engine.js";
import {battleView} from "../src/ui/battle.js";
function setup(classId="necromancer",branch=null){
 const state=createCharacter({name:"Humanus",raceId:"undead",classId});
 state.player.level=4;state.player.branch=branch;syncRangedWeapon(state.player);
 state.player.knownSkills.push(...CLASSES[classId].unlock);
 beginCombat(state,"overseer");state.player.hp-=40;
 return state;
}
const act=(s,id)=>{
 assert.ok(performAction(s,id,()=>0).ok,id);
 return phases(s.battle.lastAction);
};
test("catálogo completo, coordenadas finitas e pixels em cada desenho",()=>{
 for(const id of [...Object.keys(SKILLS),"brace","potion","guardian","scout","overseer"])assert.ok(effects[id],id);
 for(const [id,fx] of Object.entries(effects)){
  let count=0;
  const ctx={save(){},restore(){},fillRect(...args){assert.ok(args.every(Number.isFinite));count++;}};
  for(const scale of [1,2])for(let i=1;i<=12;i++)draw(ctx,fx,{x:30,y:60},{x:145,y:70},i/12,16*scale);
  assert.ok(count>0,id);
 }
});
test("68 habilidades passam pelo motor com efeitos válidos e sem replay no HTML",()=>{
 const seen=new Set();
 for(const [id,c] of Object.entries(CLASSES))for(const branch of c.branches){
  for(const key of [...c.skills,...c.unlock,...pathArts(branch).map(a=>a.id)]){
   const s=setup(id,branch);seen.add(key);
   const queue=act(s,key);
   assert.equal(queue[0].fx,effects[key]);assert.ok(queue.every(p=>p.fx));
   const html=battleView(s);assert.ok(html.includes("fxSpeed"));assert.ok(!html.includes("damage-float"));
  }
 }
 assert.equal(seen.size,Object.keys(SKILLS).length);
});
test("alvo do inimigo, crítico, dano periódico e morte sem contra-ataque",()=>{
 const s=setup("necromancer","ruin");
 assert.equal(act(s,"raise")[1].source,"familiar");
 const q=act(s,"plague");assert.equal(q.at(-1).target,"familiar");assert.equal(q[2].amount,6);
 s.player.attributes.dex=1;s.battle.enemyHp=1;
 const end=act(s,"basic");assert.equal(end.length,1);assert.equal(end[0].amount,1);assert.ok(end[0].critical);
});
test("interrupção, escudo refletor, cura e preferências",()=>{
 assert.equal(act(setup("warrior"),"bash").length,1);
 const s=setup("warrior","vanguard");s.battle.turn=3;
 const queue=act(s,"bastion");assert.equal(queue[1].fx,effects.overseer);assert.equal(queue[2].fx,effects.reflect);
 assert.equal(act(setup(),"potion")[0].heal,40);
 toggle("fxSpeed");assert.match(controls(),/2×/);toggle("fxSpeed");assert.match(controls(),/off/);toggle("fxSpeed");
});
test("reprodução de turno em DOM simulado não afeta o estado",async()=>{
 const ctx={save(){},restore(){},clearRect(){},fillRect(){}};
 let frames=0;
 const el=()=>({getContext:()=>ctx,classList:{remove(){}},style:{},append(){},closest(){return this;},
  setAttribute(){},animate(){},getBoundingClientRect(){return {left:50,top:70,width:120,height:150}}});
 const arena={...el(),isConnected:true,clientWidth:800,clientHeight:400,querySelector:()=>arena};
 globalThis.document={createElement:()=>el(),hidden:false};
 globalThis.requestAnimationFrame=fn=>setImmediate(()=>fn(performance.now()+(++frames%2?100:2000)));
 globalThis.cancelAnimationFrame=clearImmediate;
 const s=setup();act(s,"raise");const snapshot=JSON.stringify(s);
 await play(arena,s.battle);
 assert.equal(JSON.stringify(s),snapshot);assert.ok(frames>=6);
});
