// Arma inicial, versão de forja, ícone e características da classe.
export const arsenal={
 warrior:["sword","Espada de Ferro","etherBlade","Lâmina de Éter","sword",{attack:9}],
 rogue:["daggers","Adagas Gêmeas","etherDaggers","Presas de Éter","daggers",{attack:9,agi:2}],
 archer:["bow","Arco de Freixo","etherBow","Arco da Lua Partida","bow",{attack:9}],
 necromancer:["staff","Cajado de Ossos","etherStaff","Cajado Prismático","staff",{attack:8,mana:15}],
 priest:["mace","Maça do Noviço","sunMace","Maça da Aurora","mace",{attack:8,hp:12}],
 shaman:["totem","Totem de Salgueiro","stormTotem","Totem da Tempestade","totem",{attack:8,mana:15}],
 warlock:["tome","Grimório do Pacto","voidTome","Grimório do Vazio","book",{attack:9}]
};
export const weapons={},weaponRecipes=[];
for(const [classId,[base,name,upgrade,title,icon,bonus]] of Object.entries(arsenal)){
 const stat={warrior:"str",rogue:"dex",archer:"dex",shaman:"spi",priest:"spi",warlock:"int",necromancer:"int"}[classId];
 const common={classId,type:"equipment",slot:"weapon",icon};
 weapons[base]={...common,name,rarity:"common",bonus:{[stat]:1,attack:["daggers","bow","sword"].includes(icon)?4:3},description:"Arma inicial da classe."};
 weapons[upgrade]={...common,name:title,rarity:icon==="sword"?"uncommon":"rare",bonus:{...bonus,[stat]:2},description:"Arma de classe temperada com Éter de Vhalmor."};
 const ingredients={
 daggers:{iron:4,wood:1,etherE:3,core:1},sword:{iron:3,etherE:2,wood:1},staff:{wood:4,etherE:4,core:1},bow:{wood:4,iron:1,etherE:3},
 mace:{iron:4,etherE:3,core:1},totem:{wood:4,bone:2,etherE:3},book:{bone:3,etherE:3,core:1}
 };
 weaponRecipes.push({id:({sword:"blade",staff:"staff"}[icon]||upgrade)+"Recipe",item:upgrade,profession:"smithing",level:1,ingredients:ingredients[icon]});
}
const shield={classId:"warrior",type:"equipment",slot:"shield",icon:"shield",description:"Protege a mão secundária sem ocupar o espaço da espada."};
weapons.buckler={...shield,name:"Broquel de Carvalho",bonus:{defense:1},rarity:"common"};
weapons.aegis={...shield,name:"Égide de Vhalmor",bonus:{defense:2,hp:8},rarity:"rare"};
weaponRecipes.push({id:"aegisRecipe",item:"aegis",profession:"smithing",level:1,ingredients:{iron:4,wood:2,etherE:3},gold:20});

// Ordem de preferência ao retornar ao ramo.
export const crossbows=["etherCrossbow","watchCrossbow","crossbow"];
const frame={classId:"archer",branch:"hunter",type:"equipment",slot:"weapon",icon:"crossbow"};
weapons.crossbow={...frame,name:"Balestra de Caça",rarity:"common",bonus:{attack:5,dex:1},description:"Caçador · recebida ao escolher o ramo."};
weapons.watchCrossbow={...frame,name:"Balestra do Vigia",rarity:"uncommon",bonus:{attack:8,dex:2},description:"Caçador · saque do Vigia Abissal na Fenda do Vigia."};
weapons.etherCrossbow={...frame,name:"Balestra de Éter",rarity:"rare",bonus:{attack:10,dex:3},description:"Caçador · mecanismo de repetição forjado com Éter."};
weaponRecipes.push({id:"etherCrossbowRecipe",item:"etherCrossbow",profession:"smithing",level:1,ingredients:{wood:3,iron:3,etherE:4,core:1},gold:20});

weapons.cryptDaggers={...weapons.daggers,name:"Presas de Vhalmor",bonus:{attack:7,dex:2},description:"Par de adagas do Guardião das Ruínas.",rarity:"uncommon"};
