import {test} from "node:test";
import assert from "node:assert/strict";
import {CLASSES,BRANCHES,RACES} from "../src/data/characters.js";
import {activeArts,pathArts,PATH_SKILLS} from "../src/data/paths.js";
import {createCharacter,getStats,saveGame,loadGame} from "../src/engine/state.js";
import {setBranch,awardXp,xpNeeded} from "../src/engine/progression.js";
import {beginCombat,performAction,leaveBattle} from "../src/engine/combat.js";
import {skillsView} from "../src/ui/views.js";
import {battleView} from "../src/ui/battle.js";
function build(branch,level=4,raceId="undead"){
 const classId=Object.keys(CLASSES).find(id=>CLASSES[id].branches.includes(branch));
 const s=createCharacter({name:"Hero",raceId,classId});
 s.player.level=level;
 assert.ok(setBranch(s,branch).ok);
 beginCombat(s,"overseer");
 return s;
}
function cast(s,id){
 const a=performAction(s,id,()=>0);
 assert.ok(a.ok,id+" "+a.message);return s.battle.lastAction;
}
test("16 ramos × 6 raças × 2 técnicas em combate e no grimório",()=>{
 assert.equal(Object.keys(PATH_SKILLS).length,32);
 for(const branch in BRANCHES)for(const race in RACES){
  assert.equal(pathArts(branch).length,2);
  for(const k of pathArts(branch)){
   const s=build(branch,4,race),p=s.player;
   assert.ok(skillsView(s,{selectedSkill:k.id}).includes(k.description));
   assert.ok(battleView(s).includes(k.name));
   p.hp-=40;p.mana-=25;
   cast(s,k.id);
   assert.equal(p.mastery[k.id],1);assert.equal(s.battle.wait[k.id],k.cd);
   assert.equal(performAction(s,k.id).ok,false);
   assert.ok(Number.isFinite(p.hp+p.mana+s.battle.enemyHp));
  }
 }
});
test("nível, custo e maestria na troca de ramo e no save",()=>{
 const s=build("ruin",2),p=s.player;
 assert.deepEqual(activeArts(p),["plague"]);
 for(const id of ["rupture","marshal","brand"])assert.equal(performAction(s,id).ok,false);
 cast(s,"plague");
 assert.ok(!setBranch(s,"soul").ok);
 leaveBattle(s);awardXp(p,xpNeeded(2)+xpNeeded(3));
 assert.ok(activeArts(p).includes("rupture"));
 p.inventory.etherE=4;
 assert.ok(setBranch(s,"soul").ok);assert.ok(!activeArts(p).includes("plague"));
 assert.ok(setBranch(s,"ruin").ok);assert.ok(!p.inventory.etherE);
 const m=new Map();saveGame(s,{setItem:(k,v)=>m.set(k,v)});
 const fresh=loadGame({getItem:k=>m.get(k)});
 assert.equal(fresh.player.mastery.plague,1);assert.deepEqual(activeArts(fresh.player),["plague","rupture"]);
});
test("necromante · guarda, comando, maldição e drenagem",()=>{
 const s=build("sovereign");cast(s,"marshal");const pet=s.battle.summon;
 const d=cast(s,"legion").damage;
 assert.equal(d,16+getStats(s.player).attack+getStats(s.player).magic-7+2*pet.attack+pet.attack-7);
 const r=build("ruin");cast(r,"plague");assert.equal(r.battle.dot.ticks,2);
 cast(r,"rupture");assert.equal(r.battle.curse,0);assert.equal(r.battle.dot.ticks,1);
 const u=build("soul");u.player.hp=40;u.player.mana=40;
 assert.equal(cast(u,"siphon").damage,12+getStats(u.player).attack+getStats(u.player).magic-7+14);
 cast(u,"vessel");assert.equal(u.player.mana,51);
});
test("guerreiro · reflexo, defesa, custo de PV e fúria",()=>{
 const s=build("vanguard");s.battle.turn=3;const a=cast(s,"bastion");
 assert.equal(a.damage,Math.floor(a.blocked/2));assert.equal(a.received,0);
 assert.equal(cast(s,"ram").received,0);
 const r=build("berserker");r.player.hp=10;
 assert.equal(performAction(r,"bloodaxe").ok,false);assert.equal(r.battle.turn,1);
 r.player.hp=70;assert.ok(cast(r,"bloodaxe").damage>50);assert.ok(cast(r,"lastFang").damage>45);
});
test("sacerdote · fonte, reserva e marca",()=>{
 const s=build("oracle");s.player.mana=40;s.player.hp=60;cast(s,"spring");assert.equal(s.player.mana,62);
 assert.equal(cast(s,"dawn").damage,16+getStats(s.player).attack-7+8);
 const i=build("inquisitor");cast(i,"brand");assert.equal(cast(i,"verdict").received,0);
});
test("bruxo · sacrifício e pulsos",()=>{
 const p=build("pact");cast(p,"imp");cast(p,"tithe");cast(p,"offering");
 assert.equal(p.battle.summon,null);assert.equal(p.battle.wait.imp,0);
 const c=build("chaos");cast(c,"cinder");assert.equal(c.battle.dot.ticks,2);
 assert.equal(cast(c,"flare").damage,22+getStats(c.player).attack+getStats(c.player).magic-7+36);
 assert.equal(c.battle.dot,null);
});
test("xamã · espírito, vento e interrupção",()=>{
 const s=build("ancestral");cast(s,"spirit");s.battle.summon.hp=1;
 cast(s,"grove");assert.ok(s.battle.summon.hp>0);const m=s.player.mana;
 assert.equal(cast(s,"echo").received,0);assert.equal(s.player.mana,m+1);
 const t=build("tempest");t.battle.wait.earthbind=3;cast(t,"gale");assert.equal(t.battle.wait.earthbind,1);
 t.battle.turn=3;assert.equal(cast(t,"thunder").received,0);
});
test("arqueiro · execução, controle e contraflecha",()=>{
 const h=build("hunter");assert.equal(cast(h,"mark").damage,Math.round(1.5*(15+getStats(h.player).attack)));
 h.battle.enemyHp=125;assert.ok(cast(h,"killshot").damage>=80);
 const r=build("ranger");r.battle.wait.dodge=2;cast(r,"trip");assert.equal(r.battle.wait.dodge,0);
 r.battle.turn=3;r.player.hp=50;assert.equal(cast(r,"riposte").received,0);assert.equal(r.player.hp,65);
});
