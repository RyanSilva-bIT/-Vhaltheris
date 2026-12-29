import {asset} from "../runtime.js";
import {PORTALS} from "../data/world.js";
// Variáveis CSS podem ser usadas em folhas dentro de styles/.
// Resolva o endereço pelo documento antes de passar a imagem ao CSS.
export function imagePath(id,base=globalThis.document?.baseURI){
 const path=asset("assets/scenes/"+id+".webp");
 if(!base||path.startsWith("data:"))return path;
 return new URL(path,base).href;
}
const places={campaign:["city","Veyr · Praça da Ordem"],inventory:["tavern","Taverna do Cervo"],skills:["library","Biblioteca da Ordem"],craft:["forge","Forja de Veyr"],professions:["forest","Bosque de Freixo"],journal:["tavern","Mesa do cronista"],portals:["circle","Círculo dimensional"]};
export function sceneId(s){
 if(!s)return "city";
 if(s.tab!=="battle")return places[s.tab]?.[0]||"city";
 const b=s.battle,r=s.run;
 const id=r?.id||b?.portalId;
 
 if(!id)return b?"forest":"circle";
 const rank=PORTALS.find(p=>p.id===id)?.rank;
 if(!r)return id+"4";
 if(["gate","talk"].includes(r.node))return rank;
 const index={fork:5,road:r.index,trial:3,seal:4}[r.node];
 return id+index;
}
export function scenery(s){
 const id=sceneId(s),path=imagePath(id);
 document.body.style.setProperty("--world",'url("'+path+'")');
 const view=document.querySelector(".main-view");
 if(!view||!s)return;
 if(places[s.tab]&&s.tab!=="campaign"){
  const title=places[s.tab][1];
  view.insertAdjacentHTML("afterbegin",`<div class="vista"><span>VHALTHERIS</span><b>${title}</b></div>`);
 }
}
