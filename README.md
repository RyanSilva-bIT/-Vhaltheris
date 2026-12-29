# Vhaltheris — Crônicas do Véu

Alpha 0.6.0 · RPG de fantasia sombria para um jogador, com combate por turnos.

[Jogar pelo GitHub Pages](https://ryansilva-bit.github.io/-Vhaltheris/)

Escolha uma das seis raças e uma das sete classes. Comece a campanha em Veyr, explore os portais e use os cristais para fabricar equipamentos. A primeira especialização é gratuita no nível 2. Consulte o [guia de ramificações](RAMIFICACOES.md).

O navegador salva a partida localmente. Use o mesmo navegador, perfil e endereço para continuar jogando.

## Desenvolvimento

Abra a pasta no VS Code e use Live Server no arquivo index.html. Outra opção é executar `python -m http.server 8000` nesta pasta e abrir http://localhost:8000. Mantenha a estrutura das pastas ao publicar. O site usa módulos JavaScript e requer um servidor HTTP.

Use Node.js 24 e `npm test` para executar os testes. Os dados ficam em src/data, as regras em src/engine e as telas em src/ui. As imagens e o áudio ficam em assets.
