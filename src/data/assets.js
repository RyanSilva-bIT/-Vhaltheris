// Mapeie os arquivos neste módulo para substituir artes sem tocar nas regras.
export const ASSETS = {
  scenes:{town:"assets/town.png",dungeon:"assets/dungeon.png"},
  sprites:Object.fromEntries(["necromancer","warrior","priest","warlock","shaman","archer","skeleton","guardian"].map(id=>[id,"assets/sprites/"+id+".png"])),
  icons:Object.fromEntries(["staff","sword","bow","armor","ring","potion","herb","wood","ore","crystal","crystalBlue","bone","core","book"].map(id=>[id,"assets/icons/"+id+".png"]))
};
