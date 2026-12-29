import {rankAt,xpNeeded} from "../src/data/balance.js";
import {createCharacter,getStats} from "../src/engine/state.js";
import {ENEMIES} from "../src/data/world.js";
const p=createCharacter({name:"Referência",classId:"necromancer",raceId:"human"}).player;
console.log("Nível;Rank;XP acumulada;XP até próximo;Pontos totais;PV;Mana;Ataque;Defesa;Vitórias E para subir;Vitórias D para subir");
let total=0;
for(let n=1;n<=101;n++){
 p.level=n;
 const s=getStats(p),xp=xpNeeded(n);
 console.log([n,rankAt(n),total,xp,2*(n-1),s.hp,s.mana,s.attack,s.defense,Math.ceil(xp/ENEMIES.guardian.xp),n>=3?Math.ceil(xp/ENEMIES.overseer.xp):"-"].join(";"));
 total+=xp;
}
