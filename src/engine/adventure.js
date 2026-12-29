import { CAMPAIGN } from "../data/world.js";
import { beginCombat, enterPortal } from "./combat.js";
export function advanceCampaign(state) {
 if(state.run){state.tab="battle";return {ok:true};}
 const c=CAMPAIGN[state.campaignStage];if(!c||!c.button)return {ok:false,message:"Você concluiu os capítulos disponíveis."};
 if(state.battle?.status==="active")return {ok:false,message:"Conclua o combate atual."};
 if(c.enemy){beginCombat(state,c.enemy,"campaign");return {ok:true,message:"A missão começou."};}
 return enterPortal(state,c.portal);
}
