import {advanceRoom,combatStats} from "./expedition.js";
import {usableSkills} from "../data/paths.js";
import {pathEffects} from "./pathEffects.js";
import {cooldown,physical,intent} from "../data/balance.js";
import { SKILLS } from "../data/skills.js";
import { ITEMS } from "../data/items.js";
import { ENEMIES, PORTALS } from "../data/world.js";
import { getStats, fullRecovery, clamp, addItem, removeItem, logEvent } from "./state.js";
import { awardXp } from "./progression.js";
import { rollLoot } from "./economy.js";

export function portalStatus(state,portal){
  if(state.run)return {ready:false,reason:"Expedição em curso"};
  if(portal.planned)return {ready:false,reason:"Conteúdo futuro"};
  if(state.campaignStage<portal.requiredStage)return {ready:false,reason:"Avance na campanha"};
  if(state.player.level<portal.level)return {ready:false,reason:"Requer nível "+portal.level};
  return {ready:true,reason:"Disponível"};
}
export function beginCombat(state,enemyId,source="campaign",portalId=null){
  if(state.battle?.status==="active")return false;
  const e=ENEMIES[enemyId];if(!e)return false;
  fullRecovery(state.player);state.report=null;state.tab="battle";
  state.battle={source,portalId,enemyId,wait:{},enemyHp:e.hp,turn:1,curse:0,guard:0,summon:null,status:"active",logs:[{text:"Você encontra "+e.name+". Prepare-se!",kind:"note"}],lastAction:null};
  return true;
}
export function enterPortal(state,id){
  const p=PORTALS.find(x=>x.id===id);
  if(!p)return {ok:false,message:"Portal desconhecido."};
  const status=portalStatus(state,p);
  if(!status.ready)return {ok:false,message:status.reason};
  if(state.run||state.battle?.status==="active")return {ok:false,message:"Retome a aventura em Batalha."};
  state.battle=null;state.report=null;state.run={id,node:"gate"};state.tab="battle";
  logEvent(state,"Entrou em "+p.name+".","story");
  return {ok:true};
}
export function chooseRoom(state,id){
 return advanceRoom(state,id,c=>{
  const portal=PORTALS.find(p=>p.id===state.run.id);
  beginCombat(state,c.boss?portal.enemy:c.foe.id,"portal",portal.id);
  const b=state.battle;
  if(c.foe){
   b.foe={...ENEMIES[c.foe.id],...c.foe};b.enemyHp=c.foe.hp;
   b.logs[0].text="Você enfrenta "+b.foe.name+".";
  }
  b.after=c.after;b.effect=c.effect;b.boss=!!c.boss;
 });
}
export function continueRun(state){
 const b=state.battle;
 if(!state.run||b?.status!=="won"||!b.after)return {ok:false,message:"Ainda não é possível avançar."};
 state.run.node=b.after;delete state.run.effect;
 state.report=null;state.battle=null;state.tab="battle";
 return {ok:true};
}
function win(state,rng){
  const b=state.battle,p=state.player,e=b.foe||ENEMIES[b.enemyId];b.status="won";
  const drops=rollLoot(e.loot,rng);
  if(b.after==="trial"&&state.run?.index===1){
    drops.push({item:b.portalId==="crypt"?"etherE":"etherD",quantity:2});
  }
  for(const d of drops)addItem(p,d.item,d.quantity);
  const chapterBonus=!b.after&&b.portalId==="crypt"&&state.campaignStage===1;
  p.gold+=e.gold;const levels=awardXp(p,e.xp);
  if(b.source==="campaign"&&state.campaignStage===0){state.campaignStage=1;logEvent(state,"A Ordem reconhece sua missão. O portal Rank E foi liberado.","story");}
  if(chapterBonus){
    state.campaignStage=2;addItem(p,"grimoire",1);
    const book=drops.find(d=>d.item==="grimoire");
    if(book)book.quantity++;else drops.push({item:"grimoire",quantity:1});
    p.gold+=20;logEvent(state,"Capítulo concluído: O valor do Éter. Bônus: grimório e 20 ouro.","story");}
  if(!b.after)delete state.run;
  if(!b.after&&b.portalId)state.victories[b.portalId]=(state.victories[b.portalId]||0)+1;

  state.report={result:"won",enemy:e.name,xp:e.xp,gold:e.gold+(chapterBonus?20:0),drops,levels};
  logEvent(state,"Derrotou "+e.name+" e recebeu "+e.xp+" XP.","combat");
  return {text:"Vitória! Você obteve "+e.xp+" XP e "+state.report.gold+" ouro.",kind:"good"};
}
export function performAction(state,skillId,rng=Math.random){
  const b=state.battle,p=state.player;if(!b||b.status!=="active")return {ok:false,message:"Não há combate ativo."};
  const e=b.foe||ENEMIES[b.enemyId],stats=combatStats(getStats(p),b);
  let skill=SKILLS[skillId],isPotion=skillId==="potion";
  const defend=skillId==="brace";
  if(b.wait[skillId]>0)return {ok:false,message:"Ação em recarga."};
  if(isPotion&&p.hp>=stats.hp)return {ok:false,message:"Vida cheia."};
  if(isPotion){if(!p.inventory.potion)return {ok:false,message:"Você não possui poções."};}
  else if(!defend&&(!skill||!usableSkills(p).includes(skillId)||p.mana<skill.cost))return {ok:false,message:"Habilidade indisponível ou mana insuficiente."};
  if(skill?.blood&&p.hp<=skill.blood)return {ok:false,message:"Vida insuficiente para o sacrifício."};
  for(const key of Object.keys(b.wait))b.wait[key]=Math.max(0,b.wait[key]-1);
  b.wait[skillId]=cooldown(skillId,skill);
  // Registro de apresentação por turno, sem rolagens ou mudanças de regras.
  const startHp=p.hp;
  const visual={direct:0,critical:false,pet:0,tick:0,heal:0,enemy:null,reflect:0};
  const events=[];let damage=0,skipEnemy=false;
  if(defend){
    p.mana=Math.min(stats.mana,p.mana+9);
    events.push({text:"Defesa preparada. +9 de mana.",kind:"magic"});
  }else if(isPotion){removeItem(p,"potion");p.hp=clamp(p.hp+ITEMS.potion.heal,0,stats.hp);events.push({text:"Você usou uma poção de vida.",kind:"good"});}
  else {
    p.mana-=skill.cost;p.mastery[skillId]=(p.mastery[skillId]||0)+1;
    const effect=skill.branch?pathEffects(skill,b,p,e,stats,events):{bonus:0,stop:false};
    skipEnemy=effect.stop;
    if(["damage","curse","stun","drain"].includes(skill.kind)){
      damage=Math.max(1,effect.bonus+(physical.includes(skillId)||skill.physical?stats.physical:stats.magic)+Math.floor(skill.power+stats.attack*(skill.scale||0)-e.defense));
      if(stats.crit && rng()*100<stats.crit){visual.critical=true;damage=Math.round(damage*1.5);events.push({text:"Acerto crítico!",kind:"good"});}
      if(b.curse>0)damage=Math.round(damage*1.3);
      if(skill.breakSeal)b.curse=0;
      visual.direct=Math.min(b.enemyHp,damage);
      b.enemyHp=Math.max(0,b.enemyHp-damage);
      events.push({text:skill.name+" causou "+damage+" de dano.",kind:"good"});
    }
    if(skill.kind==="curse"){b.curse=skill.duration+1;events.push({text:"Alvo amaldiçoado: recebe +30% de dano.",kind:"magic"});}
    if(skill.kind==="stun"){skipEnemy=true;events.push({text:"O inimigo foi imobilizado.",kind:"magic"});}
    if(skill.kind==="guard"){b.guard=skill.power;b.reflect=!!skill.reflect;events.push({text:"Proteção erguida: "+skill.power+" de absorção.",kind:"magic"});}
    if(skill.kind==="heal"){const heal=Math.min(skill.power,stats.hp-p.hp);p.hp+=heal;events.push({text:"Você recuperou "+heal+" PV.",kind:"good"});}
    if(skill.kind==="drain"){const heal=Math.min(Math.floor(damage*.5),stats.hp-p.hp);p.hp+=heal;events.push({text:"Você drenou "+heal+" PV.",kind:"good"});}
    if(skill.kind==="summon"){
      b.summon={...skill.summon,hp:skill.summon.hp,maxHp:skill.summon.hp,attack:skill.summon.attack+(stats.summonBonus||0)};
      events.push({text:b.summon.name+" surgiu e está ao seu lado.",kind:"magic"});
    }
  }
  visual.heal=Math.max(0,p.hp-startHp);
  if(b.enemyHp>0&&b.summon?.hp>0){
    let d=Math.max(1,b.summon.attack-e.defense);if(b.curse>0)d=Math.round(d*1.3);visual.pet=Math.min(d,b.enemyHp);b.enemyHp=Math.max(0,b.enemyHp-d);events.push({text:b.summon.name+" causou "+d+" de dano.",kind:"good"});damage+=d;
  }
  if(b.dot&&b.enemyHp>0){
    const tick=Math.min(b.dot.damage,b.enemyHp);
    visual.tick=tick;visual.burn=b.dot.name===SKILLS.cinder.name;
    b.enemyHp-=tick;damage+=tick;
    events.push({text:b.dot.name+" · −"+tick+" PV.",kind:"magic"});
    if(--b.dot.ticks===0)b.dot=null;
  }
  let received=0,blocked=0;
  if(b.enemyHp<=0){events.push(win(state,rng));}
  else if(!skipEnemy){
    const move=intent(b,e,stats);
    visual.enemy=move.special?b.enemyId:"enemy";visual.target=move.summon?"familiar":"ally";
    let d=move.base+Math.floor(rng()*4);
    if(!move.special&&!move.summon&&stats.evade&&rng()*100<stats.evade){
      d=0;events.push({text:"Você esquivou!",kind:"good"});
    }
    if((defend||b.guard>0&&move.special)&&!move.summon){
      blocked=Math.floor(d*0.8);d-=blocked;
    }
    if(move.summon){const hit=Math.min(d,b.summon.hp);visual.hit=hit;b.summon.hp-=hit;events.push({text:e.name+" atingiu sua invocação: −"+hit+" PV.",kind:"bad"});}
    else{const absorbed=Math.min(b.guard,d);blocked+=absorbed;d-=absorbed;b.guard=0;visual.hit=Math.min(p.hp,d);p.hp=Math.max(0,p.hp-d);received=d;events.push({text:move.name+": −"+d+" PV"+(blocked?" ("+blocked+" bloqueados)":"")+".",kind:"bad"});}
    if(b.reflect&&!move.summon){
      const reflected=Math.floor(blocked/2);
      visual.reflect=Math.min(reflected,b.enemyHp);
      b.reflect=false;b.enemyHp=Math.max(0,b.enemyHp-reflected);
      damage+=reflected;events.push({text:"Reflexo: "+reflected+" de dano.",kind:"good"});
      if(!b.enemyHp&&p.hp>0)events.push(win(state,rng));
    }
    if(p.hp<=0){delete state.run;b.status="lost";state.report={result:"lost",enemy:e.name,drops:[],xp:0,gold:0,levels:[]};events.push({text:"Você recuou para Veyr. Não perdeu seus equipamentos.",kind:"bad"});}
  }
  if(b.status==="active"){p.mana=Math.min(stats.mana,p.mana+3);b.turn++;}
  if(b.curse>0)b.curse--;
  b.lastAction={skillId,damage,received,blocked,visual};b.logs=[...events,...b.logs].slice(0,35);
  return {ok:true,message:events[0]?.text||"Ação concluída."};
}
export function leaveBattle(state){
  if(!state.battle&&!state.run)return;
  delete state.run;
  state.battle=null;state.report=null;fullRecovery(state.player);state.tab="campaign";
}
