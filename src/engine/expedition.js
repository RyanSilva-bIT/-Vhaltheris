import {dungeons} from "../data/dungeons.js";
import {logEvent} from "./state.js";
import {ITEMS} from "../data/items.js";

// A leitura da cena não altera o save. Só uma escolha válida aplica seus efeitos.
export function room(state){
 const r=state.run,d=dungeons[r.id];
 const option=(id,label,hint="",next,extra={})=>({id,label,hint,next,...extra});
 const scene=(title,text,...options)=>({title,text,options});
 const fight=(label,foe,after,effect=null)=>option("fight",label,"",null,{foe,after,effect});
 switch(r.node){
  case "gate":return scene(d.gate,d.opening,option("talk","Tentar conversar","Ouça a história do portal.","talk"),fight("Iniciar batalha",d.gateFoe,"fork"));
  case "talk":return scene(d.clue,d.speech,
   option("peace","Prometer ajuda","Passar sem lutar e abrir mão do saque da entrada.","fork",{pact:true}),
   fight("Desafiar o guardião",d.gateFoe,"fork"));
  case "fork":return scene("Três passagens","A névoa se abre. Quando você atravessar um dos arcos, os outros dois vão desabar.",
   ...d.roads.map(([title,hint],index)=>option("path"+index,title,hint+" · "+["Proteção","Tesouro e perigo","Poder ofensivo"][index],"road",{index})));
  case "road":{
   const [title,,story]=d.roads[r.index];
   return scene(title,story,fight("Enfrentar "+d.foes[r.index].name,d.foes[r.index],"trial",r.effect));
  }
  case "trial":return scene(r.id==="crypt"?"O sino de Vhalmor":"O espelho faminto",d.trial,...d.answers.map((label,i)=>option("answer"+i,label,"","seal",{correct:i===d.correct})),
   option("avoid","Contornar o enigma","Passar sem ativar a magia.","seal"));
  case "seal":return scene("O último selo",r.message+" "+d.bossText,
   option("boss","Entrar na sala do chefe","Vitória conclui o portal.",null,{boss:true,effect:r.effect}));
 }
}
export function advanceRoom(state,id,start){
 const r=state.run;
 if(!r||state.battle)return {ok:false,message:"Sala indisponível."};
 const choice=room(state).options.find(c=>c.id===id);
 if(!choice)return {ok:false,message:"Caminho indisponível."};
 if(choice.foe||choice.boss){
  start(choice);return {ok:true};
 }
 if(choice.pact)r.pact=true;
 if(id==="talk")r.heard=true;
 if(r.node==="fork"){
  r.index=choice.index;
  r.effect=[{defense:4,label:"Bênção · +4 de defesa"},{defense:-3,label:"Ferimento · −3 de defesa"},{attack:4,label:"Ressonância · +4 de ataque"}][r.index];
  if(r.index===1){
   const item=r.id==="crypt"?"etherE":"etherD";
   r.treasure="Vença esta luta para guardar 2 × "+ITEMS[item].name+".";
   logEvent(state,r.treasure,"loot");
  }
 }
 if(r.node==="trial"){
  r.effect=choice.correct===undefined?null:choice.correct?{attack:3,label:"Selo aberto · +3 de ataque"}:{attack:-2,label:"Maldição · −2 de ataque"};
  r.message=choice.correct===undefined?"Você deixa o selo intacto.":choice.correct?"A resposta rompe a maldição.":"A magia do selo enfraquece sua arma.";
  if(r.pact&&r.index===1){
   r.message+=r.id==="crypt"?" Você devolve o anel à água.":" Você entrega o selo à sentinela.";
   r.effect={...r.effect,defense:2,label:(r.effect?.label?r.effect.label+" · ":"")+"Pacto cumprido · +2 de defesa"};
  }
 }
 r.node=choice.next;state.tab="battle";
 logEvent(state,choice.label+" · "+room(state).title,"story");
 return {ok:true};
}
export function combatStats(stats,b){
 return {...stats,attack:Math.max(1,stats.attack+(b.effect?.attack||0)),defense:Math.max(0,stats.defense+(b.effect?.defense||0))};
}
