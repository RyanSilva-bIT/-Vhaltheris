// Uma peça por posição. "accessory" preserva os anéis dos saves anteriores.
export const jewels={},jewelRecipes=[],jewelLoot={guardian:[],overseer:[]};
const rows=[
 ["ashRing","Anel das Cinzas","accessory","violet",{int:2},{iron:2,bone:2,etherE:1}],
 ["wolfRing","Anel do Lobo","accessory","red",{str:2},{iron:3,etherE:1}],
 ["star","Estrela do Véu","neck","blue",{spi:2},{iron:2,etherE:2}],
 ["oak","Coração de Carvalho","neck","green",{vit:2},{wood:3,etherE:2}],
 ["hawk","Bracelete do Falcão","wrist","gold",{dex:2},{iron:2,wood:1,etherE:2}],
 ["mist","Bracelete da Névoa","wrist","blue",{agi:3},{iron:2,bone:2,etherE:2}],
 ["oracle","Ídolo do Oráculo","relic","violet",{int:2,spi:2},{etherD:3,core:1}],
 ["bear","Ídolo do Urso","relic","red",{str:2,vit:2},{etherD:3,core:1}],
 ["tomb","Medalhão da Vigília","neck","violet",{int:1,vit:1},"guardian",.12],
 ["guard","Manilha do Guardião","wrist","red",{str:1,dex:1},"guardian",.12],
 ["voidEye","Olho da Fenda","relic","green",{dex:2,agi:2},"overseer",.10],
 ["moon","Anel da Lua Negra","accessory","blue",{spi:2,int:1},"overseer",.10]
];
for(const [id,name,slot,gem,bonus,source,chance] of rows){
 const high=source==="overseer"||!!source.etherD;
 const level=high?2:1;
 const description=chance?(source==="overseer"?"Vigia Abissal":"Guardião das Ruínas")+" · "+Math.round(chance*100)+"% por vitória.":"Forja nível "+level+" · Joia de Veyr.";
 jewels[id]={name,slot,bonus,description,gem,type:"equipment",rarity:high?"rare":"uncommon"};
 if(chance)jewelLoot[source].push({item:id,chance,min:1,max:1});
 else jewelRecipes.push({id:id+"Recipe",item:id,profession:"smithing",level,ingredients:source,gold:high?35:12});
}
