import {CLASSES,BRANCHES} from "../src/data/characters.js";
import {pathArts} from "../src/data/paths.js";
const hints={
 sovereign:"Invoque antes de dar a ordem. A Marcha também cura um esqueleto já presente.",
 ruin:"Aplique a Praga e rompa o selo no turno seguinte para aproveitar os três turnos de maldição.",
 soul:"Combine o Vaso com Ceifa de Almas para manter a mana. A Sede ganha dano abaixo da metade da vida.",
 vanguard:"Use o escudo no golpe forte e guarde o Aríete para interromper o próximo.",
 berserker:"O machado reduz sua vida e intensifica o ataque. Reserve a Presa para se curar.",
 oracle:"Reponha mana com a Fonte antes de usar Aurora.",
 inquisitor:"Marque o alvo na véspera do golpe forte e interrompa com o Veredito.",
 pact:"Convoque o Servo. Recupere a vida dele com o Dízimo antes de sacrificá-lo.",
 chaos:"Use Colapso logo após Fogo Caótico para consumir dois pulsos.",
 ancestral:"Mantenha o espírito vivo até o Eco para recuperar mana ao interromper.",
 tempest:"Use o Vento após Raízes da Terra. Reserve o Olho para um golpe forte.",
 assassin:"Use Furtividade antes de uma sequência de golpes.",
 toxic:"Aplique Veneno Corrosivo antes da Detonação Tóxica.",
 shade:"Ataque nos três turnos seguintes ao Clone Sombrio.",
 hunter:"Use o Virote Marcador e guarde a Ruptura para interromper um golpe forte.",
 ranger:"Alterne as duas interrupções contra os golpes fortes. Contraflecha só interrompe esses golpes."
};
console.log("# Vhaltheris • Guia de especializações\n\nEm Habilidades, escolha um ramo a partir do nível 2. A primeira escolha é grátis. Cada troca custa 2 cristais E. A maestria é mantida. A recarga indica quantos turnos completos é preciso esperar.\n");
const labels={dex:"destreza",agi:"agilidade",hp:"PV",mana:"mana",attack:"ataque",defense:"defesa",summonBonus:"ataque da invocação"};
for(const cl of Object.values(CLASSES)){
 console.log("## "+cl.name+"\n");
 for(const key of cl.branches){
  const b=BRANCHES[key];
  console.log("### "+b.name+"\n\n"+Object.entries(b).filter(([k])=>labels[k]).map(([k,v])=>"+"+v+" "+labels[k]).join(" · ")+"\n");
  for(const s of pathArts(key))console.log("- **"+s.name+"** · Nv. "+s.unlockLevel+" · "+s.cost+" MP · "+s.cd+" turnos. "+s.description);
  console.log("\n"+hints[key]+"\n");
 }
}
