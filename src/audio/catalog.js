// Cada trilha e cada habilidade pode ser substituída por um arquivo independente.
export const music={
 veil:"O Véu de Vhaltheris",veyr:"Luzes de Veyr",road:"Além da Fronteira",
 battle:"A Passagem Esquecida",boss:"Guardiões da Ruptura"
};
export const ambient={rain:"Chuva e fogueira",forest:"Floresta noturna",tavern:"Taverna de Veyr",crypt:"Correntes da cripta"};
export function scene(state){
 if(!state)return ["veil","rain"];
 if(state.run&&state.tab==="battle"&&state.battle?.status!=="active")return ["road","crypt"];
 if(state.tab==="battle"&&state.battle){
  const b=state.battle;
  if(b.status==="active")return [b.portalId&&!b.after?"boss":"battle","crypt"];
  return b.status==="won"?["veyr","rain"]:["veil","crypt"];
 }
 switch(state.tab){
  case "portals":return ["road","crypt"];
  case "professions":return ["road","forest"];
  case "journal":case "skills":return ["veyr","rain"];
  default:return ["veyr","tavern"];
 }
}
export function soundId(id,hero){
 return id==="basic"&&hero?"basic-"+hero:id;
}
