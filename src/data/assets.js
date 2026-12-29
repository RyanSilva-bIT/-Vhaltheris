import {asset} from "../runtime.js";
import {RACES,CLASSES} from "./characters.js";
// Mapeie os arquivos neste módulo para substituir artes sem tocar nas regras.
export const heroId=({raceId,classId,skeletal,branch})=>(raceId==="dwarf"&&skeletal?"dwarfBones":raceId)+"/"+(CLASSES[classId]?.branches.includes(branch)?branch:classId);
export const ASSETS = {
  sprites:Object.fromEntries(["necromancer","warrior","priest","warlock","shaman","archer","skeleton","guardian"].map(id=>[id,"assets/sprites/"+id+".png"])),
  icons:Object.fromEntries(["daggers","crossbow","staff","sword","bow","armor","ring","potion","herb","wood","ore","crystal","crystalBlue","bone","core","book"].map(id=>[id,"assets/icons/"+id+".png"]))
};

ASSETS.sprites.rogue="assets/heroes/human/rogue.webp";
for(const raceId of [...Object.keys(RACES),"dwarfBones"]){
 for(const classId of Object.keys(CLASSES)){
  for(const branch of [null,...CLASSES[classId].branches]){
  const id=heroId({raceId,classId,branch});
  ASSETS.sprites[id]="assets/heroes/"+id+".webp";
  }
 }
}

for(const group of [ASSETS.icons,ASSETS.sprites])for(const key in group)group[key]=asset(group[key]);
