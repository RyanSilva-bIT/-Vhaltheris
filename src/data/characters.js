// Conteúdo: raças e classes. Identificadores são estáveis para preservar os saves.
export const RACES = {
  human: {name:"Humano",glyph:"♜",description:"Versátil, resistente e adaptável.",bonus:{hp:10,mana:5,attack:2,defense:1},trait:"Adaptabilidade · +10 PV, +5 mana, +2 ataque e +1 defesa. Recupera 1 mana extra por turno."},
  elf: {name:"Elfo",glyph:"✧",description:"Herdeiro de antigas tradições arcanas.",bonus:{hp:0,mana:20,attack:3,defense:0},trait:"Mira élfica · +20 mana, +3 ataque e +3% de crítico."},
  dwarf: {name:"Anão",glyph:"⚒",description:"Fortaleza, metalurgia e conhecimento rúnico.",bonus:{hp:25,mana:0,attack:0,defense:3},trait:"Pele de pedra · +25 PV, +3 defesa e +2 resistência mágica."},
  orc: {name:"Orc",glyph:"⚔",description:"Coragem e força das tradições dos clãs.",bonus:{hp:15,mana:0,attack:4,defense:1},trait:"Fúria · +15 PV, +4 ataque, +1 defesa e +3 ataque abaixo de metade da vida."},
  undead: {name:"Morto-vivo",glyph:"☠",description:"Uma consciência que sobreviveu à morte.",bonus:{hp:15,mana:15,attack:1,defense:0},trait:"Legião morta · +15 PV, +15 mana, +1 ataque e +2 de dano de invocações."},
  abyssal: {name:"Demoníaco",glyph:"◇",description:"Descendente dos antigos domínios abissais.",bonus:{hp:0,mana:15,attack:3,defense:1},trait:"Sangue abissal · +15 mana, +3 ataque, +1 defesa e +2 dano mágico."},
};
export const CLASSES = {
  necromancer: {name:"Necromante",icon:"☠",role:"Invocação e maldições",description:"Comande os mortos e enfraqueça seus inimigos.",sprite:"necromancer",stats:{hp:100,mana:100,attack:12,defense:3},skills:["basic","raise","curse","shadow"],unlock:["soulDrain","boneGuard"],branches:["sovereign","ruin","soul"],weapon:"staff"},
  warrior: {name:"Guerreiro",icon:"⚔",role:"Dano físico e proteção",description:"Resista aos ataques e golpeie com determinação.",sprite:"warrior",stats:{hp:135,mana:65,attack:15,defense:7},skills:["basic","cleave","fortify","bash"],unlock:["execution","warcry"],branches:["vanguard","berserker"],weapon:"sword"},
  priest: {name:"Sacerdote",icon:"✦",role:"Cura e proteção",description:"Domine a luz e preserve a vida.",sprite:"priest",stats:{hp:110,mana:100,attack:11,defense:4},skills:["basic","smite","heal","sanctuary"],unlock:["radiance","blessing"],branches:["oracle","inquisitor"],weapon:"mace"},
  warlock: {name:"Bruxo",icon:"◇",role:"Energia abissal e pactos",description:"Controle forças proibidas e criaturas do abismo.",sprite:"warlock",stats:{hp:95,mana:115,attack:14,defense:3},skills:["basic","abyss","hex","imp"],unlock:["voidChain","consume"],branches:["pact","chaos"],weapon:"tome"},
  shaman: {name:"Xamã",icon:"◈",role:"Espíritos e natureza",description:"Canalize a força da terra e dos ancestrais.",sprite:"shaman",stats:{hp:115,mana:95,attack:12,defense:4},skills:["basic","storm","mend","spirit"],unlock:["earthbind","renewal"],branches:["ancestral","tempest"],weapon:"totem"},
  rogue:{name:"Ladino",icon:"⚔",role:"Furtividade e críticos",description:"Instinto Assassino · +8 pontos percentuais de crítico. Usa couro e adagas duplas.",sprite:"rogue",stats:{hp:101,mana:88,attack:15,defense:4},skills:["basic","twin","stealth","cut"],unlock:["ambush","smoke"],branches:["assassin","toxic","shade"],weapon:"daggers"},
  archer: {name:"Arqueiro",icon:"➶",role:"Precisão e controle",description:"Elimine inimigos à distância com precisão e tática.",sprite:"archer",stats:{hp:105,mana:80,attack:15,defense:4},skills:["basic","shot","venom","dodge"],unlock:["pierce","snare"],branches:["hunter","ranger"],weapon:"bow"},
};
export const BRANCHES = {
  assassin:{name:"Assassino",description:"Golpes críticos e execução.",attack:4,dex:2},
  toxic:{name:"Alquimista Sombrio",description:"Corrosão e venenos.",mana:18,hp:12},
  shade:{name:"Andarilho das Sombras",description:"Evasão e ataques do clone.",agi:5,mana:12},
  sovereign:{name:"Soberano dos Mortos",description:"Fortalece suas criaturas invocadas.",summonBonus:8},
  ruin:{name:"Mestre das Maldições",description:"Aumenta o dano de habilidades e magia.",attack:5},
  soul:{name:"Devorador de Almas",description:"Aumenta os recursos vitais e o dano.",hp:20,attack:2},
  vanguard:{name:"Vanguarda",description:"Defesa e resistência aprimoradas.",hp:25,defense:3},
  berserker:{name:"Berserker",description:"Poder ofensivo ampliado.",attack:7},
  oracle:{name:"Oráculo",description:"Mais mana para curas e proteção.",mana:35},
  inquisitor:{name:"Inquisidor",description:"Julgamentos mais poderosos.",attack:6},
  pact:{name:"Senhor dos Pactos",description:"Invocações mais fortes.",summonBonus:8},
  chaos:{name:"Arauto do Caos",description:"Ataque abissal ampliado.",attack:7},
  ancestral:{name:"Guardião Ancestral",description:"Espíritos fortalecidos e maior vitalidade.",summonBonus:7,hp:15},
  tempest:{name:"Senhor da Tempestade",description:"Magias ofensivas fortalecidas.",attack:6,mana:10},
  hunter:{name:"Caçador",description:"Especialista em balestras. Marque a presa e interrompa golpes fortes.",attack:7},
  ranger:{name:"Sentinela",description:"Resistência de longo alcance.",defense:3,hp:15},
};
