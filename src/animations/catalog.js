// Cada entrada registra desenho, cor, variação e destino sem afetar o combate.
const fx=(shape,color,variant=1,target="opponent")=>({shape,color,variant,target});
const self=(shape,color,n)=>fx(shape,color,n,"ally");
const summon=(color,n)=>fx("summon",color,n,"familiar");
export const effects={
 twin:fx("slash","#d7f2ff",2),stealth:self("wave","#9568db",2),cut:fx("slash","#d42e49",3),ambush:fx("slash","#d799ff",4),smoke:fx("swarm","#a8afc2",3),
 silent:fx("slash","#ff183e",1),dance:fx("slash","#ff677d",4),acid:fx("swarm","#b5ff33",2),detonate:fx("burst","#73ff55",3),mirror:self("wave","#933aff",3),phase:fx("slash","#bb69ff",3),
 basic:fx("slash","#ffe9bc"), brace:self("shield","#a3dbff",2),potion:self("heal","#ff6678",3),
 raise:summon("#bf82ff",1),curse:fx("seal","#c18aff",1),shadow:fx("orb","#a056fe",2),
 soulDrain:fx("drain","#86ffdd",2),boneGuard:self("bones","#fff2c5",1),
 marshal:summon("#ca91ff",3),legion:fx("volley","#b487ff",3),
 plague:fx("swarm","#95ff5d",3),rupture:fx("burst","#6bff90",3),
 siphon:fx("drain","#ff5e79",1),vessel:fx("drain","#ff305f",4),
 cleave:fx("slash","#ffa04b",2),fortify:self("shield","#e6b660",3),bash:fx("slam","#ffcf73",1),
 execution:fx("slam","#ff6439",3),warcry:self("wave","#ffb544",2),
 bastion:self("shield","#8ccaff",4),ram:fx("slam","#99e5ff",2),
 bloodaxe:fx("slash","#ff4047",3),lastFang:fx("drain","#ff794b",3),
 smite:fx("beam","#ffd159",1),heal:self("heal","#fff6a5",2),sanctuary:self("shield","#ffe599",1),
 radiance:fx("drain","#ffda76",3),blessing:self("heal","#ffdf63",4),
 spring:self("heal","#83f4ff",3),dawn:fx("beam","#ffbe45",4),
 brand:fx("seal","#ff9d3c",3),verdict:fx("beam","#fff4b5",2),
 abyss:fx("orb","#ef51ec",3),hex:fx("seal","#fc415d",2),imp:summon("#ff5440",2),
 voidChain:fx("chains","#ba74ff",2),consume:fx("drain","#ff74f1",2),
 tithe:self("wave","#f64074",3),offering:fx("burst","#f041a4",4),
 cinder:fx("fire","#e660ff",3),flare:fx("burst","#ff773b",2),
 storm:fx("lightning","#5ffaea",1),mend:self("heal","#62ffbd",2),spirit:summon("#5ff1ca",4),
 earthbind:fx("roots","#b4e56b",2),renewal:self("heal","#9eff69",4),
 grove:self("roots","#69fbb5",3),echo:fx("wave","#64facc",4),
 gale:fx("volley","#acfaff",2),thunder:fx("lightning","#98baff",3),
 shot:fx("volley","#e5feb1",1),venom:fx("volley","#95ed60",2),dodge:self("wave","#a2e0ff",1),
 pierce:fx("volley","#fff2a1",3),snare:fx("chains","#81ed9a",1),
 mark:fx("volley","#ff7745",2),killshot:fx("volley","#ffad51",4),
 trip:fx("chains","#efce81",3),riposte:fx("volley","#63daff",2),
 scout:fx("slash","#ffaf6c",2),guardian:fx("slam","#ff844e",4),
 overseer:fx("beam","#d481ff",3),enemy:fx("slash","#ff7563"),pet:fx("slash","#ba9cff",2),
 tick:fx("swarm","#beff64",1),burn:fx("fire","#ef75ff",1),reflect:fx("orb","#a0e1ff")
};
