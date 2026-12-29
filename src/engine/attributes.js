import {attributes,points} from "../data/balance.js";
import {fullRecovery,removeItem} from "./state.js";
export function allocate(state,key){
 const p=state.player;
 if(state.battle?.status==="active")return {ok:false,message:"Aguarde o fim do combate."};
 if(key==="reset"){
   if(!Object.keys(p.attributes).length||!removeItem(p,"etherE",2))return {ok:false,message:"Redistribuição indisponível."};
   p.attributes={};
 } else {
   if(!Object.hasOwn(attributes,key)||points(p)<=0)return {ok:false,message:"Sem pontos disponíveis."};
   p.attributes[key]=(p.attributes[key]||0)+1;
 }
 fullRecovery(p);
 return {ok:true,message:key==="reset"?"Pontos devolvidos.":attributes[key][0]+" +1"};
}
