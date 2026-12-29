import {imagePath,sceneId} from "./scenes.js";
import {room} from "../engine/expedition.js";
import {dungeons} from "../data/dungeons.js";
import {PORTALS} from "../data/world.js";
import {ASSETS} from "../data/assets.js";
import {btn,esc,sprite} from "./components.js";

export function expeditionView(state){
 const r=state.run,p=PORTALS.find(portal=>portal.id===r.id),scene=room(state);
 const step={gate:0,talk:0,fork:1,road:2,trial:3,seal:4}[r.node];
 const d=dungeons[r.id];
 const art=step===0?(r.id==="crypt"?"skeleton":"guardian"):step===4?"guardian":step===2?(d.foes[r.index].id==="scout"?"skeleton":"guardian"):null;
 return `<section class="panel journey ${r.id}">
 <div class="journey-scene" style="--scene:url(${imagePath(sceneId(state))})">
 <div><span class="eyebrow">RANK ${p.rank} · ${p.name}</span><h2>${scene.title}</h2></div>
 ${art?sprite(art,scene.title,"journey-foe"):""}</div>
 <div class="panel-pad"><div class="journey-track">${["Entrada","Caminhos","Travessia","Enigma","Chefe"].map((name,i)=>`<span class="${i===step?"here":i<step?"past":""}">${name}</span>`).join("")}</div>
 <p class="story-copy">${esc(scene.text)}</p>
 ${r.node==="trial"&&r.heard?'<p class="muted">Você se lembra das palavras da entrada. '+d.speech+'</p>':""}
 ${r.node==="road"&&r.treasure?'<p class="gold">'+r.treasure+'</p>':""}
 ${r.effect?'<p class="road-effect">Próxima batalha · '+r.effect.label+'</p>':""}
 <div class="journey-options">${scene.options.map(c=>`<button data-action="room" data-id="${c.id}"><b>${esc(c.label)}</b>${c.hint?`<small>${esc(c.hint)}</small>`:""}</button>`).join("")}</div>
 <div class="battle-bottom"><small class="muted">Progresso salvo · Vida e mana restauradas no início de cada luta.</small>${btn("Sair da DG","retreat","",false,"danger")}</div></div></section>`;
}
