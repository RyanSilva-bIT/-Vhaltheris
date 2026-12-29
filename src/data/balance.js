// Cada faixa começa no nível indicado. Independente dos portais.
export const ranks = [[1,"E"],[21,"D"],[41,"C"],[61,"B"],[81,"A"],[101,"S"]];
export const rankAt = level => ranks.filter(([min])=>level>=min).at(-1)[1];
export const xpNeeded = level => 100 + 35*(level-1);
export const points = p => Math.max(0,(p.level-1)*2-Object.values(p.attributes||{}).reduce((a,b)=>a+b,0));
export const attributes = {
 str:["Força","+1 de dano físico e básico"],
 int:["Inteligência","+1 de dano mágico e de ataque da invocação"],
 vit:["Vitalidade","+6 de vida"],
 dex:["Destreza","+2% de crítico direto (até 40%)"],
 agi:["Agilidade","+1% de esquiva contra golpes comuns (até 20%)"],
 spi:["Espírito","+5 mana e +1 de resistência mágica"]
};
export const physical = ["basic","cleave","bash","execution","shot","venom","pierce","snare"];
// Turnos completos em que a ação fica indisponível após o uso.
const waits={damage:1,curse:3,guard:2,heal:3,stun:4,drain:4,summon:4};
export function cooldown(id,skill){
 if(id==="basic"||id==="brace")return 0;
 if(id==="potion")return 3;
 if(skill.cd)return skill.cd;
 return waits[skill.kind]+(skill.unlockLevel && skill.kind==="damage"?2:0);
}
export const patterns={
 scout:{name:"Estocada",every:4,extra:14},
 guardian:{name:"Martelo da cripta",every:3,extra:32},
 overseer:{name:"Eclipse abissal",every:3,extra:77,magic:true}
};
export function intent(b,e,stats){
 const move=patterns[b.enemyId];
 const special=move && b.turn%move.every===0;
 const name=special?move.name:"Ataque comum";
 const magic=special&&move.magic;
 const base=Math.max(3,e.attack+(special?move.extra:0)-stats.defense-(magic?stats.resist:0));
 const summon=!special&&b.turn%2===0&&b.summon?.hp>0;
 return {special,name,base,magic,summon};
}
