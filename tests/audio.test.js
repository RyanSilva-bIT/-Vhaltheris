import {test} from "node:test";
import assert from "node:assert/strict";
import {statSync} from "node:fs";
import {CLASSES} from "../src/data/characters.js";
import {SKILLS} from "../src/data/skills.js";
import {effects} from "../src/animations/catalog.js";
import {music,ambient,scene,soundId} from "../src/audio/catalog.js";
import {setScene,unlock,cue} from "../src/audio/mixer.js";

test("Arquivos para habilidades, classes, inimigos, música e ambiente",()=>{
 const ids=new Set([...Object.keys(SKILLS),...Object.keys(effects),...Object.keys(CLASSES).map(c=>soundId("basic",c))]);
 for(const [group,list] of Object.entries({sfx:ids,music:Object.keys(music),ambient:Object.keys(ambient)})){
  for(const id of list)assert.ok(statSync(new URL('../assets/audio/'+group+'/'+id+'.mp3',import.meta.url)).size>500,id);
 }
});
test("Cenas de criação, Veyr, coleta e combate",()=>{
 assert.deepEqual(scene(null),["veil","rain"]);
 assert.deepEqual(scene({tab:"campaign"}),["veyr","tavern"]);
 assert.deepEqual(scene({tab:"professions"}),["road","forest"]);
 const s={tab:"battle",battle:{status:"active"}};
 assert.deepEqual(scene(s),["battle","crypt"]);
 s.battle.portalId="crypt";
 assert.deepEqual(scene(s),["boss","crypt"]);
 s.battle.status="won";
 assert.deepEqual(scene(s),["veyr","rain"]);
});
test("Web Audio simulado preserva a música entre turnos e descarta mudanças obsoletas",async()=>{
 const starts=[],stops=[];
 const connect=dest=>dest;
 const noop=()=>{};
 globalThis.document={hidden:false};
 globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>url.split('/').pop()});
 globalThis.AudioContext=class {
  state="running";currentTime=0;
  createGain(){return {connect,gain:{setTargetAtTime:noop,setValueAtTime:noop,linearRampToValueAtTime:noop,cancelScheduledValues:noop}};}
  createBufferSource(){return {connect,playbackRate:{},start(){starts.push(this.buffer)},stop(){stops.push(this.buffer)}};}
  decodeAudioData(data){return Promise.resolve(data);}
 };
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 const s={tab:"battle",battle:{status:"active"}};
 setScene(s);unlock();await flush();
 setScene(s);setScene({tab:"campaign"});setScene(s);await flush();
 assert.deepEqual(starts,["battle.mp3","crypt.mp3"]);
 s.battle.portalId="crypt";setScene(s);await flush();
 await cue("basic","necromancer");
 assert.deepEqual(stops,["battle.mp3"]);
 assert.deepEqual(starts.slice(2),["boss.mp3","basic-necromancer.mp3"]);
});
