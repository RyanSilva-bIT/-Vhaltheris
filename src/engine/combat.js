import { SKILLS } from "../data/skills.js";
import { ITEMS } from "../data/items.js";
import { ENEMIES, PORTALS } from "../data/world.js";
import { getStats, fullRecovery, clamp, addItem, removeItem, logEvent } from "./state.js";
import { awardXp } from "./progression.js";
import { rollLoot } from "./economy.js";

export function portalStatus(state,portal){
  if(portal.planned)return {ready:false,reason:"Conteúdo futuro"};
  if(state.campaignStage<portal.requiredStage)return {ready:false,reason:"Avance na campanha"};
  if(state.player.level<portal.level)return {ready:false,reason:"Requer nível "+portal.level};
  return {ready:true,reason:"Disponível"};
}
export function beginCombat(state,enemyId,source="campaign",portalId=null){
  if(state.battle?.status==="active")return false;
  const e=ENEMIES[enemyId];if(!e)return false;
  fullRecovery(state.player);state.report=null;state.tab="battle";
  state.battle={source,portalId,enemyId,enemyHp:e.hp,turn:1,curse:0,guard:0,summon:null,status:"active",logs:[{text:"Você encontra "+e.name+". Prepare-se!",kind:"note"}],lastAction:null};
  return true;
}
export function enterPortal(state,id){
  const p=PORTALS.find(x=>x.id===id);
  if(!p)return {ok:false,message:"Portal desconhecido."};
  const status=portalStatus(state,p);
  if(!status.ready)return {ok:false,message:status.reason};
  if(!beginCombat(state,p.enemy,"portal",id))return {ok:false,message:"Conclua o combate atual."};
  return {ok:true,message:"Entrou em "+p.name+"."};
}
function win(state,rng){
  const b=state.battle,p=state.player,e=ENEMIES[b.enemyId];b.status="won";
  const drops=rollLoot(e.loot,rng);for(const d of drops)addItem(p,d.item,d.quantity);
  p.gold+=e.gold;const levels=awardXp(p,e.xp);
  if(b.source==="campaign"&&state.campaignStage===0){state.campaignStage=1;logEvent(state,"A Ordem reconhece sua missão. O portal Rank E foi liberado.","story");}
  if(b.portalId==="crypt"&&state.campaignStage===1){state.campaignStage=2;addItem(p,"grimoire",1);p.gold+=20;logEvent(state,"Capítulo concluído: O valor do Éter. Bônus: grimório e 20 ouro.","story");}
  if(b.portalId)state.victories[b.portalId]=(state.victories[b.portalId]||0)+1;
  if(b.portalId==="abyss")p.rank="D";
  state.report={result:"won",enemy:e.name,xp:e.xp,gold:e.gold,drops,levels};
  logEvent(state,"Derrotou "+e.name+" e recebeu "+e.xp+" XP.","combat");
  return {text:"Vitória! Você obteve "+e.xp+" XP e "+e.gold+" ouro.",kind:"good"};
}
export function performAction(state,skillId,rng=Math.random){
  const b=state.battle,p=state.player;if(!b||b.status!=="active")return {ok:false,message:"Não há combate ativo."};
  const e=ENEMIES[b.enemyId],stats=getStats(p);
  let skill=SKILLS[skillId],isPotion=skillId==="potion";
  if(isPotion){if(!p.inventory.potion)return {ok:false,message:"Você não possui poções."};}
  else if(!skill||!p.knownSkills.includes(skillId)||p.mana<skill.cost)return {ok:false,message:"Habilidade indisponível ou mana insuficiente."};
  const events=[];let damage=0,skipEnemy=false;
  if(isPotion){removeItem(p,"potion");p.hp=clamp(p.hp+ITEMS.potion.heal,0,stats.hp);events.push({text:"Você usou uma poção de vida.",kind:"good"});}
  else {
    p.mana-=skill.cost;p.mastery[skillId]=(p.mastery[skillId]||0)+1;
    if(["damage","curse","stun","drain"].includes(skill.kind)){
      damage=Math.max(1,Math.floor(skill.power+stats.attack*(skill.scale||0)-e.defense));
      if(b.curse>0)damage=Math.round(damage*1.3);
      b.enemyHp=Math.max(0,b.enemyHp-damage);
      events.push({text:skill.name+" causou "+damage+" de dano.",kind:"good"});
    }
    if(skill.kind==="curse"){b.curse=skill.duration+1;events.push({text:"Alvo amaldiçoado: recebe +30% de dano.",kind:"magic"});}
    if(skill.kind==="stun"){skipEnemy=true;events.push({text:"O inimigo foi imobilizado.",kind:"magic"});}
    if(skill.kind==="guard"){b.guard=skill.power;events.push({text:"Proteção erguida: "+skill.power+" de absorção.",kind:"magic"});}
    if(skill.kind==="heal"){const heal=Math.min(skill.power,stats.hp-p.hp);p.hp+=heal;events.push({text:"Você recuperou "+heal+" PV.",kind:"good"});}
    if(skill.kind==="drain"){const heal=Math.min(Math.floor(damage*.5),stats.hp-p.hp);p.hp+=heal;events.push({text:"Você drenou "+heal+" PV.",kind:"good"});}
    if(skill.kind==="summon"){
      b.summon={...skill.summon,hp:skill.summon.hp,maxHp:skill.summon.hp,attack:skill.summon.attack+(stats.summonBonus||0)};
      events.push({text:b.summon.name+" surgiu e está ao seu lado.",kind:"magic"});
    }
  }
  if(b.enemyHp>0&&b.summon?.hp>0){
    let d=Math.max(1,b.summon.attack-e.defense);if(b.curse>0)d=Math.round(d*1.3);b.enemyHp=Math.max(0,b.enemyHp-d);events.push({text:b.summon.name+" causou "+d+" de dano.",kind:"good"});damage+=d;
  }
  let received=0,blocked=0;
  if(b.enemyHp<=0){events.push(win(state,rng));}
  else if(!skipEnemy){
    let d=Math.max(2,e.attack-stats.defense+Math.floor(rng()*5));
    if(b.summon?.hp>0&&b.turn%2===0){const hit=Math.min(d,b.summon.hp);b.summon.hp-=hit;events.push({text:e.name+" atingiu sua invocação: −"+hit+" PV.",kind:"bad"});}
    else{blocked=Math.min(b.guard,d);d-=blocked;b.guard=0;p.hp=Math.max(0,p.hp-d);received=d;events.push({text:e.name+" contra-atacou: −"+d+" PV"+(blocked?" ("+blocked+" bloqueados)":"")+".",kind:"bad"});}
    if(p.hp<=0){b.status="lost";state.report={result:"lost",enemy:e.name,drops:[],xp:0,gold:0,levels:[]};events.push({text:"Você recuou para Veyr. Não perdeu seus equipamentos.",kind:"bad"});}
  }
  if(b.status==="active"){p.mana=Math.min(stats.mana,p.mana+6);b.turn++;}
  if(b.curse>0)b.curse--;
  b.lastAction={skillId,damage,received,blocked};b.logs=[...events,...b.logs].slice(0,35);
  return {ok:true,message:events[0]?.text||"Ação concluída."};
}
export function leaveBattle(state){
  if(!state.battle)return;
  state.battle=null;state.report=null;fullRecovery(state.player);state.tab="campaign";
}
