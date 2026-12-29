# Vhaltheris — Crônicas do Véu (0.5.3-alpha)

Protótipo modular de RPG por turnos. Este projeto é inteiramente client-side, com HTML, CSS e módulos JavaScript ES, sem dependências obrigatórias para jogar.

## Executar no VS Code
1. Extraia o ZIP e abra a pasta que contém index.html no VS Code.
2. Abra index.html com a extensão Live Server.
3. Não abra index.html pelo sistema de arquivos: os módulos ES precisam de um servidor HTTP local.
4. Crie seu personagem e aceite a primeira missão. A campanha libera a Cripta Rank E. O portal Rank D exige nível 3.

Para testar as regras, instale Node.js (se ainda não estiver instalado) e execute `npm test` no terminal da pasta; não é necessário `npm install`.

## Expedições e armas da Alpha 0.5.3

Entre na Cripta de Vhalmor (E) ou na Fenda do Vigia (D). Converse ou enfrente a sentinela, escolha um caminho entre três, supere a travessia e decida como lidar com o enigma. A rota e as escolhas ficam salvas. Ao voltar de outra aba, clique em **Batalha** ou **Retomar expedição**.

- Cada luta começa com vida e mana cheias. Abençoar ou ferir afeta somente a luta indicada. A rota do tesouro concede cristais ao vencer a travessia.
- Você mantém o saque das salas concluídas ao sair ou morrer. A próxima tentativa recomeça na entrada. Só o chefe conta como vitória no portal e libera as recompensas finais.
- Os textos e inimigos das salas ficam em `src/data/dungeons.js`. As escolhas ficam em `src/engine/expedition.js`. Para adicionar uma arma, consulte `src/data/arsenal.js`.
- Cada classe tem uma arma inicial e uma melhoria de forja. O guerreiro usa também um escudo, inicialmente o Broquel de Carvalho. Outras classes podem fabricar e guardar equipamento exclusivo, mas não usá-lo. As armaduras e os acessórios de uso geral permanecem livres.
- Saves antigos mantêm o progresso. Equipamentos incompatíveis vão para a bolsa e a arma inicial da classe ocupa o lugar da arma incompatível. Uma luta de portal já iniciada na 0.5.2 continua como chefe. Para preservar a partida use a mesma origem do navegador, incluindo a porta.
- `npm test` verifica regras e rotas. `node tools/runDungeon.js` percorre uma rota com cada classe nos dois portais. A Cripta vem após a missão inicial. A Fenda usa nível 5, arma e armadura de forja, habilidades da classe e oito pontos de vitalidade. A simulação usa rolagem fixa de 0,5 e o caminho de proteção.

## Armaduras da Alpha 0.5.2

As duas DGs têm três rolagens extras independentes por vitória. Você pode receber nenhuma, uma ou várias peças. As recompensas anteriores continuam disponíveis.

| Conjunto | Elmo | Peitoral | Botas | 2 peças | 3 peças | Extra com 3 forjadas |
|---|---:|---:|---:|---|---|---|
| Sentinela de Vhalmor (E) | 15% | 12% | 18% | +8 PV | +1 defesa | +10 PV |
| Vigia Abissal (D) | 18% | 15% | 21% | +10 mana | +2 ataque | +1 ataque e +6 PV |

Os bônus se acumulam. Use qualquer combinação de itens encontrados e forjados da mesma família. A Vigília exige Forja 1 e o Eclipse exige Forja 2. A forja usa ouro e materiais, sem consumir a peça encontrada. A Armadura Rúnica anterior continua sendo uma opção independente.

Em Inventário, confira a previsão de atributos antes de equipar. Retirar devolve a peça à bolsa. Saves da 0.5.1 ganham dois espaços vazios sem perder o peitoral atual. Para voltar à versão anterior, use uma cópia do save anterior.

Edite os atributos, receitas e chances em `src/data/armor.js`. As formas dos ícones ficam em `src/ui/gearIcons.js`. A interface e a comparação ficam em `src/ui/armor.js`.

## Áudio da Alpha 0.5.1

Clique ou pressione uma tecla para iniciar o áudio. Em **Áudio**, ajuste música, ambiente e efeitos separadamente ou silencie tudo. As preferências ficam no navegador. Abra `efeitos.html` pelo Live Server para experimentar as habilidades sem música e sem alterar o personagem salvo.

- `src/audio/catalog.js` associa as telas aos temas e aos ambientes. Há cinco temas instrumentais curtos em repetição para criação, Veyr, exploração, campanha em combate e guardiões dos portais.
- `src/audio/mixer.js` controla a reprodução, as transições graduais e a pausa quando a aba fica oculta.
- `assets/audio/music`, `ambient` e `sfx` contêm os MP3 originais criados com Sound e editados com cortes, camadas e transições. Para trocar um som, substitua o arquivo mantendo o nome. Para novas habilidades, use o identificador da habilidade como nome do MP3. O ataque básico usa `basic-<classe>.mp3`.
- Esta atualização mantém as regras e o formato de salvamento da 0.5.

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

## Alpha 0.3 • Balanceamento experimental

Para atualizar o GitHub, copie todo o conteúdo desta pasta para dentro da pasta do repositório existente, substituindo arquivos com o mesmo nome e preservando a pasta .git. Confira que index.html continua na raiz. Teste com Live Server e confira as alterações com git status antes de enviar.

O save usa a mesma chave da 0.2. No mesmo endereço e navegador, o primeiro carregamento guarda uma cópia local em vhaltheris-backup-02 se houver espaço. A migração encerra a luta em andamento, preserva itens e campanha, recalcula rank e credita pontos retroativos. O novo custo de XP pode conceder níveis. Live Server e GitHub Pages têm saves separados.

- Rank E até 20, D até 40, C até 60, B até 80, A até 100 e S a partir de 101. Sem limite de nível. Portais E e D independentes da promoção.
- Em Habilidades, distribua 2 pontos por nível após o primeiro. Redistribuir custa dois cristais E. Destreza aumenta crítico até 40%, agilidade aumenta esquiva até 20%. O bônus de inteligência afeta dano mágico direto e invocações. Força afeta ataques básicos de todos e habilidades físicas.
- A recarga conta turnos completos sem poder repetir a ação. O básico e Defender ficam sempre disponíveis. Defender reduz 80% do dano no turno e concede 9 de mana além da recuperação normal de 3. Golpes fortes sempre miram o jogador. Use proteção, defesa ou atordoamento.
- A Fenda abre após a Cripta e o nível 3. Nível 5 é a recomendação provisória. O Selo do Vigia usa cristais D e ouro. Perder não retira itens equipados. Poções gastas não voltam.
- Combate ainda é um encontro por portal. Campanha expandida, múltiplas salas, novas habilidades por ramificação e PvP ficam para etapas futuras.

### Como reproduzir os números
Use Node 20 ou posterior. As regras ficam em src/data/balance.js, world.js, items.js, skills.js e engine/state.js. Rode npm test após editar.
- node tools/levels.js > niveis.csv gera uma projeção de níveis para um humano necromante com equipamento inicial, sem atributos distribuídos. Vitórias partem de zero XP no nível. As linhas altas são projeções, sem novos inimigos implementados.
- node tools/simulate.js > simulacao.csv compara duas estratégias programadas em 8640 lutas. Para cada classe e cenário, são seis raças e 30 sementes por estratégia. repeat_pct alterna a primeira habilidade de dano direto disponível com ataque básico. tactical_pct prioriza interrupção ou proteção em turno forte, invocações, maldição e poções. As taxas são arredondadas e não representam jogadores reais. No nível 3 ou 5, as simulações usam a primeira ramificação, pontos em vitalidade e todas as habilidades disponíveis. gear=true usa Lâmina de Éter e Armadura Rúnica. Com esses itens, Guerreiro e Arqueiro ainda têm bons resultados mesmo com a rotação simples. O padrão de ataques fortes é previsível.

## Correção 0.3.1
O bônus de dano do Martelo da Cripta passou de 64 para 32. O Guardião ainda ataca forte nos turnos 3, 6 e 9. O restante do combate e o formato de save permanecem iguais.

## Alpha 0.4 • Ramificações
Veja RAMIFICACOES.md para os 13 caminhos e as 26 técnicas exclusivas. Requisitos e efeitos em src/data/paths.js, resolução dos efeitos em src/engine/pathEffects.js e prévia em src/ui/paths.js. Execute node tools/guide.js para imprimir o guia e npm test para validar as regras.

A 0.4 lê o save da 0.3.1 automaticamente no mesmo navegador e origem. A disponibilidade é calculada a partir do nível e do ramo ativo, inclusive para personagens antigos. As habilidades de classe continuam em knownSkills. Para obter a lista completa em novas telas ou simuladores use usableSkills(player). Os bônus passivos anteriores foram mantidos. O arquivo simulacao.csv é a referência histórica sem técnicas de ramo. O simulador antigo usa apenas habilidades base. As novas técnicas passaram por testes funcionais e ainda precisam de ajuste de dificuldade em jogo.

## Alpha 0.5 • Efeitos de combate

Abra index.html com Live Server. Na batalha use Efeitos para alternar entre 1×, 2× e desligado. O áudio começa na primeira interação e pode ser silenciado no painel Áudio. As preferências ficam no navegador. A preferência de movimento reduzido do sistema desativa a animação por padrão. O estado do jogo é salvo antes da apresentação de cada ação. Não há alteração de balanceamento ou de formato do save da versão 0.4.

Abra efeitos.html no mesmo servidor para ensaiar as técnicas, incluindo as dos ramos. Escolha uma classe, técnica e adversário. O ensaio prepara um personagem temporário e o turno do ataque forte inimigo. Algumas técnicas começam com invocação, marca ou queimadura para mostrar o combo. A prévia usa as mesmas preferências de reprodução do jogo, mas nunca grava personagem.

### Personalização
- src/animations/catalog.js associa cada identificador de habilidade à forma, cor, variante e alvo. Diferentes habilidades podem compartilhar uma forma.
- src/animations/draw.js desenha partículas e figuras em Canvas 2D com pixels ampliados. Os sprites de personagem continuam estáticos, com movimentos e filtros de CSS.
- src/animations/engine.js controla sequência, velocidade e efeitos de impacto. src/audio/mixer.js reproduz os sons.
- src/engine/combat.js registra o resultado em lastAction.visual para o reprodutor, sem novos sorteios.
- styles/animations.css define camada, rótulos e controles. src/animations/preview.js implementa a página de ensaio.
- npm test executa testes das regras e de apresentação em ambiente simulado. Para inspeção visual e de áudio, utilize efeitos.html em um navegador.
