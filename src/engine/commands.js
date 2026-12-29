// Comandos locais do jogo. A interface não escolhe a aleatoriedade nem o resultado.
import {allocate} from "./attributes.js";
import {advanceCampaign} from "./adventure.js";
import {chooseRoom,continueRun,enterPortal,performAction,leaveBattle} from "./combat.js";
import {removeGear,craftItem,gatherResource,equipItem,useConsumable} from "./economy.js";
import {learnSkill,setBranch} from "./progression.js";

const handlers = Object.freeze({
  campaign: advanceCampaign, room: chooseRoom, continueRun, enterPortal, allocate,
  cast: performAction, leaveBattle, retreat: leaveBattle, removeGear, equip: equipItem,
  consume: useConsumable, learn: learnSkill, branch: setBranch, craft: craftItem,
  gather: gatherResource
});
export function execute(state, command, random = Math.random) {
  const {action,id,turn} = command ?? {};
  if (!state?.player || !Object.hasOwn(handlers,action))
    return {ok:false,message:"Ação desconhecida."};
  if (action === "cast") {
    if (!state.battle || turn !== state.battle.turn)
      return {ok:false,message:"Turno desatualizado."};
    return performAction(state,id,random);
  }
  return handlers[action](state,id) ?? {ok:true};
}
