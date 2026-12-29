// Cada encontro reutiliza o padrão de ataque e a arte de um inimigo existente.
function foe(id,name,hp,attack,defense,level,xp,gold,item){
 return {id,name,hp,attack,defense,level,xp,gold,loot:[{item,chance:1,min:1,max:1}]};
}
export const dungeons={
 crypt:{
  gate:"O guardião sem rosto",opening:"Você atravessa o portal Rank E. O cheiro de cera queimada cobre a cripta. Um guardião ergue a lança e pergunta quem vem reclamar os mortos.",
  speech:"“Meu irmão ficou sob os espinhos. Se encontrar o anel dele, devolva-o à água. E lembre-se, o sino da cripta só toca pelos vivos.”",
  clue:"O sino dos vivos",trial:"Três nichos cercam um sino. Uma inscrição pergunta por quem ele deve tocar. Lá embaixo, o Guardião das Ruínas arrasta o martelo.",
  answers:["Pelos vivos","Pelos mortos","Pelos reis"],correct:0,
  bossText:"Você entra na sala do trono de Vhalmor. O Guardião das Ruínas segura uma corrente ligada ao coração da cripta. Derrube-o para libertar os mortos.",
  roads:[
   ["Capela de sal","Ajoelhar-se no altar","Uma luz atravessa os vitrais. A bênção da capela endurece sua pele. O sacristão desembainha uma lâmina."],
   ["Ossuário de espinhos","Buscar o anel entre os ossos","Você encontra um anel e cristais. Espinhos rasgam sua proteção. Um caçador salta do teto."],
   ["Galeria dos sinos","Cortar as cordas","O bronze cai sobre os túmulos. A vibração percorre sua arma e desperta um cavaleiro."]],
  gateFoe:foe("scout","Guardião do Limiar",81,12,2,1,12,6,"bone"),
  foes:[foe("scout","Sacristão Oco",115,15,3,2,20,9,"bone"),foe("scout","Caçador de Ossos",108,14,2,2,20,10,"bone"),foe("guardian","Cavaleiro do Sino",128,15,3,2,20,11,"etherE")]
 },
 abyss:{
  gate:"A sentinela da maré",opening:"Você atravessa o portal Rank D. Um rio negro corre para o alto. Na ponte, a sentinela aponta uma espada de vidro para a sua sombra.",
  speech:"“Traga o selo dos meus companheiros. A Fenda roubou minha voz. Quem me ouve fala com o eco. Não responda quando o espelho chamar seu nome.”",
  clue:"O eco exige silêncio",trial:"O espelho da Fenda murmura seu nome com a voz de alguém que você perdeu. Uma mão surge atrás do vidro.",
  answers:["Dizer seu nome","Chamar a sentinela","Ficar em silêncio"],correct:2,
  bossText:"O reflexo se desfaz e revela o trono submerso. O Vigia Abissal abre o olho acima da correnteza. A cada terceiro turno ele invoca o Eclipse.",
  roads:[
   ["Farol submerso","Acender o farol","A chama azul envolve sua armadura. Um mergulhador morto escala a escadaria."],
   ["Recife de vidro","Extrair os cristais","Você recupera o selo de uma expedição e cristais de Éter. Lascas atravessam a armadura. Algo se move na água."],
   ["Ponte das correntes","Partir os elos","Os elos liberam energia para sua arma. Do outro lado, um carrasco levanta o machado."]],
  gateFoe:foe("guardian","Sentinela da Maré",166,18,4,3,24,10,"etherE"),
  foes:[foe("guardian","Mergulhador Afogado",215,20,5,4,36,17,"core"),foe("scout","Devorador de Vidro",193,21,4,4,36,19,"etherE"),foe("guardian","Carrasco das Correntes",229,21,5,4,36,20,"etherD")]
 }
};
