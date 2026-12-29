// Metades espelhadas na grade de 16 pixels. Paleta por origem e acabamento.
const shapes={
 accessory:["........","......cc",".....cgh","....ccgg","...ohccg","..ohlccc",".ohcllcc",".olcmdoo",".olcmo..",".omcmo..",".omclo..","..olclo.","...olclo","....ollc","......oo"],
 neck:[".c......",".hc.....","..lc....","...hc...","....lc..",".....hc.","......cc",".....occ","....ocgh","...ochgg","...ocggg","....ocgg",".....ocg","......oc",".......o"],
 wrist:["....ohcc","..ohclll",".ocllmdd",".clmddoo",".chldocc",".olccchh",".omlcggg",".ohllcgg",".olmlcgg",".occlccc",".omlccch","..odmlcc","....ooll","......oo"],
 relic:[".......c","....c.ch","....lchc","..c.chgg","..lcchgg","...lcggg",".chccggg","...lchgg","...clcgg","..clhlcg","..l.clhc","....l.ch","......lc",".......l"],
 shield:["......cc","...ccchh","ccchhlll","chlllmmh","clmmmdmh","clmddmch","clmdmchh",".cldmchh",".clmdmch","..clmdmh","..cllmmh","...cllmh","....cllh",".....cch",".......c"],
 mace:[".......c","......ch",".....olm","....olhh","....ohcc","....olhh",".....olm","......cc",".......m",".......l",".......m",".......l",".......m",".......c"],
 totem:["....c..h","....lh.h","....olhc",".....och",".....olm","....chhl",".....omm","......cl",".......l","......cm",".......l",".......m",".......l",".......c"],
 helmet:["......co","....cohh","...ohhhl","..ohlllm","..olmmml",".ollllhh",".ommmccc",".olddddh",".ohllddl",".omllldm",".ommmlld","..ommlld","..odmmll","....odml","......oo"],
 armor:["..cc....",".chho..o","ohhlhooc","olllmhhl","ommmlhhl","odmllmlm",".oolllmc","..omlllc","..odmlll","...ommmh","...occcc","..ochhlm","..omlllm",".ommmddd",".ooo...."],
 boots:["........",".cccccc.",".ohhhho.",".olllmo.","..olmmdo","..occcco","..ohlmmo","..olllmo","..ommldo",".ohhlmmo",".olllmmo","ohllmmmo","occcccco","oddddddo","ooooooo."]
};
export function gearIcon(item){
 const dark=item.material==="cloth"||item.setId==="abyssal";
 const colors={g:({red:"#ee5362",blue:"#33cdff",green:"#62efa7",violet:"#c48bff",gold:"#ffce53"})[item.gem],o:"#080e19",d:"#232029",m:dark?"#4d397e":"#4a5e70",l:dark?"#9870bf":"#8499a4",h:dark?"#e0c6ff":"#d6e6df",c:item.forged||item.rarity==="rare"?"#ffbc54":dark?"#60ded9":"#ad8361"};
 if(item.material==="leather")Object.assign(colors,{m:"#76422f",l:"#ba744c",h:"#f5c494"});
 if(item.material==="plate")Object.assign(colors,{m:"#475977",l:"#96afc0",h:"#effbff"});
 let cells="";
 shapes[item.gem||item.setId?item.slot:item.icon].forEach((row,y)=>[...row].forEach((key,x)=>{
  if(colors[key])cells+='<path fill="'+colors[key]+'" d="M'+x+' '+(y+1)+'h1v1h-1zM'+(15-x)+' '+(y+1)+'h1v1h-1z"/>';
 }));
 return "data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 17" shape-rendering="crispEdges">'+cells+'</svg>');
}
