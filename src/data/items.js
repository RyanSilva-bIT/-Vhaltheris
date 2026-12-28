export const RARITIES = {common:{name:"Comum",color:"#b1b7c1"},uncommon:{name:"Incomum",color:"#71c891"},rare:{name:"Raro",color:"#79b5ed"},epic:{name:"Épico",color:"#bb91e6"},legendary:{name:"Lendário",color:"#e9bd70"}};
export const ITEMS = {
  staff:{name:"Cajado de Aprendiz",icon:"staff",rarity:"common",type:"equipment",slot:"weapon",bonus:{attack:3},description:"Cajado simples para canalizar Éter."},
  sword:{name:"Espada de Ferro",icon:"sword",rarity:"common",type:"equipment",slot:"weapon",bonus:{attack:4},description:"Uma lâmina confiável de ferreiro."},
  bow:{name:"Arco de Freixo",icon:"bow",rarity:"common",type:"equipment",slot:"weapon",bonus:{attack:4},description:"Arco leve de madeira comum."},
  cloak:{name:"Manto de Viagem",icon:"armor",rarity:"common",type:"equipment",slot:"armor",bonus:{defense:1,hp:5},description:"Proteção básica de um viajante."},
  etherBlade:{name:"Lâmina de Éter",icon:"sword",rarity:"uncommon",type:"equipment",slot:"weapon",bonus:{attack:9},description:"Arma reforçada com cristal dimensional."},
  etherStaff:{name:"Cajado Prismático",icon:"staff",rarity:"rare",type:"equipment",slot:"weapon",bonus:{attack:10,mana:20},description:"Cajado que amplifica magia através do Éter."},
  etherArmor:{name:"Armadura Rúnica",icon:"armor",rarity:"rare",type:"equipment",slot:"armor",bonus:{defense:5,hp:20},description:"Malha gravada com inscrições protetoras."},
  guardianRing:{name:"Anel do Guardião",icon:"ring",rarity:"epic",type:"equipment",slot:"accessory",bonus:{attack:5,defense:3,mana:15},description:"Uma relíquia raramente obtida nas ruínas."},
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
  {id:"potionRecipe",item:"potion",amount:2,profession:"alchemy",level:1,ingredients:{herb:3}},
  {id:"bladeRecipe",item:"etherBlade",profession:"smithing",level:1,ingredients:{iron:3,etherE:2,wood:1}},
  {id:"staffRecipe",item:"etherStaff",profession:"smithing",level:1,ingredients:{wood:4,etherE:4,core:1}},
  {id:"armorRecipe",item:"etherArmor",profession:"smithing",level:2,ingredients:{iron:5,etherE:3}},
];
export const PROFESSIONS = {
  mining:{name:"Mineração",icon:"ore",description:"Extraia minérios de jazidas comuns.",gather:"iron"},
  woodcutting:{name:"Lenhador",icon:"wood",description:"Colete madeira da região.",gather:"wood"},
  herbalism:{name:"Herbalismo",icon:"herb",description:"Procure plantas medicinais.",gather:"herb"},
  smithing:{name:"Forja",icon:"sword",description:"Crie equipamentos com materiais coletados."},
  alchemy:{name:"Alquimia",icon:"potion",description:"Produza consumíveis e elixires."}
};
