import {edition} from "../src/edition.js";
import {test} from "node:test";
import assert from "node:assert/strict";
import {rankAt,points,xpNeeded} from "../src/data/balance.js";
import {loadGame,createCharacter,getStats,SAVE_KEY} from "../src/engine/state.js";
import {allocate} from "../src/engine/attributes.js";
import {awardXp} from "../src/engine/progression.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {craftItem} from "../src/engine/economy.js";
import {battleView} from "../src/ui/battle.js";
import {shell} from "../src/ui/components.js";
import * as views from "../src/ui/views.js";
const make=()=>createCharacter({name:"Ryan",raceId:"human",classId:"necromancer"});
function portal(){
 const s=make();s.campaignStage=2;
 assert.ok(beginCombat(s,"guardian"));return s;
}
test("fronteiras de todos os ranks e promoção por experiência",()=>{
 assert.deepEqual([1,20,21,40,41,60,61,80,81,100,101,150].map(rankAt),[..."EEDDCCBBAASS"]);
 const p=make().player;p.level=20;awardXp(p,xpNeeded(20));assert.equal(p.rank,"D");
});
test("matar Vigia sem subir de nível mantém E",()=>{
 const s=make();s.player.level=15;s.campaignStage=2;
 assert.ok(beginCombat(s,"overseer"));
 s.battle.enemyHp=1;performAction(s,"basic");
 assert.equal(s.battle.status,"won");assert.equal(s.player.rank,"E");
});
test("migra save 0.2, guarda backup e preserva itens",()=>{
 const s=portal();s.version=1;s.player.rank="D";s.player.level=5;delete s.player.attributes;
 const data={[SAVE_KEY]:JSON.stringify(s)};
 const n=loadGame({getItem:k=>data[k],setItem:(k,v)=>data[k]=v});
 assert.equal(n.battle,null);assert.equal(n.player.rank,"E");assert.equal(points(n.player),8);
 assert.deepEqual(n.player.inventory,s.player.inventory);assert.equal(data[edition.backup],data[SAVE_KEY]);
});
test("recarga não gasta turno nem mana em tentativa inválida",()=>{
 const s=portal();performAction(s,"shadow");const snapshot=JSON.stringify(s);
 assert.equal(performAction(s,"shadow").ok,false);assert.equal(snapshot,JSON.stringify(s));
 assert.match(battleView(s),/Recarga · 1 turno/);
 performAction(s,"basic");assert.match(battleView(s),/Martelo da cripta/);
 assert.ok(performAction(s,"shadow").ok);
});
test("defesa mitiga golpe anunciado",()=>{
 const s=portal();s.battle.turn=3;performAction(s,"brace",()=>0);
 assert.equal(s.battle.lastAction.blocked,37);
});
test("limite de pontos, redistribuição e bloqueio em combate",()=>{
 const s=make(),p=s.player;awardXp(p,100);const hp=getStats(p).hp;
 for(const id of ["vit","int"])assert.ok(allocate(s,id).ok);
 assert.equal(getStats(p).hp,hp+6);assert.equal(points(p),0);assert.ok(!allocate(s,"str").ok);
 p.inventory.etherE=2;assert.ok(allocate(s,"reset").ok);assert.equal(points(p),2);
 s.campaignStage=1;beginCombat(s,"guardian");assert.ok(!allocate(s,"vit").ok);
});
test("selo exige ouro e materiais sem consumir em caso de falha",()=>{
 const s=make(),p=s.player;Object.assign(p.inventory,{bone:6,core:2,etherD:5});
 p.profession.smithing.level=2;assert.ok(!craftItem(s,"sealRecipe").ok);
 p.gold=120;assert.ok(craftItem(s,"sealRecipe").ok);assert.equal(p.gold,0);assert.equal(p.inventory.seal,1);
});
test("renderiza todas as abas e exibe custos, atributos e previsão",()=>{
 const s=portal(),ui={selectedRecipe:"sealRecipe"};
 for(const render of [...Object.values(views),battleView]){
  const html=shell(s,render(s,ui));assert.ok(html.includes("ALPHA 0.6"));assert.doesNotMatch(html,/NaN|undefined/);
 }
 assert.match(views.craftView(s,ui),/50 \/ 120/);
 assert.match(views.skillsView(s,ui),/Inteligência/);
});
test("necromante morto-vivo pode perder a primeira defesa e se recuperar na segunda",()=>{
 for(const roll of [0,0.999]){
  const s=createCharacter({name:"Humanus",classId:"necromancer",raceId:"undead"});
  s.campaignStage=1;beginCombat(s,"guardian");
  for(const id of ["raise","curse","shadow","basic","shadow","brace","shadow"]){
   assert.ok(performAction(s,id,()=>roll).ok);
  }
  assert.equal(s.battle.status,"won");
  assert.equal(s.player.inventory.potion,3);
 }
});
