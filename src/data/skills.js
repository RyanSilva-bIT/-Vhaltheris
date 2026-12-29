import {PATH_SKILLS} from "./paths.js";
// Para adicionar habilidades, combine os tipos já implementados no motor de combate.
// scale = fração do ataque do personagem adicionada à potência base.
export const SKILLS = {
  ...PATH_SKILLS,
  basic:{name:"Ataque básico",icon:"⚔",color:"steel",cost:0,kind:"damage",power:6,scale:1,description:"Ataque sem consumir mana."},
  raise:{name:"Erguer Esqueleto",icon:"☠",color:"bone",cost:18,kind:"summon",summon:{name:"Esqueleto",sprite:"skeleton",hp:42,attack:12},description:"Invoca um esqueleto que ataca a cada turno. Se já existir, restaura sua vida."},
  curse:{name:"Maldição da Ruína",icon:"☩",color:"violet",cost:15,kind:"curse",power:14,scale:.6,duration:3,description:"Inflige dano e aumenta em 30% o dano recebido pelo inimigo durante 3 turnos."},
  shadow:{name:"Rajada Sombria",icon:"✦",color:"violet",cost:14,kind:"damage",power:22,scale:1.1,description:"Dispara energia sombria causando dano mágico."},
  soulDrain:{name:"Ceifa de Almas",icon:"☾",color:"teal",cost:24,kind:"drain",power:29,scale:1.1,unlockLevel:2,description:"Drena a essência inimiga e restaura 50% do dano causado em vida."},
  boneGuard:{name:"Armadura de Ossos",icon:"◈",color:"bone",cost:20,kind:"guard",power:30,unlockLevel:3,description:"Absorve até 30 pontos do próximo ataque. Contra golpe forte, reduz primeiro 80% do dano."},
  cleave:{name:"Golpe Devastador",icon:"⚔",color:"amber",cost:15,kind:"damage",power:25,scale:1.2,description:"Golpeia com força e causa dano físico."},
  fortify:{name:"Fortificar",icon:"⛨",color:"steel",cost:14,kind:"guard",power:34,description:"Absorve até 34 pontos do próximo ataque. Contra golpe forte, reduz primeiro 80% do dano."},
  bash:{name:"Investida",icon:"◆",color:"amber",cost:20,kind:"stun",power:16,scale:1,duration:1,description:"Causa dano e impede o contra-ataque inimigo."},
  execution:{name:"Execução",icon:"✦",color:"amber",cost:25,kind:"damage",power:42,scale:1.3,unlockLevel:2,description:"Um poderoso golpe concentrado."},
  warcry:{name:"Grito de Guerra",icon:"◈",color:"amber",cost:18,kind:"heal",power:30,unlockLevel:3,description:"Recupera 30 PV."},
  smite:{name:"Julgamento",icon:"✦",color:"gold",cost:15,kind:"damage",power:30,scale:1.1,description:"Invoca luz sagrada sobre o alvo."},
  heal:{name:"Oração Curativa",icon:"✚",color:"green",cost:16,kind:"heal",power:37,description:"Restaura 37 pontos de vida."},
  sanctuary:{name:"Santuário",icon:"⛨",color:"gold",cost:18,kind:"guard",power:32,description:"Cria uma proteção contra o próximo ataque. Contra golpe forte, reduz primeiro 80% do dano."},
  radiance:{name:"Radiância",icon:"☀",color:"gold",cost:25,kind:"drain",power:43,scale:1.1,unlockLevel:2,description:"Causa dano e restaura vida."},
  blessing:{name:"Bênção Maior",icon:"✚",color:"green",cost:26,kind:"heal",power:65,unlockLevel:3,description:"Restaura 65 PV."},
  abyss:{name:"Lança do Abismo",icon:"◆",color:"violet",cost:16,kind:"damage",power:28,scale:1.1,description:"Concentra energia abissal num único impacto."},
  hex:{name:"Pacto da Ruína",icon:"☩",color:"violet",cost:14,kind:"curse",power:12,scale:.7,duration:3,description:"Amaldiçoa o alvo e aumenta o dano recebido em 30%."},
  imp:{name:"Servo Abissal",icon:"✹",color:"red",cost:19,kind:"summon",summon:{name:"Servo Abissal",sprite:"guardian",hp:36,attack:15},description:"Invoca um servo que ataca ao final de cada turno."},
  voidChain:{name:"Correntes do Vazio",icon:"⛓",color:"violet",cost:26,kind:"stun",power:25,scale:1,duration:1,unlockLevel:2,description:"Aprisiona o alvo e impede seu próximo ataque."},
  consume:{name:"Consumir Essência",icon:"☾",color:"teal",cost:24,kind:"drain",power:31,scale:1.2,unlockLevel:3,description:"Absorve parte da vida do alvo."},
  storm:{name:"Raio Ancestral",icon:"✦",color:"teal",cost:14,kind:"damage",power:23,scale:1.1,description:"Dispara uma descarga espiritual."},
  mend:{name:"Fluxo Vital",icon:"✚",color:"green",cost:16,kind:"heal",power:32,description:"Restaura 32 PV."},
  spirit:{name:"Espírito Guardião",icon:"◇",color:"teal",cost:19,kind:"summon",summon:{name:"Espírito Guardião",sprite:"skeleton",hp:45,attack:11},description:"Invoca um aliado espiritual."},
  earthbind:{name:"Raízes da Terra",icon:"⌘",color:"green",cost:22,kind:"stun",power:22,scale:1,duration:1,unlockLevel:2,description:"Prende o alvo durante um turno."},
  renewal:{name:"Renovação",icon:"✚",color:"green",cost:25,kind:"heal",power:60,unlockLevel:3,description:"Recupera 60 PV."},
  shot:{name:"Tiro Preciso",icon:"➶",color:"green",cost:13,kind:"damage",power:24,scale:1.2,description:"Uma flecha certeira de alto dano."},
  venom:{name:"Flecha Envenenada",icon:"➶",color:"teal",cost:17,kind:"curse",power:17,scale:.8,duration:3,description:"Enfraquece o alvo durante três turnos."},
  dodge:{name:"Esquiva",icon:"◈",color:"steel",cost:15,kind:"guard",power:35,description:"Evita até 35 pontos de dano no próximo ataque. Contra golpe forte, reduz primeiro 80% do dano."},
  pierce:{name:"Tiro Perfurante",icon:"➶",color:"gold",cost:23,kind:"damage",power:39,scale:1.3,unlockLevel:2,description:"Perfura as defesas do adversário."},
  snare:{name:"Armadilha",icon:"⌘",color:"green",cost:22,kind:"stun",power:22,scale:1,duration:1,unlockLevel:3,description:"Imobiliza o inimigo por um turno."}
};
export const EFFECT_LABELS = {damage:"Dano",summon:"Invocação",curse:"Maldição",guard:"Proteção",heal:"Cura",drain:"Drenagem",stun:"Controle"};
