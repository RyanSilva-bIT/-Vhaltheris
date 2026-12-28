import { createCharacter, loadGame, saveGame, clearGame } from "./engine/state.js";
import { advanceCampaign } from "./engine/adventure.js";
import { enterPortal, performAction, leaveBattle } from "./engine/combat.js";
import { craftItem, gatherResource, equipItem, useConsumable } from "./engine/economy.js";
import { learnSkill, setBranch } from "./engine/progression.js";
import { renderCreation } from "./ui/creation.js";
import { shell } from "./ui/components.js";
import { campaignView, portalsView, inventoryView, skillsView, craftView, professionsView, journalView } from "./ui/views.js";
import { battleView } from "./ui/battle.js";

const root=document.querySelector("#app"),toast=document.querySelector("#toast");
let state=loadGame();
const defaultDraft=()=>({name:"",raceId:"human",classId:"necromancer"});
let draft=defaultDraft();
const ui={selectedItem:null,inventoryFilter:"all",selectedSkill:null,selectedRecipe:null};
const views={campaign:campaignView,portals:portalsView,battle:battleView,inventory:inventoryView,skills:skillsView,craft:craftView,professions:professionsView,journal:journalView};
function notify(message,ok=true){
  if(!message)return;toast.textContent=message;toast.className="toast "+(ok?"":"error");toast.hidden=false;
  clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.hidden=true,3600);
}
function render(){
  if(!state){document.body.classList.add("creation-mode");root.innerHTML=renderCreation(draft);return;}
  document.body.classList.remove("creation-mode");if(!views[state.tab])state.tab="campaign";
  root.innerHTML=shell(state,views[state.tab](state,ui));saveGame(state);
}
function apply(result){
  if(result?.message)notify(result.message,result.ok);render();
}
function switchTab(id){if(!views[id])return;state.tab=id;render();window.scrollTo({top:0,behavior:"instant"});}
root.addEventListener("input",e=>{if(e.target.id==="name")draft.name=e.target.value;});
root.addEventListener("submit",e=>{
 if(e.target.id!=="creation-form")return;
 e.preventDefault();try{state=createCharacter(draft);render();window.scrollTo(0,0);notify("Sua jornada começou.");}catch(error){notify(error.message,false);}
});
root.addEventListener("click",e=>{
 const element=e.target.closest("button[data-action]");if(!element||element.disabled)return;
 const {action,id}=element.dataset;
 if(action==="race"||action==="class"){draft[action==="race"?"raceId":"classId"]=id;render();return;}
 if(!state)return;
 switch(action){
  case "tab":switchTab(id);break;
  case "campaign":apply(advanceCampaign(state));window.scrollTo(0,0);break;
  case "enterPortal":apply(enterPortal(state,id));window.scrollTo(0,0);break;
  case "cast":apply(performAction(state,id));break;
  case "leaveBattle":leaveBattle(state);render();window.scrollTo(0,0);break;
  case "retreat":if(confirm("Recuar para Veyr sem receber as recompensas desta batalha?")){leaveBattle(state);render();}break;
  case "selectItem":ui.selectedItem=id;render();break;
  case "filterInventory":ui.inventoryFilter=id;ui.selectedItem=null;render();break;
  case "equip":apply(equipItem(state,id));break;
  case "consume":apply(useConsumable(state,id));break;
  case "selectSkill":ui.selectedSkill=id;render();break;
  case "learn":apply(learnSkill(state,id));break;
  case "branch":apply(setBranch(state,id));break;
  case "selectRecipe":ui.selectedRecipe=id;render();break;
  case "craft":apply(craftItem(state,id));break;
  case "gather":apply(gatherResource(state,id));break;
  case "reset":if(confirm("Criar um novo personagem? Isso apagará o progresso local atual.")){clearGame();state=null;draft=defaultDraft();Object.assign(ui,{selectedItem:null,inventoryFilter:"all",selectedSkill:null,selectedRecipe:null});render();window.scrollTo(0,0);}break;
 }
});
render();
