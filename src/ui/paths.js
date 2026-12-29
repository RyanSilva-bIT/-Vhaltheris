import {heroId} from "../data/assets.js";
import {BRANCHES,CLASSES} from "../data/characters.js";
import {pathArts} from "../data/paths.js";
import {btn,bonuses,sprite} from "./components.js";

export function pathsView(state){
 const p=state.player;
 const crystals=p.inventory.etherE||0;
 const cards=CLASSES[p.classId].branches.map(key=>{
  const b=BRANCHES[key],active=p.branch===key;
  const disabled=active||p.level<2||state.battle?.status==="active"||Boolean(p.branch&&crystals<2);
  const label=active?"Ativa":p.level<2?"Requer nível 2":state.battle?.status==="active"?"Em combate":p.branch?"Trocar · 2 cristais E":"Escolher gratuitamente";
  return `<article class="branch-card ${active?'selected':''}">
    <div class="eyebrow">${active?"◆ Em uso":"◇ Especialização"}</div>
    <div class="branch-look">${sprite(heroId({...p,branch:key}),b.name)}</div>
    <h3>${b.name}</h3><small>${p.classId==="rogue"?"Couro · adagas duplas":key==="hunter"?"Balestra · arma grátis ao escolher o ramo. Marque o alvo antes de usar Ruptura.":key==="ranger"?"Arco longo":key==="vanguard"?"Placas":key==="berserker"?"Couro":""}</small>
    <div class="bonus-list">${bonuses(Object.fromEntries(Object.entries(b).filter(([,v])=>typeof v==="number")))}</div>
    ${pathArts(key).map(s=>`<div class="path-art">
      <b>${s.icon} ${s.name}</b>
      <small>${active&&(p.level>=s.unlockLevel)?"Disponível":"Nv. "+s.unlockLevel} · ${s.cost} MP · Recarga ${s.cd}t</small>
      <p>${s.description}</p></div>`).join("")}
    ${btn(label,"branch",key,disabled,"secondary")}
  </article>`;
 }).join("");
 return `<section class="panel branch-panel panel-pad">
 <div class="panel-top"><h3>Ramificações</h3><span class="chip">${crystals} cristais E</span></div>
 <p class="muted">Uma especialização por vez. Técnicas automáticas nos níveis 2 e 4. Trocar preserva maestria e habilidades de classe.</p>
 <div class="branch-grid">${cards}</div></section>`;
}
