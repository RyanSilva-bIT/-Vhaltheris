import {edition,version} from "../edition.js";
import {heroId} from "../data/assets.js";
import {fabric,fabrics} from "../data/armor.js";
import {slots} from "../data/armor.js";
import {gearIcon} from "./gearIcons.js";
import {points} from "../data/balance.js";
import { ASSETS } from "../data/assets.js";
import { ITEMS, RARITIES } from "../data/items.js";
import { CLASSES, RACES, BRANCHES } from "../data/characters.js";
import { RANK_COLORS } from "../data/world.js";
import { getStats } from "../engine/state.js";
import { xpNeeded } from "../engine/progression.js";

export const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const image=(src,alt="",cls="")=>'<img decoding="async" src="'+esc(src)+'" alt="'+esc(alt)+'" class="'+cls+'" draggable="false">';
export const sprite=(id,alt="",cls="")=>image(ASSETS.sprites[id]||ASSETS.sprites.necromancer,alt,cls+(id?.startsWith("dwarf")?" short-hero":""));
export const itemIcon=(id,cls="")=>image((ITEMS[id]?.gem||ITEMS[id]?.setId||["mace","totem","shield"].includes(ITEMS[id]?.icon))?gearIcon(ITEMS[id]):ASSETS.icons[ITEMS[id]?.icon||id]||ASSETS.icons.crystal,ITEMS[id]?.name||"",cls);
export const rarity=id=>RARITIES[ITEMS[id]?.rarity||"common"];
export const rankBadge=rank=>'<span class="rank-badge" style="--rank:'+RANK_COLORS[rank]+'">RANK <b>'+rank+'</b></span>';
export const btn=(label,action,id="",disabled=false,cls="primary")=>'<button class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>';
export function statBar(label,amount,max,cls,showValue=true){
  return '<div class="stat-meter"><div class="meter-label"><span>'+esc(label)+'</span>'+(showValue?'<b>'+amount+' / '+max+'</b>':'')+'</div><div class="meter '+cls+'"><i style="width:'+Math.max(0,Math.min(100,amount/max*100))+'%"></i></div></div>';
}
export const bonuses=bonus=>Object.entries(bonus||{}).map(([key,value])=>'<span class="bonus">+'+value+' '+({hp:"PV",mana:"Mana",attack:"Ataque",defense:"Defesa",summonBonus:"Dano de invocação",str:"Força",int:"Inteligência",vit:"Vitalidade",dex:"Destreza",agi:"Agilidade",spi:"Espírito"}[key]||key)+'</span>').join("");
export function itemTile(id,qty,selected=false,action="selectItem"){
 const i=ITEMS[id],r=rarity(id);
 return '<button class="item-tile '+(selected?"selected":"")+'" data-action="'+action+'" data-id="'+id+'" title="'+esc(i.name)+'" style="--rarity:'+r.color+'">'+itemIcon(id)+'<span class="item-count">'+qty+'</span><span class="tile-name">'+esc(i.name)+'</span></button>';
}
export function sectionTitle(label,title,description=""){
 return '<div class="section-title"><div class="eyebrow">'+esc(label)+'</div><h2>'+esc(title)+'</h2>'+(description?'<p>'+esc(description)+'</p>':'')+'</div>';
}
export function playerPanel(state){
 const p=state.player,stats=getStats(p),cl=CLASSES[p.classId],race=RACES[p.raceId];
 return '<aside class="player-panel panel"><div class="profile-banner"><div class="profile-portrait">'+sprite(heroId(p),cl.name)+'</div><div class="profile-identity"><span class="eyebrow">SEU PERSONAGEM</span><h2>'+esc(p.name)+'</h2><p>'+race.name+(p.skeletal?' esqueleto':'')+' · '+cl.name+'</p><div class="profile-level"><span>Nível '+p.level+'</span>'+rankBadge(p.rank)+'</div></div></div><div class="panel-pad">'+statBar("Vida",p.hp,stats.hp,"health")+statBar("Mana",p.mana,stats.mana,"mana")+statBar("Experiência",p.xp,xpNeeded(p.level),"xp")+'<div class="rule"></div><div class="micro-heading">ATRIBUTOS</div>'+btn("Distribuir pontos · "+points(p),"tab","skills",false,"secondary")+'<div class="stat-pair"><span>Ataque</span><b>'+stats.attack+'</b></div><div class="stat-pair"><span>Defesa</span><b>'+stats.defense+'</b></div><div class="stat-pair"><span>Ouro</span><b class="gold">'+p.gold+'</b></div><div class="rule"></div><div class="micro-heading">EQUIPADO · '+fabrics[fabric(p)]+'</div><div class="equipment-mini">'+Object.keys(slots).filter(slot=>slot!=="shield"||p.classId==="warrior").map(slot=>{const id=p.equipment[slot];return '<button class="equipment-slot" style="--rarity:'+(id?rarity(id).color:"#394146")+'" data-action="tab" data-id="inventory" title="'+esc(id?ITEMS[id].name:slots[slot])+'">'+(id?itemIcon(id):'<span>+</span>')+'</button>'}).join("")+'</div><div class="branch-note"><p>'+race.trait+'</p><span class="micro-heading">ESPECIALIZAÇÃO</span><p>'+esc(p.branch?BRANCHES[p.branch].name:"Ainda não definida")+'</p></div></div></aside>';
}
export function shell(state,main){
 const tabs=[["campaign","Campanha","✦"],["portals","Portais","◈"],["battle","Batalha","⚔"],["inventory","Inventário","▦"],["skills","Habilidades","☄"],["craft","Crafting","⚒"],["professions","Profissões","⌘"],["journal","Diário","▤"]];
 return '<header class="game-header"><div class="brand"><div class="brand-mark">✧</div><div><h1>VHALTHERIS</h1><span>CRÔNICAS DO VÉU</span></div></div><nav class="game-nav" aria-label="Menu principal">'+tabs.map(([id,label,icon])=>'<button class="nav-button '+(state.tab===id?"active":"")+'" data-action="tab" data-id="'+id+'"><span>'+icon+'</span>'+label+'</button>').join("")+'</nav><div class="header-end"><button type="button" class="mix-open">Áudio</button><span class="version">ALPHA '+version+' '+edition.label+'</span>'+btn("Novo personagem","reset","",false,"quiet")+'</div></header><main class="game-layout">'+playerPanel(state)+'<section class="main-view">'+main+'</section></main><footer class="game-footer"><span>Vhaltheris · Protótipo local</span><span>Progresso salvo neste navegador</span></footer>';
}
