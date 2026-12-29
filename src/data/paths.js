// Cada par concede uma técnica no nível 2 e outra no nível 4.
// Os identificadores permanecem estáveis para preservar a maestria.
const art=(id,name,icon,cost,cd,kind,power,description,extra={})=>({
 id,name,icon,cost,cd,kind,power,description,scale:1,...extra
});
const catalog={
 assassin:[
  art("silent","Execução Silenciosa","†",16,3,"damage",23,"Golpe físico. Soma 38 de dano se o alvo estiver abaixo de 40% dos PV.",{physical:true}),
  art("dance","Dança das Lâminas","⚔",20,3,"damage",32,"Quatro golpes físicos com críticos independentes.",{physical:true,hits:4,scale:1.45})],
 toxic:[
  art("acid","Veneno Corrosivo","☣",14,4,"damage",8,"Reduz a defesa em até 5 e causa 9 de dano por 4 turnos, incluindo este.",{physical:true}),
  art("detonate","Detonação Tóxica","✹",17,3,"damage",20,"Consome o veneno e soma 18 de dano por turno restante. Sem veneno, causa apenas o dano da adaga.",{physical:true})],
 shade:[
  art("mirror","Clone Sombrio","◈",15,5,"mirror",0,"Nos próximos 3 turnos, o clone repete 55% do dano direto. Turnos sem ataque também contam."),
  art("phase","Passo Dimensional","☾",18,4,"damage",17,"Evita o ataque inimigo e contra-ataca com as adagas. Também funciona contra golpes fortes.",{physical:true})],
 sovereign:[
  art("marshal","Marcha dos Ossos","♜",14,3,"damage",10,"Ataca e convoca um guarda se estiver sozinho. Se já houver um aliado, restaura 22 PV dele.",{rally:true}),
  art("legion","Ordem da Legião","♛",22,4,"damage",16,"Com aliado vivo, soma duas vezes o ataque dele ao golpe. O aliado ainda age normalmente.",{order:true})],
 ruin:[
  art("plague","Praga Funesta","☣",12,3,"curse",12,"Amaldiçoa por 3 turnos e causa 6 de dano por 3 pulsos, começando agora.",{duration:3,rot:6}),
  art("rupture","Romper o Selo","✧",18,3,"damage",19,"Consome a maldição após o golpe. Soma 10 de dano por turno restante antes do multiplicador.",{breakSeal:true})],
 soul:[
  art("siphon","Sede de Almas","☾",10,2,"drain",12,"Recupera metade do dano em vida. Abaixo de 50% dos PV, soma 14 de dano.",{desperate:14}),
  art("vessel","Vaso Espiritual","◈",8,4,"drain",18,"Drena metade do dano em vida e recupera até 23 de mana.",{manaGain:23})],
 vanguard:[
  art("bastion","Escudo de Ferro","⛨",10,2,"guard",24,"Bloqueia 24 após reduzir em 80% um golpe forte. Devolve metade do dano bloqueado.",{reflect:true}),
  art("ram","Aríete","◆",19,4,"stun",9,"Interrompe o inimigo e soma duas vezes sua defesa ao ataque físico.",{armorScale:2,physical:true})],
 berserker:[
  art("bloodaxe","Machado Rubro","⚔",9,2,"damage",26,"Sacrifica 10 PV. Soma 1 de dano físico a cada 4 PV perdidos, até +30.",{blood:10,fury:true,physical:true}),
  art("lastFang","Última Presa","☽",17,4,"drain",13,"Drena metade do dano físico. Abaixo de 50% dos PV, soma 26 de dano.",{desperate:26,physical:true})],
 oracle:[
  art("spring","Fonte de Luz","✚",5,3,"heal",32,"Restaura até 32 PV e 24 de mana.",{manaGain:24}),
  art("dawn","Aurora","☀",22,4,"damage",16,"Converte 20% da mana restante após o custo em dano adicional, sem consumi-la.",{reserve:true})],
 inquisitor:[
  art("brand","Estigma Solar","✴",12,3,"curse",18,"Marca por 2 turnos com +30% de dano recebido e restaura até 10 PV.",{duration:2,mend:10}),
  art("verdict","Veredito","✦",23,4,"damage",23,"Contra alvos amaldiçoados, interrompe a ação inimiga sem consumir a marca.",{silence:true})],
 pact:[
  art("tithe","Dízimo de Sangue","♢",5,4,"damage",16,"Paga 12 PV e restaura até 26 de mana. Cura seu aliado em até 24 PV.",{blood:12,manaGain:26,petHeal:24}),
  art("offering","Oferenda Abissal","♨",18,4,"damage",20,"Sacrifica o aliado vivo e soma seus PV restantes ao golpe. Libera Servo Abissal.",{sacrifice:true})],
 chaos:[
  art("cinder","Fogo Caótico","✷",17,2,"damage",14,"Queima por 3 pulsos de 8 de dano, incluindo o turno atual.",{rot:8}),
  art("flare","Colapso","✹",21,3,"damage",22,"Consome a queimadura e soma 18 de dano por pulso restante.",{ignite:true})],
 ancestral:[
  art("grove","Raízes da Vida","♧",12,3,"heal",30,"Recupera até 30 PV e cura seu espírito em até 28 PV.",{petHeal:28}),
  art("echo","Eco Ancestral","◉",20,4,"stun",10,"Interrompe o alvo. Se o espírito estiver vivo, recupera até 18 de mana.",{petMana:18})],
 tempest:[
  art("gale","Vento Cortante","ϟ",11,2,"damage",15,"Reduz em mais 1 turno a recarga de Raio Ancestral e Raízes da Terra.",{haste:["storm","earthbind"]}),
  art("thunder","Olho do Temporal","☈",23,4,"damage",24,"Contra golpe forte, soma 16 de dano e interrompe o ataque.",{counter:true})],
 hunter:[
  art("mark","Virote Marcador","◎",9,3,"curse",15,"Balestra · ignora defesa e marca por 3 turnos (+30% de dano recebido).",{duration:3,pierce:true,physical:true}),
  art("killshot","Disparo de Ruptura","➶",18,3,"damage",28,"Balestra · consome a marca para somar 12 de dano e interromper um golpe forte. Soma mais 32 se o alvo tiver até 40% dos PV.",{bolt:true,execute:true,physical:true})],
 ranger:[
  art("trip","Laço de Aço","⌘",15,4,"stun",12,"Interrompe o inimigo com um disparo físico e adianta Esquiva em 1 turno.",{haste:["dodge"],physical:true}),
  art("riposte","Contraflecha","➳",16,3,"damage",16,"Disparo físico. Contra golpe forte, interrompe e recupera até 15 PV.",{parry:true,physical:true})]
};
export const PATH_SKILLS=Object.fromEntries(Object.entries(catalog).flatMap(([branch,pair])=>
 pair.map((s,i)=>[s.id,{...s,branch,unlockLevel:i?4:2,color:["violet","gold"][i]}])));
export const pathArts=branch=>Object.values(PATH_SKILLS).filter(s=>s.branch===branch);
export const activeArts=p=>pathArts(p.branch).filter(s=>p.level>=s.unlockLevel).map(s=>s.id);
export const usableSkills=p=>[...p.knownSkills,...activeArts(p)];
