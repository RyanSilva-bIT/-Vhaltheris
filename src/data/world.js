import {jewelLoot} from "./jewelry.js";
import {armorDrops} from "./armor.js";
export const ENEMIES = {
  scout:{name:"Sentinela Esquecida",sprite:"skeleton",level:1,hp:104,attack:13,defense:2,xp:55,gold:16,loot:[{item:"bone",chance:1,min:1,max:3},{item:"etherE",chance:.8,min:1,max:2},{item:"potion",chance:.25,min:1,max:1}]},
  guardian:{name:"Guardião das Ruínas",sprite:"guardian",level:2,hp:218,attack:20,defense:4,xp:72,gold:25,loot:[{item:"etherE",chance:1,min:2,max:4},{item:"bone",chance:1,min:1,max:3},{item:"core",chance:.65,min:1,max:1},{item:"grimoire",chance:.45,min:1,max:1},{item:"guardianRing",chance:.035,min:1,max:1},...armorDrops.guardian,...jewelLoot.guardian,{item:"cryptDaggers",chance:.12,min:1,max:1}]},
  overseer:{name:"Vigia Abissal",sprite:"guardian",level:5,hp:385,attack:28,defense:7,xp:145,gold:55,loot:[{item:"etherD",chance:1,min:2,max:4},{item:"etherE",chance:1,min:3,max:5},{item:"core",chance:.85,min:1,max:2},{item:"guardianRing",chance:.09,min:1,max:1},{item:"grimoire",chance:.7,min:1,max:1},...armorDrops.overseer,...jewelLoot.overseer,{item:"watchCrossbow",chance:.14,min:1,max:1}]}
};
export const CAMPAIGN = [
  {id:"arrival",title:"Chegada a Veyr",text:"Veyr é uma cidade fronteiriça que cresceu ao redor das rotas de comércio de Éter. A Ordem dos Aventureiros oferece uma primeira missão: investigar uma sentinela nas ruínas próximas.",objective:"Registre-se e investigue a passagem antiga.",button:"Aceitar missão",enemy:"scout"},
  {id:"firstPortal",title:"O valor do Éter",text:"O registro na Ordem está confirmado. Um portal Rank E acaba de se estabilizar. O minério dimensional que ele esconde pode mudar a fortuna da cidade.",objective:"Conclua a Cripta de Vhalmor.",button:"Investigar o portal",portal:"crypt"},
  {id:"future",title:"A disputa dos reinos",text:"Você provou seu valor. Mercadores e nobres começam a disputar o minério dimensional de Veyr. O próximo capítulo será desenvolvido em uma futura versão.",objective:"Explore os portais, aperfeiçoe sua build e fabrique equipamentos.",button:null}
];
export const PORTALS = [
  {id:"crypt",rank:"E",name:"Cripta de Vhalmor",description:"Ruínas de uma antiga ordem, hoje guardadas por um morto-vivo.",level:1,enemy:"guardian",requiredStage:1,scene:"dungeon",loot:ENEMIES.guardian.loot.map(d=>d.item)},
  {id:"abyss",rank:"D",name:"Fenda do Vigia",description:"Um domínio de Éter instável, protegido por uma criatura abissal.",level:3,enemy:"overseer",requiredStage:2,scene:"dungeon",loot:ENEMIES.overseer.loot.map(d=>d.item)},
  {id:"C",rank:"C",name:"Domínio dos Ecos",description:"Expansão futura — recursos arcanos superiores.",level:10,planned:true},
  {id:"B",rank:"B",name:"Fortaleza das Cinzas",description:"Expansão futura — cristais e materiais épicos.",level:20,planned:true},
  {id:"A",rank:"A",name:"Labirinto Ancestral",description:"Expansão futura — artefatos lendários.",level:35,planned:true},
  {id:"S",rank:"S",name:"Coração do Véu",description:"Expansão futura — relíquias de poder extraordinário.",level:50,planned:true}
];
export const RANK_COLORS={E:"#9ba5ae",D:"#7bbd93",C:"#7cb7ee",B:"#c5a0e4",A:"#e2be75",S:"#e58173"};
