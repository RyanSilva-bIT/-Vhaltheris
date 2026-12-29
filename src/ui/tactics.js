import {getStats} from "../engine/state.js";
import {attributes,points,ranks,intent,cooldown} from "../data/balance.js";
import {btn} from "./components.js";
export function attributePanel(state){
 const p=state.player,total=getStats(p),free=points(p),busy=state.battle?.status==="active";
 const next=ranks.find(([n])=>n>p.level);
 const cells=Object.entries(attributes).map(([key,[label,description]])=>
  `<div class="attr"><div><b>${label} · ${total[key]}</b>${total[key]>(p.attributes[key]||0)?'<small>Equipamento +'+(total[key]-(p.attributes[key]||0))+'</small>':''}<small>${description}</small></div>
   <button data-action="allocate" data-id="${key}" aria-label="Aumentar ${label}" ${busy||!free?"disabled":""}>+</button></div>`
 ).join("");
 return `<section class="panel panel-pad training">
 <div class="panel-top"><h3>Atributos · ${free} pontos livres</h3>
 <span class="eyebrow">${next?"Rank "+next[1]+" no nível "+next[0]:"Rank máximo"}</span></div>
 <div class="attr-grid">${cells}</div>
 <div class="panel-top"><small>${busy?"Treine após a batalha.":"Ganhe 2 pontos por nível. O rank depende apenas do nível."}</small>
 ${btn("Redistribuir · 2 cristais E","allocate","reset",busy||!Object.keys(p.attributes).length||!(p.inventory.etherE>=2),"secondary")}</div></section>`;
}
export function forecast(b,e,stats){

 const m=intent(b,e,stats);
 return `<div class="forecast ${m.special?"danger-turn":""}">
 <b>${m.name} → ${m.summon?b.summon.name:"Você"}</b>
 <span>${m.base}–${m.base+3} de dano ${m.magic?"mágico":"físico"} antes de bloqueios</span>
 ${m.special?"<strong>Golpe forte! Defenda ou interrompa.</strong>":""}</div>`;
}
export function timer(b,id,s){
 const left=b.wait[id]||0;
 return left?"Recarga · "+left+" turno"+(left>1?"s":""):s.cost+" MP"+(cooldown(id,s)?" · "+cooldown(id,s)+"t":"");
}
