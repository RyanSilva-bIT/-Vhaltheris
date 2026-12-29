import {jewels,jewelRecipes} from "./jewelry.js";
import {weapons,weaponRecipes} from "./arsenal.js";
import {armorItems,armorRecipes,fabric,variant,fabrics} from "./armor.js";
export const RARITIES = {common:{name:"Comum",color:"#b1b7c1"},uncommon:{name:"Incomum",color:"#71c891"},rare:{name:"Raro",color:"#79b5ed"},epic:{name:"Épico",color:"#bb91e6"},legendary:{name:"Lendário",color:"#e9bd70"}};
export const ITEMS = {
  ...jewels,...armorItems,...weapons,
  cloak:{name:"Manto de Viagem",icon:"armor",rarity:"common",type:"equipment",slot:"armor",bonus:{defense:1,hp:5},description:"Proteção básica de um viajante."},
  etherArmor:{name:"Armadura Rúnica",icon:"armor",rarity:"rare",type:"equipment",slot:"armor",bonus:{defense:5,hp:20},description:"Malha gravada com inscrições protetoras."},
  guardianRing:{gem:"gold",name:"Anel do Guardião",icon:"ring",rarity:"epic",type:"equipment",slot:"accessory",bonus:{attack:3,defense:2,mana:10,spi:1},description:"Uma relíquia raramente obtida nas ruínas."},
  seal:{gem:"red",name:"Selo do Vigia",icon:"ring",rarity:"epic",type:"equipment",slot:"accessory",bonus:{attack:5,defense:2,hp:12,str:1},description:"Relíquia forjada com cristais da Fenda."},
  potion:{name:"Poção de Vida",icon:"potion",rarity:"common",type:"consumable",heal:50,description:"Restaura 50 PV."},
  herb:{name:"Erva Silvestre",icon:"herb",rarity:"common",type:"material",description:"Ingrediente de alquimia."},
  wood:{name:"Madeira de Freixo",icon:"wood",rarity:"common",type:"material",description:"Matéria-prima de fabricação."},
  iron:{name:"Minério de Ferro",icon:"ore",rarity:"common",type:"material",description:"Material metálico comum."},
  etherE:{name:"Cristal de Éter E",icon:"crystal",rarity:"uncommon",type:"material",description:"Cristal dimensional utilizado em crafting e redefinições de build."},
  etherD:{name:"Cristal de Éter D",icon:"crystalBlue",rarity:"rare",type:"material",description:"Cristal de um domínio Rank D."},
  bone:{name:"Fragmento Ósseo",icon:"bone",rarity:"common",type:"material",description:"Material obtido de criaturas mortas-vivas."},
  core:{name:"Núcleo do Guardião",icon:"core",rarity:"rare",type:"material",description:"Concentração rara de Éter de um guardião."},
  grimoire:{name:"Fragmento de Grimório",icon:"book",rarity:"rare",type:"material",description:"Conhecimento arcano. Usado para aprender habilidades avançadas."}
};
export const RECIPES = [
  {id:"potionRecipe",item:"potion",amount:1,profession:"alchemy",level:1,ingredients:{herb:3}},
  {id:"sealRecipe",item:"seal",gold:120,profession:"smithing",level:2,ingredients:{etherD:5,core:2,bone:6}},
  {id:"armorRecipe",item:"etherArmor",profession:"smithing",level:2,ingredients:{iron:5,etherE:3}},
  ...weaponRecipes,...armorRecipes,...jewelRecipes,
];
for(const id of ["cloak","etherArmor"]){
 const base=ITEMS[id];
 for(const [material,label] of Object.entries(fabrics)){
  const key=variant(id,material);
  const extra=id==="cloak"?{}:material==="cloth"?{spi:1}:material==="leather"?{dex:1}:{vit:1};
  ITEMS[key]={...base,material,name:base.name+" · "+label,bonus:{...base.bonus,...extra}};
  if(id==="etherArmor"&&key!==id)RECIPES.push({...RECIPES.find(r=>r.id==="armorRecipe"),id:key+"Recipe",item:key});
 }
}
export const PROFESSIONS = {
  mining:{name:"Mineração",icon:"ore",description:"Extraia minérios de jazidas comuns.",gather:"iron"},
  woodcutting:{name:"Lenhador",icon:"wood",description:"Colete madeira da região.",gather:"wood"},
  herbalism:{name:"Herbalismo",icon:"herb",description:"Procure plantas medicinais.",gather:"herb"},
  smithing:{name:"Forja",icon:"sword",description:"Crie equipamentos com materiais coletados."},
  alchemy:{name:"Alquimia",icon:"potion",description:"Produza consumíveis e elixires."}
};

export function canEquip(player,id){
 const item=ITEMS[id];
 if(item?.branch && player.branch!==item.branch)return false;
 if(player.branch==="hunter" && item?.icon==="bow")return false;
 return item?.type==="equipment"&&(!item.material||item.material===fabric(player))&&(!item.classId||item.classId===player.classId);
}
