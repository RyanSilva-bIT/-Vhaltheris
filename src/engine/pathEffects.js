import {intent} from "../data/balance.js";

// Executado após pagar mana, antes do dano e da ação do aliado.
export function pathEffects(s,b,p,e,stats,events){
 const note=text=>events.push({text,kind:"magic"});
 const ally=b.summon?.hp>0?b.summon:null;
 const heavy=intent(b,e,stats).special;
 let bonus=0;
 if(s.blood){p.hp-=s.blood;note("Sacrifício: −"+s.blood+" PV.");}
 if(s.rally&&!ally){
   b.summon={name:"Guarda Ósseo",sprite:"skeleton",hp:32,maxHp:32,attack:9+(stats.summonBonus||0)};
   note("Guarda Ósseo invocado.");
 }
 if(ally&&(s.rally||s.petHeal)){
   const gain=Math.min(ally.maxHp-ally.hp,s.petHeal||22);
   ally.hp+=gain;note(ally.name+": +"+gain+" PV.");
 }
 if(s.order&&ally)bonus+=2*ally.attack;
 if(s.breakSeal)bonus+=10*b.curse;
 if(s.desperate&&p.hp<stats.hp/2)bonus+=s.desperate;
 if(s.armorScale)bonus+=s.armorScale*stats.defense;
 if(s.fury)bonus+=Math.min(30,Math.floor((stats.hp-p.hp)/4));
 if(s.reserve)bonus+=Math.floor(p.mana/5);
 if(s.sacrifice&&ally){
   bonus+=ally.hp;b.summon=null;b.wait.imp=0;note("Oferenda aceita. Servo disponível.");
 }
 if(s.rot)b.dot={ticks:3,damage:s.rot,name:s.name};
 if(s.ignite&&b.dot){bonus+=18*b.dot.ticks;b.dot=null;}
 if(s.counter&&heavy)bonus+=16;
 const rupture=s.bolt&&b.boltMark>0;
 if(rupture){
   bonus+=12;b.boltMark=0;
   note("Marca consumida · +12 de dano.");
 }
 if(s.execute&&b.enemyHp<=e.hp*.4)bonus+=32;
 if(s.pierce)bonus+=e.defense;
 for(const id of s.haste||[])b.wait[id]=Math.max(0,(b.wait[id]||0)-1);
 const mana=Math.min(stats.mana-p.mana,s.manaGain||(ally&&s.petMana)||0);
 const hp=Math.min(stats.hp-p.hp,s.mend||(s.parry&&heavy?15:0));
 if(mana){p.mana+=mana;note("Mana: +"+mana);}
 if(hp){p.hp+=hp;note("Vida: +"+hp);}
 const stop=Boolean((rupture&&heavy)||(s.silence&&b.curse)||((s.counter||s.parry)&&heavy));
 if(stop)note("Ataque inimigo interrompido.");
 return {bonus,stop};
}
