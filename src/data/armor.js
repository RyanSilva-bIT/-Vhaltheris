// Os dois acabamentos contam para o mesmo conjunto. Cada posição só conta uma vez.
export const slots={weapon:"Arma",shield:"Escudo",helmet:"Elmo",armor:"Peitoral",boots:"Botas",accessory:"Anel",neck:"Colar",wrist:"Bracelete",relic:"Relíquia"};
export const sets={
 sentinel:{
  name:"Sentinela de Vhalmor",place:"Cripta de Vhalmor",enemy:"guardian",
  base:"da Sentinela",fine:"da Vigília",rarity:"common",level:1,
  bonus:{2:{hp:8},3:{defense:1}},complete:{hp:10},
  pieces:[
   ["helmet","Elmo",.15,{hp:6},{hp:10,defense:1},{iron:3,bone:2,etherE:2},15],
   ["armor","Peitoral",.12,{defense:2,hp:8},{defense:4,hp:14},{iron:5,bone:3,etherE:3},25],
   ["boots","Botas",.18,{hp:4},{hp:8,mana:5},{iron:2,bone:2,etherE:2},15]
  ]
 },
 abyssal:{
  name:"Vigia Abissal",place:"Fenda do Vigia",enemy:"overseer",
  base:"do Vigia",fine:"do Eclipse",rarity:"uncommon",level:2,
  bonus:{2:{mana:10},3:{attack:2}},complete:{attack:1,hp:6},
  pieces:[
   ["helmet","Elmo",.18,{hp:6,mana:6},{hp:10,mana:12,defense:1},{iron:4,etherD:3,core:1},35],
   ["armor","Peitoral",.15,{defense:3,hp:10},{defense:5,hp:16},{iron:6,etherD:5,core:2},55],
   ["boots","Botas",.21,{hp:5,mana:4},{hp:9,mana:8,attack:1},{iron:3,etherD:3,core:1},35]
  ]
 }
};
export const armorItems={},armorRecipes=[],armorDrops={};
for(const [setId,set] of Object.entries(sets)){
 armorDrops[set.enemy]=[];
 for(const [slot,label,chance,bonus,upgrade,ingredients,gold] of set.pieces){
  const id=setId+"_"+slot, forged=id+"_forge";
  const common={setId,slot,type:"equipment"};
  armorItems[id]={...common,name:label+" "+set.base,rarity:set.rarity,bonus,
   description:set.place+" · "+Math.round(chance*100)+"% por vitória. Pode ser equipada diretamente."};
  armorItems[forged]={...common,name:label+" "+set.fine,forged:true,rarity:set.level===1?"rare":"epic",bonus:upgrade,
   description:"Forja nível "+set.level+" · Versão reforçada de "+armorItems[id].name+". Dispensa a peça original."};
  armorDrops[set.enemy].push({item:id,chance,min:1,max:1});
  armorRecipes.push({id:forged,item:forged,profession:"smithing",level:set.level,ingredients,gold});
 }
}
export function setProgress(equipment,id){
 const set=sets[id];
 const worn=set.pieces.map(([slot])=>armorItems[equipment[slot]]).filter(it=>it?.setId===id);
 const count=worn.length,forged=worn.filter(it=>it.forged).length;
 const tiers=Object.entries(set.bonus).map(([n,bonus])=>({label:n+" peças",active:count>=Number(n),bonus}));
 tiers.push({label:"3 forjadas",active:forged===3,bonus:set.complete});
 return {count,forged,tiers};
}

// IDs antigos continuam válidos para tecido. Cada rolagem usa a variante do herói.
export const fabrics={cloth:"Tecido",leather:"Couro",plate:"Placas"};
export function fabric(p){
 if(p.classId==="warrior")return p.branch==="berserker"?"leather":"plate";
 return ["archer","rogue"].includes(p.classId)?"leather":"cloth";
}
export function variant(id,material){
 const base=armorItems[id]?.baseId||id;
 return material==="cloth"?base:base+"_"+material;
}
export function personalLoot(table,p){
 return table.map(d=>armorItems[d.item]?{...d,item:variant(d.item,fabric(p))}:d);
}
const traits={
 cloth:{helmet:"spi",armor:"int",boots:"spi"},
 leather:{helmet:"dex",armor:"str",boots:"agi"},
 plate:{helmet:"vit",armor:"str",boots:"vit"}
};
for(const [id,it] of Object.entries(armorItems)){
 const baseBonus=it.bonus;
 for(const [material,label] of Object.entries(fabrics)){
  const key=variant(id,material),n=it.forged?2:1;
  const bonus={...baseBonus,[traits[material][it.slot]]:n};
  if(material==="plate"&&it.slot==="armor")bonus.defense++;
  if(material==="cloth"&&it.slot==="armor")bonus.defense--;
  armorItems[key]={...it,baseId:id,material,name:it.name+" · "+label,bonus};
  if(material!=="cloth"&&it.forged){
   const recipe=armorRecipes.find(r=>r.item===id);
   armorRecipes.push({...recipe,id:key,item:key,ingredients:{...recipe.ingredients,[material==="plate"?"iron":"wood"]:material==="plate"?recipe.ingredients.iron+1:2}});
  }
 }
}
