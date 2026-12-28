# Vhaltheris — Crônicas do Véu (0.2.0-alpha)

Protótipo modular de RPG por turnos. Este projeto é inteiramente client-side, com HTML, CSS e módulos JavaScript ES, sem dependências obrigatórias para jogar.

## Executar no VS Code
1. Extraia o ZIP e abra a pasta que contém index.html no VS Code.
2. Abra index.html com a extensão Live Server.
3. Não abra index.html pelo sistema de arquivos: os módulos ES precisam de um servidor HTTP local.
4. Crie seu personagem e aceite a primeira missão. A campanha libera a Cripta Rank E. O portal Rank D exige nível 3.

Para testar as regras, instale Node.js (se ainda não estiver instalado) e execute `npm test` no terminal da pasta; não é necessário `npm install`.

## Organização
- `index.html`: entrada da aplicação.
- `styles/base.css`: paleta, tipografia e componentes comuns.
- `styles/game.css`: telas, layout, combate e responsividade.
- `src/data/characters.js`: raças, classes e especializações.
- `src/data/skills.js`: habilidades e parâmetros.
- `src/data/items.js`: itens, raridades, profissões e receitas.
- `src/data/world.js`: inimigos, campanha e portais.
- `src/data/assets.js`: caminhos das imagens.
- `src/engine/state.js`: estado do personagem, atributos e salvamento.
- `src/engine/combat.js`: turnos, efeitos, vitória, entrada de portais.
- `src/engine/economy.js`: loot, coleta, crafting, equipamento.
- `src/engine/progression.js`: níveis, aprendizagem e builds.
- `src/engine/adventure.js`: avanço da campanha.
- `src/ui/`: renderização das telas, sem regras centrais.
- `src/app.js`: eventos da interface e integração entre módulos.
- `assets/`: ilustrações, sprites individuais e ícones provisórios.
- `tests/`: testes automatizados do motor.

## Como expandir
- Novos itens, habilidades baseadas em efeitos existentes, receitas e inimigos: acrescente registros aos catálogos em src/data.
- Novos efeitos: implemente um novo kind no motor de combate e descreva-o no catálogo.
- Novas imagens: troque o arquivo mantendo o nome ou altere assets.js. Cada sprite e ícone é um PNG independente.
- Novas telas: crie uma função de renderização em ui, registre no app.js e adicione a aba em components.js.
- Preserve os IDs de conteúdo existentes: o save guarda referências por identificador. Para alterar a estrutura do estado, adicione uma migração de versão futuramente.

## Escopo e limites
6 raças, 6 classes, combate contra 3 inimigos, dois portais jogáveis (E/D), campanha curta, inventário, loot probabilístico, crafting, coleta, maestria, aprendizado e especializações. As artes são originais geradas para referência temporária; as representações visuais são da classe, não de cada combinação racial. O balanceamento é inicial e deverá ser testado. Rank C a S são espaços para expansão, sem conteúdo jogável. A narrativa está programada: não há IA externa, contas, multiplayer, PvP, servidor ou banco remoto. Progresso armazenado no navegador; limpar os dados do site remove o save.

A fonte de verdade para regras permanece no motor. Antes de multiplayer, migre as regras e persistência para um servidor autoritativo, faça validação de ações e mantenha chaves de API fora do cliente.
