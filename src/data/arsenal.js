// Arma inicial, versão de forja, ícone e características da classe.
export const arsenal={
 warrior:["sword","Espada de Ferro","etherBlade","Lâmina de Éter","sword",{attack:9}],
 archer:["bow","Arco de Freixo","etherBow","Arco da Lua Partida","bow",{attack:9}],
 necromancer:["staff","Cajado de Ossos","etherStaff","Cajado Prismático","staff",{attack:8,mana:15}],
 priest:["mace","Maça do Noviço","sunMace","Maça da Aurora","mace",{attack:8,hp:12}],
 shaman:["totem","Totem de Salgueiro","stormTotem","Totem da Tempestade","totem",{attack:8,mana:15}],
 warlock:["tome","Grimório do Pacto","voidTome","Grimório do Vazio","book",{attack:9}]
};
export const weapons={},weaponRecipes=[];
for(const [classId,[base,name,upgrade,title,icon,bonus]] of Object.entries(arsenal)){
 const common={classId,type:"equipment",slot:"weapon",icon};
 weapons[base]={...common,name,rarity:"common",bonus:{attack:["bow","sword"].includes(icon)?4:3},description:"Arma inicial da classe."};
 weapons[upgrade]={...common,name:title,rarity:icon==="sword"?"uncommon":"rare",bonus,description:"Arma de classe temperada com Éter de Vhalmor."};
 const ingredients={
 sword:{iron:3,etherE:2,wood:1},staff:{wood:4,etherE:4,core:1},bow:{wood:4,iron:1,etherE:3},
 mace:{iron:4,etherE:3,core:1},totem:{wood:4,bone:2,etherE:3},book:{bone:3,etherE:3,core:1}
 };
 weaponRecipes.push({id:({sword:"blade",staff:"staff"}[icon]||upgrade)+"Recipe",item:upgrade,profession:"smithing",level:1,ingredients:ingredients[icon]});
}
const shield={classId:"warrior",type:"equipment",slot:"shield",icon:"shield",description:"Protege a mão secundária sem ocupar o espaço da espada."};
weapons.buckler={...shield,name:"Broquel de Carvalho",bonus:{defense:1},rarity:"common"};
weapons.aegis={...shield,name:"Égide de Vhalmor",bonus:{defense:2,hp:8},rarity:"rare"};
weaponRecipes.push({id:"aegisRecipe",item:"aegis",profession:"smithing",level:1,ingredients:{iron:4,wood:2,etherE:3},gold:20});
