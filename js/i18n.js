/**
 * i18n.js — Sistema bilíngue PT-BR / EN-US para o Matben
 * Chave no localStorage: matben_lang_v1 ("pt" | "en")
 * Exporta: t(key, params), formatNumber(value, decimals), formatCurrency(value)
 */
(function (global) {
  'use strict';

  const SUPPORTED_LANGS = ['pt', 'en'];
  const listeners = new Set();

  const DICTIONARIES = {
    pt: {
      // Marca e navegação
      'brand.name': 'Matben',
      'brand.tagline': 'Laboratório Visual de Matemática',
      'portal.title': 'Matben — Laboratório Visual de Matemática',
      'portal.subtitle': 'Mexa nas peças para enxergar como os números funcionam. Escolha um ciclo e uma trilha abaixo.',
      'portal.footer': 'Matben — Laboratório Visual de Matemática (Ensino Fundamental 1 e 2 • 100% offline)',
      'nav.back': 'Trilhas',
      'nav.backAria': 'Voltar para o portal Matben',
      'lang.switchAria': 'Alternar idioma entre Português e Inglês',
      'lang.ptLabel': 'Português (Brasil)',
      'lang.enLabel': 'English (US)',

      // Progresso e ações do portal
      'progress.overallLabel': 'Progresso geral',
      'progress.overallCount': '{completed} de {total} desafios ({percent}%)',
      'progress.ef1Label': 'Fundamental 1 (1º–5º)',
      'progress.ef2Label': 'Fundamental 2 (6º–9º)',
      'progress.cycleCount': '{completed}/{total} desafios',
      'progress.moduleBadge': '{completed}/{total} desafios',
      'progress.resetBtn': 'Resetar progresso',
      'progress.resetModalTitle': 'Resetar todo o progresso?',
      'progress.resetModalMsg': 'Todos os desafios concluídos voltarão para o início para você praticar novamente.',
      'progress.resetModalConfirm': 'Sim, resetar',
      'progress.resetModalCancel': 'Cancelar',
      'progress.resetDone': 'Progresso zerado. Você já pode começar as trilhas novamente!',
      'progress.ariaOverall': 'Porcentagem geral de desafios concluídos',
      'progress.ariaEf1': 'Progresso no Ensino Fundamental 1',
      'progress.ariaEf2': 'Progresso no Ensino Fundamental 2',

      // Abas de ciclo
      'tabs.cycleAria': 'Selecionar ciclo escolar',
      'tabs.ef1': 'Fundamental 1 (1º–5º ano)',
      'tabs.ef2': 'Fundamental 2 (6º–9º ano)',
      'section.ef1Heading': 'Trilhas do Fundamental 1 (1º ao 5º ano)',
      'section.ef2Heading': 'Trilhas do Fundamental 2 (6º ao 9º ano)',

      // Cards comuns
      'card.explore': 'Explorar',
      'card.comingSoon': 'Em breve',
      'card.challengesAria': 'Desafios concluídos',

      // Módulos EF1 (1 a 10)
      'mod.dezena.title': '1. Quadro de 10',
      'mod.dezena.desc': 'Monte números até 20 e descubra os amigos do 10 em dois quadros interativos.',
      'mod.base10.title': '2. Blocos Base 10',
      'mod.base10.desc': 'Junte cubinhos, barras e placas para ver dezenas e centenas se formarem.',
      'mod.multiplicacao.title': '3. Retângulo de Multiplicação',
      'mod.multiplicacao.desc': 'Monte grades e corte o retângulo em partes para entender a tabuada.',
      'mod.divisao.title': '4. Divisão Visual',
      'mod.divisao.desc': 'Distribua itens em grupos iguais e veja com clareza o quociente e o resto.',
      'mod.fracoes.title': '5. Barras de Frações',
      'mod.fracoes.desc': 'Encaixe barras coloridas e compare pedaços equivalentes e somas de frações.',
      'mod.decimais.title': '6. Decimais e Dinheiro',
      'mod.decimais.desc': 'Combine moedas na bandeja e veja o valor aparecer na reta numérica.',
      'mod.padroes.title': '7. Padrões e Igualdade',
      'mod.padroes.desc': 'Complete sequências visuais e equilibre somas na balança sem usar letras.',
      'mod.geometria.title': '8. Área, Perímetro e Simetria',
      'mod.geometria.desc': 'Pinte quadradinhos na malha para medir área, contorno e reflexos no espelho.',
      'mod.medidas.title': '9. Relógio e Régua',
      'mod.medidas.desc': 'Gire os ponteiros do relógio e meça objetos em centímetros e milímetros.',
      'mod.graficos.title': '10. Gráficos e Roleta',
      'mod.graficos.desc': 'Empilhe blocos em gráficos de barras e teste a sorte numa roleta divisível.',

      // Módulos EF2 (11 a 18)
      'mod.negativos.title': '11. Elevador de Subsolo',
      'mod.negativos.desc': 'Suba e desça andares acima e abaixo do térreo com números negativos.',
      'mod.balanca.title': '12. Balança de Equações',
      'mod.balanca.desc': 'Equilibre os dois pratos com ações simétricas para descobrir o valor de x.',
      'mod.porcentagem.title': '13. Grade de Porcentagem',
      'mod.porcentagem.desc': 'Pinte a grade 10×10 conectando porcentagem, fração, decimal e descontos.',
      'mod.proporcao.title': '14. Barras de Razão e Proporção',
      'mod.proporcao.desc': 'Escale receitas e misturas mantendo a proporção entre as duas barras.',
      'mod.potencias.title': '15. Potências e Raízes',
      'mod.potencias.desc': 'Explore quadrados e cubos perfeitos ligando área, volume e raízes.',
      'mod.angulos.title': '16. Ângulos e Triângulos',
      'mod.angulos.desc': 'Arraste o transferidor e os vértices do triângulo para provar a soma de 180°.',
      'mod.pitagoras.title': '17. Pitágoras Visual',
      'mod.pitagoras.desc': 'Ajuste os catetos e veja as áreas dos quadrados mostrarem a² + b² = c².',
      'mod.cartesiano.title': '18. Plano Cartesiano e Retas',
      'mod.cartesiano.desc': 'Arraste dois pontos na grade e acompanhe inclinação e intercepto em y = ax + b.',

      // Controlador de desafios e UI compartilhada
      'ui.modesAria': 'Modos e desafios do módulo',
      'ui.freeMode': 'Modo Livre',
      'ui.randomMode': 'Desafio Aleatório',
      'ui.nextRandom': 'Novo sorteio',
      'ui.challengeTab': 'Desafio {num}',
      'ui.challengeTabDone': 'Desafio {num} ✓',
      'ui.challengeTabAria': 'Desafio {num} ({level})',
      'ui.challengeTabDoneAria': 'Desafio {num} ({level}) — concluído',
      'ui.levelEasy': 'Fácil',
      'ui.levelMedium': 'Médio',
      'ui.levelHard': 'Difícil',
      'ui.levelRandom': 'Aleatório',
      'ui.defaultFreeInstruction': 'Explore livremente as peças e observe a expressão mudar em tempo real.',
      'ui.defaultSuccess': 'Muito bem! Você concluiu o Desafio {num}!',
      'ui.randomSuccess': 'Muito bem! Você acertou o Desafio Aleatório!',
      'ui.nextChallenge': 'Ir para o Desafio {num}',
      'ui.backToFree': 'Voltar ao Modo Livre',
      'ui.confirmTitle': 'Confirmar ação',
      'ui.confirmOk': 'Confirmar',
      'ui.confirmCancel': 'Cancelar',
      'ui.clear': 'Limpar',
      'ui.reset': 'Reiniciar',
      'ui.check': 'Verificar',

      // Mini Aula (modal de 3 cartões + áudio TTS)
      'lesson.reviewBtn': 'Rever aula',
      'lesson.reviewAria': 'Rever a mini aula deste módulo',
      'lesson.modalAria': 'Mini aula do módulo',
      'lesson.progress': '{step}/{total}',
      'lesson.step1Kicker': 'Ideia no mundo real',
      'lesson.step2Kicker': 'Exemplo visual pronto',
      'lesson.step3Kicker': 'Regra de ouro',
      'lesson.prev': 'Anterior',
      'lesson.next': 'Próximo',
      'lesson.skip': 'Pular',
      'lesson.start': 'Começar a testar',
      'lesson.listen': 'Ouvir',
      'lesson.stopAudio': 'Parar',
      'lesson.listenAria': 'Ouvir este cartão em voz alta',
      'lesson.stopAudioAria': 'Parar leitura em voz alta',

      // Mini Aula — Módulo 1: Quadro de 10
      'lesson.dezena.card1': 'Pense em uma caixa de ovos com 10 espaços. Quando você enche a caixa inteira, enxerga a dezena de uma vez só, sem contar um por um.',
      'lesson.dezena.card2Text': '7 fichas azuis + 3 fichas âmbar completam as 10 casas do quadro: 7 + 3 = 10.',
      'lesson.dezena.card3': 'Olhe primeiro quantas casas vazias faltam para completar 10 — assim fazer contas de cabeça fica muito mais rápido!',
      'lesson.dezena.svgBlue': '7 azuis',
      'lesson.dezena.svgAmber': '3 âmbar',
      'lesson.dezena.svgFull': '10 (quadro cheio)',

      // Mini Aula — Módulo 2: Blocos Base 10
      'lesson.base10.card1': 'Quando você junta 10 moedas de 1 real, pode trocar por 1 nota de 10. Nos blocos Base 10 acontece igual: cada grupo de 10 sobe para a próxima casa.',
      'lesson.base10.card2Text': '10 cubinhos verdes (unidades) se fundem em 1 barra âmbar (dezena): 10 = 1D.',
      'lesson.base10.card3': 'Cada 10 cubinhos viram 1 barra, e você pode desagrupar 1 barra em 10 cubinhos sempre que precisar tirar mais unidades.',
      'lesson.base10.svgCubes': '10 cubinhos (10 U)',
      'lesson.base10.svgAction': 'Juntar 10',
      'lesson.base10.svgRod': '1 barra (1 D)',
      'lesson.base10.svgEq': '10 U = 1 D (10)',

      // Mini Aula — Módulo 3: Retângulo de Multiplicação
      'lesson.multiplicacao.card1': 'Pense em uma barra de chocolate cheia de fileiras iguais. Em vez de decorar a tabuada, você pode contar o retângulo inteiro ou parti-lo em dois pedaços fáceis.',
      'lesson.multiplicacao.card2Text': 'O retângulo 6 × 7 foi cortado em 6 × 5 = 30 e 6 × 2 = 12. Somando as partes: 30 + 12 = 42.',
      'lesson.multiplicacao.card3': 'Esqueceu uma conta difícil como 6 × 7? Corte em 5 + 2 — a tabuada do 5 e do 2 quase sempre salva!',
      'lesson.multiplicacao.svgRows': '6 linhas',
      'lesson.multiplicacao.svgPartA': '6 × 5 = 30',
      'lesson.multiplicacao.svgPartB': '6 × 2 = 12',
      'lesson.multiplicacao.svgSum': '6 × 7 = 30 + 12 = 42',

      // Mini Aula — Módulo 4: Divisão Visual
      'lesson.divisao.card1': 'Dividir é repartir igualmente entre amigos, como distribuir figurinhas em rodadas. O que sobra e não dá 1 para cada um é o resto.',
      'lesson.divisao.card2Text': 'Repartindo 7 itens em 2 cestos: cada cesto recebe 3 itens e sobra 1 de resto (7 ÷ 2 = 3, resto 1).',
      'lesson.divisao.card3': 'O resto é sempre menor que o número de grupos — se der 1 para cada grupo, ainda dá para distribuir mais uma rodada!',
      'lesson.divisao.svgG1': 'Cesto 1 (3)',
      'lesson.divisao.svgG2': 'Cesto 2 (3)',
      'lesson.divisao.svgRem': 'Resto (1)',
      'lesson.divisao.svgEq': '7 ÷ 2 = 3, resto 1',

      // Mini Aula — Módulo 5: Barras de Frações
      'lesson.fracoes.card1': 'Uma fração é um pedaço de algo inteiro, como fatias de uma pizza ou barra de chocolate. Pedaços de tamanhos diferentes podem cobrir exatamente o mesmo comprimento!',
      'lesson.fracoes.card2Text': 'A barra de 1/2 tem exatamente a mesma largura que duas barras de 1/4 juntas: 1/2 = 1/4 + 1/4 = 2/4.',
      'lesson.fracoes.card3': 'Quanto maior o número de baixo (denominador), em mais partes o inteiro foi cortado — e menor fica cada pedaço!',
      'lesson.fracoes.svgWhole': '1 inteiro',
      'lesson.fracoes.svgSame': 'Mesma largura!',
      'lesson.fracoes.svgEq': '1/2 = 1/4 + 1/4 = 2/4',

      // Mini Aula — Módulo 6: Decimais e Dinheiro
      'lesson.decimais.card1': 'Números decimais aparecem todo dia nos preços: reais inteiros antes da vírgula e centavos depois. Na reta numérica, eles moram exatamente entre os números inteiros.',
      'lesson.decimais.card2Text': '1 moeda de R$ 1,00 mais 1 moeda de R$ 0,50 formam R$ 1,50 — bem no meio entre 1 e 2 na reta.',
      'lesson.decimais.card3': 'Pense nos décimos como moedas de 10 centavos e nos centésimos como centavos — cada 100 centavos fecham 1 inteiro!',
      'lesson.decimais.svgLine': 'Reta numérica',
      'lesson.decimais.svgMiddle': 'Bem no meio entre 1 e 2',

      // Mini Aula — Módulo 7: Padrões e Igualdade
      'lesson.padroes.card1': 'O sinal de igual (=) funciona como uma gangorra nivelada: os dois lados precisam ter o mesmo peso total. Em sequências, basta descobrir o salto que se repete.',
      'lesson.padroes.card2Text': '4 + 5 vale 9 no lado esquerdo; para a balança ficar reta, 6 + 3 também soma 9 no lado direito.',
      'lesson.padroes.card3': 'O sinal "=" não significa só "coloque a resposta" — ele significa "mesmo valor nos dois lados"!',
      'lesson.padroes.svgBalanced': 'Balança nivelada (9 = 9)',
      'lesson.padroes.svgLeft': '4 + 5 = 9',
      'lesson.padroes.svgRight': '6 + 3 = 9',

      // Mini Aula — Módulo 8: Área, Perímetro e Simetria
      'lesson.geometria.card1': 'Pense em um quintal com grama e cerca: a grama que cobre o chão por dentro é a área, e a cerca ao redor é o perímetro.',
      'lesson.geometria.card2Text': 'No retângulo 3 × 2, cabem 6 quadradinhos por dentro (área = 6 u²) e o contorno soma 3 + 2 + 3 + 2 = 10 lados (perímetro = 10 u).',
      'lesson.geometria.card3': 'Área conta os quadradinhos pintados por dentro; perímetro conta só os ladinhos da borda de fora!',
      'lesson.geometria.svgAreaTitle': 'ÁREA (por dentro)',
      'lesson.geometria.svgAreaEq': '6 quadradinhos = 6 u²',
      'lesson.geometria.svgPerimTitle': 'PERÍMETRO (borda)',
      'lesson.geometria.svgPerimEq': '3 + 2 + 3 + 2 = 10 u',

      // Mini Aula — Módulo 9: Relógio e Régua
      'lesson.medidas.card1': 'O relógio mede o tempo em horas e minutos, e a régua mede tamanhos em centímetros e milímetros. Nos dois, os risquinhos menores mostram as divisões entre os números grandes.',
      'lesson.medidas.card2Text': 'No relógio (03:15), o ponteiro curto marca a hora (3) e o longo azul marca os minutos (15). Na régua, 1 cm tem 10 mm, então 2,5 cm = 25 mm.',
      'lesson.medidas.card3': 'No relógio, cada número grande vale 5 minutos para o ponteiro longo; na régua, cada 1 cm vale sempre 10 mm!',
      'lesson.medidas.svgHour': 'Curto: hora (3)',
      'lesson.medidas.svgMin': 'Longo: min (15)',
      'lesson.medidas.svgRulerTitle': '1 cm = 10 mm',

      // Mini Aula — Módulo 10: Gráficos e Roleta
      'lesson.graficos.card1': 'Gráficos de barras transformam pesquisas em torres para comparar quantidades num instante. Já uma roleta mostra chance: quanto mais fatias de uma cor, mais fácil ela sair.',
      'lesson.graficos.card2Text': 'Nas barras, Maçã (4) é a torre mais alta; na roleta, 3 de 4 fatias azuis dão 75% de chance ao azul contra 25% do âmbar.',
      'lesson.graficos.card3': 'Quanto mais vezes você gira a roleta, mais o resultado real se aproxima da chance esperada!',
      'lesson.graficos.svgChartTitle': 'Barras (altura = total)',
      'lesson.graficos.svgSpinnerTitle': 'Roleta (3/4 Azul = 75%)',
      'lesson.graficos.svgChance': 'Azul 75% • Âmbar 25%',

      // Módulo 1: Quadro de 10
      'dezena.title': 'Quadro de 10',
      'dezena.subtitle': 'Toque nos quadrados para montar até 20 e descobrir os amigos do 10.',
      'dezena.freeInstruction': 'Toque nas casas para colocar ou tirar fichas azuis e âmbar e veja a soma mudar.',
      'dezena.c1': 'Desafio 1: Já existem 6 fichas azuis. Complete o 1º quadro com fichas âmbar para formar 10.',
      'dezena.c2': 'Desafio 2: Monte o número 14 preenchendo o 1º quadro (10) e colocando 4 fichas no 2º quadro.',
      'dezena.c3': 'Desafio 3: Existem 3 fichas azuis. Quantas fichas âmbar faltam para fechar o 1º quadro em 10?',
      'dezena.c4': 'Desafio 4: Começando com 8 fichas azuis, adicione 5 fichas âmbar para ver 8 + 5 = 13.',
      'dezena.c5': 'Desafio 5: Monte o número 17 com o 1º quadro cheio e deixando exatamente 3 casas vazias no 2º quadro.',
      'dezena.c6': 'Desafio 6: Há 15 fichas nos quadros. Retire fichas até sobrar exatamente 9 no 1º quadro (15 − 6).',
      'dezena.c7': 'Desafio 7: Forme o número 12 usando exatamente 6 fichas azuis e 6 fichas âmbar (dobro de 6).',
      'dezena.c8': 'Desafio 8: Já há 7 fichas azuis. Complete com fichas âmbar até o total chegar a 16 (7 + [?] = 16).',
      'dezena.c9': 'Desafio 9: Há 18 fichas. Retire fichas até o 2º quadro ficar com apenas 1 ficha (total 11).',
      'dezena.c10': 'Desafio 10: Encha o 1º quadro de azul (10) e coloque fichas âmbar no 2º até faltar só 1 casa para 20.',
      'dezena.randMake10': 'Desafio Aleatório: Já há {blue} fichas azuis. Complete o 1º quadro com fichas âmbar para formar 10.',
      'dezena.randCrossTen': 'Desafio Aleatório: Começando com {blue} fichas azuis, adicione {amber} fichas âmbar para formar {target}.',
      'dezena.randTakeAway': 'Desafio Aleatório: Há {start} fichas. Retire fichas até ficar com exatamente {target}.',
      'dezena.frame1': '1º Quadro (Dezena)',
      'dezena.frame2': '2º Quadro (Unidades extras)',
      'dezena.colorBlue': 'Ficha Azul',
      'dezena.colorAmber': 'Ficha Âmbar',
      'dezena.addOne': '+1 ficha',
      'dezena.fillTen': 'Completar 10',
      'dezena.totalLabel': 'Total: {total}',
      'dezena.toMake10': 'Faltam {n} para formar 10',
      'dezena.exact10': '1 dezena completa!',
      'dezena.over10': '10 + {extra} = {total}',
      'dezena.cellAria': 'Quadro {frame}, casa {pos}',
      'dezena.hintNeedMore': 'Você tem {current}. Coloque mais {diff} ficha(s) para chegar a {target}.',
      'dezena.hintTooMany': 'Você tem {current}. Retire {diff} ficha(s) para ficar com {target}.',
      'dezena.hintUseAmber': 'Mantenha as {blue} fichas azuis e use fichas âmbar para completar.',
      'dezena.hintColors': 'Use exatamente {blue} fichas azuis e {amber} fichas âmbar (atual: {curBlue} azuis, {curAmber} âmbar).',
      'dezena.hintFillFirst': 'Preencha primeiro todas as 10 casas do 1º quadro e coloque {extra} no 2º.',
      'dezena.success1': 'Perfeito! 6 + 4 = 10 — você encontrou o amigo do 6 para formar 10!',
      'dezena.success2': 'Excelente! 10 + 4 = 14 — uma dezena cheia e 4 unidades!',
      'dezena.success3': 'Muito bem! 3 + 7 = 10 — o amigo do 3 é o 7!',
      'dezena.success4': 'Incrível! 8 + 5 = 10 + 3 = 13!',
      'dezena.success5': 'Show! 17 é 10 + 7 (faltam só 3 para completar 20)!',
      'dezena.success6': 'Boa! 15 − 6 = 9 — tirando 5 do 2º quadro e 1 do 1º quadro!',
      'dezena.success7': 'Demais! 6 + 6 = 12 — o dobro de 6 cabe nos dois quadros como 10 + 2!',
      'dezena.success8': 'Excelente raciocínio! 7 + 9 = 16 (3 completam o 10 e 6 ficam no 2º quadro)!',
      'dezena.success9': 'Perfeito! 18 − 7 = 11 — restou 1 dezena e 1 unidade!',
      'dezena.success10': 'Mandou muito bem! 10 azuis + 9 âmbar = 19 (só 1 casa vazia para 20)!',
      'dezena.successRand': 'Excelente! Você resolveu o Desafio Aleatório no Quadro de 10 (total: {total})!',

      // Módulo 2: Blocos Base 10
      'base10.title': 'Blocos Base 10',
      'base10.subtitle': 'Junte cubinhos, barras e placas para ver dezenas e centenas.',
      'base10.freeInstruction': 'Adicione ou retire blocos e clique nas barras para ver como 10 unidades viram 1 dezena.',
      'base10.c1': 'Desafio 1: Monte o número 134 usando placas (100), barras (10) e cubinhos (1).',
      'base10.c2': 'Desafio 2: Monte o número 205 — atenção: a casa das dezenas fica com 0 barras!',
      'base10.c3': 'Desafio 3: Começando em 34, some +23 adicionando barras e cubinhos até chegar em 57.',
      'base10.c4': 'Desafio 4: Começando em 27, some +15 e observe 10 cubinhos virarem 1 barra!',
      'base10.c5': 'Desafio 5: De 32, retire 15. Desagrupe 1 barra (10) em 10 cubinhos para conseguir tirar 5!',
      'base10.c6': 'Desafio 6: Começando em 85, some +37 e veja 10 barras se fundirem em 1 placa (100)!',
      'base10.c7': 'Desafio 7: Represente 45 de um jeito diferente: deixe exatamente 3 barras e 15 cubinhos na mesa!',
      'base10.c8': 'Desafio 8: De 120, retire 45 desagrupando a placa e uma barra para descobrir o resultado.',
      'base10.c9': 'Desafio 9: Começando em 168, some +54 fazendo reagrupamento nas unidades e nas dezenas!',
      'base10.c10': 'Desafio 10: De 203, retire 126. Desagrupe 1 placa em 10 barras e depois 1 barra em 10 cubinhos!',
      'base10.randBuild': 'Desafio Aleatório: Monte o número {target} usando placas (100), barras (10) e cubinhos (1).',
      'base10.randAdd': 'Desafio Aleatório: Começando em {start}, some +{delta} (observe o reagrupamento!).',
      'base10.randSub': 'Desafio Aleatório: De {start}, retire {delta}. Desagrupe 1 barra (10) em 10 cubinhos!',
      'base10.success1': 'Excelente! 1 placa (100) + 3 barras (30) + 4 cubinhos (4) = 134!',
      'base10.success2': 'Perfeito! 2 placas (200) + 0 barras + 5 cubinhos = 205!',
      'base10.success3': 'Muito bem! 34 + 23 = 57!',
      'base10.success4': 'Muito bem! 27 + 15 = 42. Os 10 cubinhos se juntaram em 1 nova barra!',
      'base10.success5': 'Show! Você desagrupou 1 dezena e descobriu que 32 − 15 = 17!',
      'base10.success6': 'Incrível! 85 + 37 = 122 — 10 dezenas viraram 1 centena!',
      'base10.success7': 'Demais! 30 + 15 = 45 — o mesmo número escrito com 1 dezena desagrupada!',
      'base10.success8': 'Excelente! 120 − 45 = 75 após desagrupar centena e dezena!',
      'base10.success9': 'Mandou muito bem! 168 + 54 = 222 com duplo reagrupamento!',
      'base10.success10': 'Fantástico! 203 − 126 = 77 passando pelo zero nas dezenas!',
      'base10.successRand': 'Excelente! Você acertou o Desafio Aleatório e chegou exatamente em {target}!',
      'base10.hintCustomDecomp': 'Você precisa deixar exatamente {tens} barra(s) e {units} cubinho(s) (atual: {curTens} D e {curUnits} U).',
      'base10.hundreds': 'Centenas',
      'base10.tens': 'Dezenas',
      'base10.units': 'Unidades',
      'base10.flats': 'Placas (100)',
      'base10.rods': 'Barras (10)',
      'base10.cubes': 'Cubinhos (1)',
      'base10.ungroup100': 'Desagrupar 1 → 10 D',
      'base10.ungroup10': 'Desagrupar 1 → 10 U',
      'base10.group10': 'Juntar 10 D → 1 C',
      'base10.group1': 'Juntar 10 U → 1 D',
      'base10.dragTip': 'Dica: toque ou arraste uma barra (10) para os cubinhos para desagrupar.',
      'base10.resetBoard': 'Reiniciar mesa',
      'base10.emptyFlats': 'Nenhuma placa',
      'base10.emptyRods': 'Nenhuma barra',
      'base10.emptyCubes': 'Nenhum cubinho',
      'base10.limitFlats': 'Limite de 9 placas (900) atingido nesta mesa.',
      'base10.infoMerged100': '10 barras (10) se fundiram em 1 placa (100)!',
      'base10.infoMerged10': '10 cubinhos (1) se juntaram e viraram 1 barra (10)!',
      'base10.infoChain100': 'Reagrupamento em cadeia: 10 dezenas viraram 1 centena (100)!',
      'base10.hintNoCubes': 'Não há cubinhos sobrando. Clique ou arraste 1 barra (10) para os cubinhos para desagrupar.',
      'base10.hintTooManyRods': 'Retire algumas barras antes de desagrupar outra placa.',
      'base10.hintTooManyCubes': 'Retire alguns cubinhos antes de desagrupar outra barra.',
      'base10.infoUngrouped100': '1 placa (100) foi desagrupada em 10 barras (10).',
      'base10.infoUngrouped10': '1 barra (10) foi desagrupada em 10 cubinhos (1).',
      'base10.hintNeedUngroup': 'Você chegou em 17! Para praticar o empréstimo, clique em "Reiniciar mesa" e desagrupe 1 barra (10).',
      'base10.hintNeedGroup': 'O valor já está certo! Agora clique em "Juntar 10" para organizar as casas decimais.',
      'base10.hintNeedBorrow': 'Você precisa tirar 5 cubinhos, mas tem apenas {units}. Toque ou arraste 1 barra (10) para os cubinhos!',
      'base10.hintAddMore': 'Você está em {total}. Falta adicionar {diff} para chegar em {target}.',
      'base10.hintRemoveMore': 'Você está em {total}. Falta retirar {diff} para chegar em {target}.',
      'base10.ariaFlat': 'Placa de 100. Clique para desagrupar em 10 barras.',
      'base10.ariaRod': 'Barra de 10. Clique para desagrupar em 10 cubinhos.',
      'base10.ariaCube': 'Cubinho de 1. Clique para remover.',

      // Módulo 3: Retângulo de Multiplicação
      'mult.title': 'Retângulo de Multiplicação',
      'mult.subtitle': 'Monte grades e corte áreas para visualizar a tabuada.',
      'mult.freeInstruction': 'Ajuste linhas e colunas ou clique em "Cortar Retângulo" para dividir a conta em duas partes.',
      'mult.c1': 'Desafio 1: Monte um retângulo de 4 linhas por 6 colunas para enxergar 4 × 6.',
      'mult.c2': 'Desafio 2: Monte um quadrado de 5 linhas por 5 colunas para ver 5 × 5 = 25.',
      'mult.c3': 'Desafio 3: O retângulo está em 3 × 7. Gire ou ajuste para 7 × 3 e veja que a área continua 21!',
      'mult.c4': 'Desafio 4: Monte 6 × 7, ative "Cortar Retângulo" e divida em (6 × 5) + (6 × 2).',
      'mult.c5': 'Desafio 5: Monte um retângulo com área 36 sem usar o quadrado 6 × 6 (ex: 4 × 9 ou 9 × 4).',
      'mult.c6': 'Desafio 6: Monte 8 × 6 e corte ao meio em duas partes iguais: (8 × 3) + (8 × 3).',
      'mult.c7': 'Desafio 7: Forme um retângulo de área 24 sem usar o número 4 em nenhum lado!',
      'mult.c8': 'Desafio 8: Monte 7 × 9 e use o corte para separar em (7 × 5) + (7 × 4) = 35 + 28.',
      'mult.c9': 'Desafio 9: Construa um quadrado (linhas = colunas) cuja área seja exatamente 64.',
      'mult.c10': 'Desafio 10: Monte 9 × 8 e corte em (9 × 5) + (9 × 3) para visualizar 45 + 27 = 72.',
      'mult.randDims': 'Desafio Aleatório: Monte um retângulo de {r} linhas por {c} colunas ({r} × {c}).',
      'mult.randSplit': 'Desafio Aleatório: Monte {r} × {c}, ative "Cortar Retângulo" e divida em ({r} × {a}) + ({r} × {b}).',
      'mult.randArea': 'Desafio Aleatório: Monte qualquer retângulo na grade que tenha área exatamente igual a {area}.',
      'mult.success1': 'Muito bem! 4 linhas de 6 quadradinhos formam exatamente 24!',
      'mult.success2': 'Perfeito! 5 × 5 = 25 — um quadrado perfeito!',
      'mult.success3': 'Show! 3 × 7 e 7 × 3 têm exatamente a mesma área (21) — propriedade comutativa!',
      'mult.success4': 'Incrível! 6 × 7 = (6 × 5) + (6 × 2) = 30 + 12 = 42. Fica muito mais fácil calcular assim!',
      'mult.success5': 'Excelente! Você descobriu outra forma de montar a área 36!',
      'mult.success6': 'Demais! 8 × 6 = 24 + 24 = 48 — cortar ao meio dobra uma conta fácil!',
      'mult.success7': 'Muito bem! 3 × 8 (ou 8 × 3) também forma área 24!',
      'mult.success8': 'Brilhante! 7 × 9 = 35 + 28 = 63!',
      'mult.success9': 'Perfeito! 8 × 8 = 64 — você encontrou o lado do quadrado!',
      'mult.success10': 'Fantástico! 9 × 8 = 45 + 27 = 72 usando a propriedade distributiva!',
      'mult.successRand': 'Excelente! Você resolveu o Desafio Aleatório ({rows} × {cols} = {area})!',
      'mult.hintDims': 'Seu retângulo está em {rows} × {cols} (área {area}). Ajuste para {tr} linhas e {tc} colunas.',
      'mult.hintSplitDims': 'Primeiro ajuste o retângulo para {tr} × {tc} (agora está {rows} × {cols}).',
      'mult.hintSplitOn': 'Agora clique em "Cortar Retângulo" para dividir o {tc} em {a} + {b}.',
      'mult.hintSplitPos': 'Corte atual: {ca} + {cb}. Mova o corte para dividir em {a} + {b}!',
      'mult.hintAreaLess': 'Área atual: {area} ({rows} × {cols}). Faltam {diff} quadradinhos para chegar em {target}.',
      'mult.hintAreaMore': 'Área atual: {area} ({rows} × {cols}). Passou {diff} de {target}.',
      'mult.hintForbidden': 'A área está certa ({target}), mas tente outro formato sem usar o número {forbid}!',
      'mult.hintSquare': 'Área atual: {area} ({rows} × {cols}). Para ser quadrado, linhas e colunas precisam ser iguais e dar {target}!',
      'mult.hintNeed2Cols': 'Aumente para pelo menos 2 colunas para poder cortar o retângulo.',
      'mult.stageTip': 'Toque em qualquer quadradinho ou arraste a alça azul para ajustar o retângulo.',
      'mult.rowsLabel': 'Linhas (altura)',
      'mult.colsLabel': 'Colunas (largura)',
      'mult.splitBtn': 'Cortar Retângulo',
      'mult.joinBtn': 'Juntar Retângulo',
      'mult.rotateBtn': 'Girar',
      'mult.splitPos': 'Posição do corte',
      'mult.subNormal': '{rows} linha(s) com {cols} quadradinho(s) em cada',
      'mult.subSplit': 'Propriedade distributiva: dividimos {cols} colunas em {a} + {b}',
      'mult.gridAria': 'Retângulo de {rows} linhas por {cols} colunas, área {total}',

      // Módulo 4: Divisão Visual
      'divisao.title': 'Divisão Visual',
      'divisao.subtitle': 'Distribua itens em grupos iguais e observe o quociente e o resto.',
      'divisao.freeInstruction': 'Escolha o total de itens e o número de grupos, depois distribua um por rodada.',
      'divisao.c1': 'Desafio 1: Distribua 12 itens em 3 grupos iguais até não sobrar nenhum.',
      'divisao.c2': 'Desafio 2: Distribua 14 itens em 4 grupos iguais e descubra qual é o resto.',
      'divisao.c3': 'Desafio 3: Com 15 itens, escolha um número de grupos (2 a 6) que dê resto 0 e distribua tudo.',
      'divisao.success1': 'Perfeito! 12 ÷ 3 = 4, resto 0 — cada grupo ficou com exatamente 4 itens!',
      'divisao.success2': 'Muito bem! 14 ÷ 4 = 3, resto 2 — sobraram 2 itens que não completam outra rodada!',
      'divisao.success3': 'Excelente! 15 ÷ {d} = {q}, resto 0 — divisão exata!',
      'divisao.dividendLabel': 'Itens (dividendo)',
      'divisao.divisorLabel': 'Grupos (divisor)',
      'divisao.dealRound': 'Distribuir +1 em cada',
      'divisao.dealAll': 'Distribuir tudo',
      'divisao.collect': 'Recolher itens',
      'divisao.poolTitle': 'Bandeja para distribuir ({n})',
      'divisao.remainderTitle': 'Resto: {n} (não dá 1 para cada grupo)',
      'divisao.exactPool': 'Todos distribuídos (resto 0)',
      'divisao.groupLabel': 'Grupo {n}',
      'divisao.eqFinal': '{div} ÷ {d} = {q}, resto {r}',
      'divisao.eqCheck': 'Prova real: {q} × {d} + {r} = {div}',
      'divisao.eqPartial': '{div} ÷ {d} → {q} por grupo (faltam {left} na bandeja)',
      'divisao.hintKeepDistributing': 'Ainda dá para distribuir! Clique em "Distribuir +1 em cada" ({left} na bandeja).',
      'divisao.hintSetTarget': 'Ajuste para {div} itens e {d} grupos e distribua tudo.',
      'divisao.hintSet15': 'Ajuste para 15 itens e escolha um número de grupos que divida 15 sem resto.',
      'divisao.hintHasRemainder': '15 ÷ {d} deixou resto {r}. Tente outro número de grupos (como 3 ou 5)!',

      // Módulo 5: Barras de Frações
      'fracoes.title': 'Barras de Frações',
      'fracoes.subtitle': 'Compare pedaços coloridos e descubra frações equivalentes e somas.',
      'fracoes.freeInstruction': 'Encaixe peças nos Trilhos A e B para comparar tamanhos e descobrir frações equivalentes.',
      'fracoes.c1': 'Desafio 1: Complete exatamente 1 inteiro no Trilho A usando apenas peças de 1/4.',
      'fracoes.c2': 'Desafio 2: O Trilho A tem 1/2. Monte uma fração equivalente no Trilho B sem usar 1/2.',
      'fracoes.c3': 'Desafio 3: No Trilho A, forme exatamente 3/4 juntando peças de tamanhos diferentes (ex: 1/2 + 1/4).',
      'fracoes.success1': 'Perfeito! 4 peças de 1/4 completam exatamente 1 inteiro (4/4 = 1)!',
      'fracoes.success2': 'Demais! Mesmo com pedaços menores, a largura ficou igual a 1/2 — são frações equivalentes!',
      'fracoes.success3': 'Excelente! Você somou frações de tamanhos diferentes e formou exatamente 3/4!',
      'fracoes.wholeTitle': 'Barra Inteira (Referência)',
      'fracoes.wholeUnit': '1 inteiro',
      'fracoes.railA': 'Trilho A',
      'fracoes.railB': 'Trilho B',
      'fracoes.subdivide': 'Subdividir (÷2)',
      'fracoes.paletteTitle': 'Peças de Fração (toque ou arraste para um trilho)',
      'fracoes.paletteTip': 'Toque em uma peça já encaixada no trilho para removê-la. Use "Subdividir (÷2)" para partir peças ao meio.',
      'fracoes.placeholder': 'Toque ou arraste peças de fração para cá',
      'fracoes.placeholderRef': 'Referência vazia',
      'fracoes.readoutSummary': 'Trilho A: {a}  |  Trilho B: {b}',
      'fracoes.badgeEq': 'Equivalentes! Trilho A ({a}) e Trilho B ({b}) têm a mesma largura!',
      'fracoes.badgeWholeBoth': 'Os dois trilhos completaram exatamente 1 inteiro!',
      'fracoes.badgeWholeA': 'Trilho A completou exatamente 1 inteiro!',
      'fracoes.badgeWholeB': 'Trilho B completou exatamente 1 inteiro!',
      'fracoes.badgeOver': 'Um trilho passou da marca de 1 inteiro — toque em uma peça para ajustar.',
      'fracoes.badgeDefault': 'Compare as larguras das barras em relação ao 1 inteiro acima',
      'fracoes.hintLockA': 'Neste desafio, o Trilho A é a referência (1/2). Monte sua resposta no Trilho B!',
      'fracoes.hintTooFull': 'Este trilho já passou bastante de 1 inteiro. Retire uma peça antes de adicionar mais.',
      'fracoes.infoMinSub': 'As peças deste trilho já estão no menor tamanho suportado.',
      'fracoes.infoSubdivided': '1/{old} foi subdividida em 1/{d} + 1/{d}!',
      'fracoes.hint1Only4': 'Use apenas peças de 1/4 no Trilho A. Toque nas outras peças para removê-las.',
      'fracoes.hint1More': 'Você colocou {n}/4 no Trilho A. Ainda cabe mais para completar 1 inteiro!',
      'fracoes.hint1Over': 'Passou de 1 inteiro! Toque em uma peça do Trilho A para remover a sobra.',
      'fracoes.hint2NoHalf': 'Tente montar a mesma largura de 1/2 usando peças menores (como 1/4, 1/6, 1/8 ou 1/10)!',
      'fracoes.hint2Less': 'A barra do Trilho B ainda está menor que 1/2. Encaixe mais peças!',
      'fracoes.hint2More': 'A barra do Trilho B passou da largura de 1/2. Toque em uma peça para ajustar.',
      'fracoes.hint3Diff': 'Você chegou em 3/4! Agora tente usar pelo menos dois tamanhos diferentes (ex: 1/2 + 1/4).',
      'fracoes.hint3Less': 'Soma atual no Trilho A: {sum}. Falta um pouco para chegar em 3/4.',
      'fracoes.hint3More': 'Soma atual no Trilho A: {sum}. Passou de 3/4 — toque em uma peça para retirar.',

      // Módulo 6: Decimais e Dinheiro
      'decimais.title': 'Decimais e Dinheiro',
      'decimais.subtitle': 'Combine moedas e veja o valor decimal aparecer na reta numérica de 0 a 5.',
      'decimais.freeInstruction': 'Toque nas moedas para colocar na bandeja e observe o marcador deslizar na reta.',
      'decimais.c1': 'Desafio 1: Monte exatamente {target} na bandeja e veja o ponto no meio entre 1 e 2.',
      'decimais.c2': 'Desafio 2: Combine moedas para formar {target} na reta numérica.',
      'decimais.c3': 'Desafio 3: Monte {target} sem usar nenhuma moeda de {one}.',
      'decimais.success1': 'Perfeito! Você formou {target} — exatamente 1 inteiro e meio!',
      'decimais.success2': 'Muito bem! Você montou {target} na bandeja e na reta numérica!',
      'decimais.success3': 'Incrível! Você formou {target} usando apenas moedas menores!',
      'decimais.lineTitle': 'Reta Numérica (0 a 5)',
      'decimais.paletteTitle': 'Moedas disponíveis (toque para adicionar)',
      'decimais.trayTitle': 'Sua bandeja ({count} moedas — toque em uma moeda para tirar)',
      'decimais.trayEmpty': 'Bandeja vazia. Toque nas moedas acima para somar valores.',
      'decimais.decomp': '{w} inteiro(s) + {t} décimo(s) + {h} centésimo(s)',
      'decimais.hintMax': 'O limite desta reta numérica é {max}. Retire uma moeda antes de adicionar mais.',
      'decimais.hintLess': 'Você tem {cur}. Falta adicionar {diff} para chegar em {target}.',
      'decimais.hintMore': 'Você tem {cur}. Passou {diff} de {target} — toque em uma moeda da bandeja para retirar.',
      'decimais.hintNoOne': 'O valor está certo, mas retire a moeda de {one} e use moedas menores!',

      // Módulo 7: Padrões e Igualdade
      'padroes.title': 'Padrões e Igualdade',
      'padroes.subtitle': 'Descubra o próximo termo de sequências e equilibre somas na balança sem letras.',
      'padroes.freeInstruction': 'Alterne entre Sequências e Balança de Igualdade para testar padrões e somas equilibradas.',
      'padroes.c1': 'Desafio 1: Observe o salto da sequência 3, 6, 9, 12 e escolha o próximo número.',
      'padroes.c2': 'Desafio 2: Equilibre a balança descobrindo o número que completa 4 + 5 = 6 + [?].',
      'padroes.c3': 'Desafio 3: Equilibre a balança descobrindo o número que completa 8 + 6 = 9 + [?].',
      'padroes.success1': 'Perfeito! A sequência sobe de 3 em 3: 3, 6, 9, 12, 15!',
      'padroes.success2': 'Muito bem! 4 + 5 = 9 e 6 + 3 = 9 — os dois pratos têm o mesmo peso!',
      'padroes.success3': 'Excelente! 8 + 6 = 14 e 9 + 5 = 14 — igualdade equilibrada!',
      'padroes.tabSeq': 'Sequências',
      'padroes.tabScale': 'Balança de Igualdade',
      'padroes.ruleLabel': 'Regra do padrão:',
      'padroes.rulePlus': 'Somar +{step} a cada passo',
      'padroes.chooseNext': 'Escolha o próximo número:',
      'padroes.newSeq': 'Nova sequência',
      'padroes.newEq': 'Nova igualdade',
      'padroes.leftPan': 'Prato Esquerdo',
      'padroes.rightPan': 'Prato Direito',
      'padroes.adjustMystery': 'Ajuste o valor de [?]:',
      'padroes.balanced': 'Equilibrado! Os dois lados valem {val}.',
      'padroes.rightLight': 'O lado direito está mais leve ({r} < {l}). Aumente [?].',
      'padroes.rightHeavy': 'O lado direito está mais pesado ({r} > {l}). Diminua [?].',
      'padroes.seqHintLow': '{val} ainda é menor que o próximo termo. Observe quanto aumenta a cada passo (+{step}).',
      'padroes.seqHintHigh': '{val} passou do próximo termo. Observe quanto aumenta a cada passo (+{step}).',
      'padroes.seqRight': 'Isso mesmo! {prev} + {step} = {ans}!',

      // Módulo 8: Área, Perímetro e Simetria
      'geo.title': 'Área, Perímetro e Simetria',
      'geo.subtitle': 'Pinte quadradinhos na malha para medir área, contorno e reflexos no espelho.',
      'geo.freeInstruction': 'Toque nos quadradinhos para desenhar figuras. Ative o Modo Espelho para criar formas simétricas.',
      'geo.c1': 'Desafio 1: Pinte uma figura na malha com Área = 6 quadradinhos.',
      'geo.c2': 'Desafio 2: Pinte uma figura com Área = 4 e Perímetro = 10 (dica: um quadrado 2×2 tem perímetro 8!).',
      'geo.c3': 'Desafio 3: Complete o lado direito da linha tracejada para deixar a figura perfeitamente simétrica.',
      'geo.success1': 'Muito bem! Sua figura tem Área = 6 quadradinhos (e Perímetro = {p})!',
      'geo.success2': 'Excelente! Mesma área 4, mas com contorno maior: Perímetro = 10!',
      'geo.success3': 'Perfeito! Os dois lados são exatamente o reflexo um do outro no espelho!',
      'geo.readout': 'Área: {area} u²  |  Perímetro: {perim} u',
      'geo.symYes': 'Figura simétrica no eixo central!',
      'geo.symNo': 'Sem simetria no eixo central',
      'geo.symEmpty': 'Toque nos quadradinhos para pintar',
      'geo.mirrorOn': 'Espelho: LIGADO',
      'geo.mirrorOff': 'Espelho: DESLIGADO',
      'geo.hint1Less': 'Área atual: {area}. Pinte mais {diff} quadradinho(s) para chegar em 6.',
      'geo.hint1More': 'Área atual: {area}. Despinte {diff} quadradinho(s) para ficar com 6.',
      'geo.hint2Area': 'Área atual: {area}, Perímetro: {perim}. Primeiro ajuste para ter Área = 4.',
      'geo.hint2Perim': 'Área está em 4, mas Perímetro está em {perim}. Estique a forma (ex: 1×4 ou em L) para chegar em Perímetro 10!',
      'geo.hint3Left': 'Mantenha o lado esquerdo fixo e pinte o reflexo no lado direito.',
      'geo.hint3Sym': 'Quase lá! Compare cada linha: o quadradinho da direita deve estar à mesma distância do eixo.',

      // Módulo 9: Relógio e Régua
      'medidas.title': 'Relógio e Régua',
      'medidas.subtitle': 'Gire os ponteiros do relógio e meça comprimentos em centímetros e milímetros.',
      'medidas.freeInstruction': 'Arraste o ponteiro azul no relógio ou a barra na régua e veja as medidas mudarem ao vivo.',
      'medidas.c1': 'Desafio 1: Ajuste o relógio para marcar exatamente 03:30.',
      'medidas.c2': 'Desafio 2: O relógio começa em 02:15. Avance 45 minutos para chegar em 03:00.',
      'medidas.c3': 'Desafio 3: Na régua, ajuste a fita para medir exatamente {target} cm (75 mm).',
      'medidas.success1': 'Perfeito! 03:30 — o ponteiro dos minutos está no 6 (meia hora)!',
      'medidas.success2': 'Muito bem! 02:15 + 45 min = 03:00 em ponto!',
      'medidas.success3': 'Excelente! {target} cm equivalem exatamente a 75 mm!',
      'medidas.tabClock': 'Relógio',
      'medidas.tabRuler': 'Régua (cm / mm)',
      'medidas.clockTip': 'Arraste sobre o mostrador do relógio ou use os botões abaixo.',
      'medidas.rulerTip': 'Arraste a ponta da fita na régua ou use o controle deslizante.',
      'medidas.clockSub': '{h} hora(s) e {m} minuto(s)',
      'medidas.rulerReadout': '{cm} cm  =  {mm} mm',
      'medidas.rulerSub': 'Cada 1 cm tem exatamente 10 mm',
      'medidas.lengthLabel': 'Comprimento (mm)',
      'medidas.hintClock': 'O relógio marca {cur}. Ajuste os ponteiros para chegar em {target}.',
      'medidas.hintRulerLess': 'A fita mede {cm} cm ({mm} mm). Estique mais {diff} mm para chegar em 75 mm.',
      'medidas.hintRulerMore': 'A fita mede {cm} cm ({mm} mm). Diminua {diff} mm para chegar em 75 mm.',

      // Módulo 10: Gráficos e Roleta
      'graf.title': 'Gráficos e Roleta',
      'graf.subtitle': 'Empilhe blocos em gráficos de barras e compare frequência real com chance esperada.',
      'graf.freeInstruction': 'Empilhe blocos nas colunas ou gire a roleta para ver a diferença entre chance teórica e resultado real.',
      'graf.c1': 'Desafio 1: Monte o gráfico com 5 em Maçã, 3 em Banana e 2 em Uva (Laranja = 0).',
      'graf.c2': 'Desafio 2: Deixe Banana com 3 blocos a mais que Uva e o total do gráfico igual a 9.',
      'graf.c3': 'Desafio 3: Na Roleta, configure 3 fatias Azuis (75%) e 1 Âmbar (25%) e faça pelo menos 10 giros.',
      'graf.success1': 'Perfeito! Maçã (5) + Banana (3) + Uva (2) = 10 blocos no gráfico!',
      'graf.success2': 'Muito bem! Banana tem 3 a mais que Uva e o total deu exatamente 9!',
      'graf.success3': 'Excelente! Com 75% de chance esperada no Azul, você comparou a teoria com {spins} giros reais!',
      'graf.tabChart': 'Gráfico de Barras',
      'graf.tabSpinner': 'Roleta de Chance',
      'graf.cat0': 'Maçã',
      'graf.cat1': 'Banana',
      'graf.cat2': 'Uva',
      'graf.cat3': 'Laranja',
      'graf.chartReadout': 'Total: {total} bloco(s)  |  Maior barra: {max}',
      'graf.chartSub': 'Toque em + ou − abaixo de cada coluna para empilhar blocos',
      'graf.spin1': 'Girar 1×',
      'graf.spin10': 'Girar 10×',
      'graf.resetSpins': 'Zerar giros',
      'graf.sectorsLabel': 'Fatias Azuis (de 4):',
      'graf.blue': 'Azul',
      'graf.amber': 'Âmbar',
      'graf.expected': 'Chance esperada',
      'graf.observed': 'Frequência real ({n} giros)',
      'graf.spinnerReadout': 'Giros: {n}  |  Esperado Azul: {exp}%  |  Real Azul: {obs}%',
      'graf.spinnerSub': 'Quanto mais você gira, mais a frequência real se aproxima da chance esperada',
      'graf.hint1': 'Atual: Maçã={a}, Banana={b}, Uva={c}, Laranja={d}. Ajuste para 5, 3, 2 e 0.',
      'graf.hint2Diff': 'Banana ({b}) precisa ter exatamente 3 blocos a mais que Uva ({c}).',
      'graf.hint2Total': 'A diferença já está em 3! Agora ajuste o total para 9 (atual: {total}).',
      'graf.hint3Sectors': 'Ajuste a roleta para ter exatamente 3 fatias Azuis (75%) e 1 Âmbar (25%).',
      'graf.hint3Spins': 'Ótimo! Agora gire a roleta até completar pelo menos 10 giros (atual: {n}).'
    },

    en: {
      // Brand & navigation
      'brand.name': 'Matben',
      'brand.tagline': 'Visual Math Lab',
      'portal.title': 'Matben — Visual Math Lab',
      'portal.subtitle': 'Move the pieces to see how numbers work. Pick a grade band and a track below.',
      'portal.footer': 'Matben — Visual Math Lab (Elementary & Middle School • 100% offline)',
      'nav.back': 'Tracks',
      'nav.backAria': 'Back to Matben portal',
      'lang.switchAria': 'Switch language between Portuguese and English',
      'lang.ptLabel': 'Português (Brasil)',
      'lang.enLabel': 'English (US)',

      // Portal progress & actions
      'progress.overallLabel': 'Overall progress',
      'progress.overallCount': '{completed} of {total} challenges ({percent}%)',
      'progress.ef1Label': 'Elementary (Grades 1–5)',
      'progress.ef2Label': 'Middle School (Grades 6–9)',
      'progress.cycleCount': '{completed}/{total} challenges',
      'progress.moduleBadge': '{completed}/{total} challenges',
      'progress.resetBtn': 'Reset progress',
      'progress.resetModalTitle': 'Reset all progress?',
      'progress.resetModalMsg': 'All completed challenges will return to the start so you can practice again.',
      'progress.resetModalConfirm': 'Yes, reset',
      'progress.resetModalCancel': 'Cancel',
      'progress.resetDone': 'Progress cleared. You can start the tracks again!',
      'progress.ariaOverall': 'Overall percentage of completed challenges',
      'progress.ariaEf1': 'Elementary school progress',
      'progress.ariaEf2': 'Middle school progress',

      // Cycle tabs
      'tabs.cycleAria': 'Select school level',
      'tabs.ef1': 'Elementary (Grades 1–5)',
      'tabs.ef2': 'Middle School (Grades 6–9)',
      'section.ef1Heading': 'Elementary Tracks (Grades 1 to 5)',
      'section.ef2Heading': 'Middle School Tracks (Grades 6 to 9)',

      // Common cards
      'card.explore': 'Explore',
      'card.comingSoon': 'Coming soon',
      'card.challengesAria': 'Completed challenges',

      // EF1 Modules (1 to 10)
      'mod.dezena.title': '1. Ten-Frames',
      'mod.dezena.desc': 'Build numbers up to 20 and discover friends of 10 in two interactive frames.',
      'mod.base10.title': '2. Base-10 Blocks',
      'mod.base10.desc': 'Combine unit cubes, ten-rods, and hundred-flats to see place value in action.',
      'mod.multiplicacao.title': '3. Multiplication Area',
      'mod.multiplicacao.desc': 'Build grids and split rectangles into parts to understand times tables.',
      'mod.divisao.title': '4. Visual Division',
      'mod.divisao.desc': 'Share items into equal groups and clearly see the quotient and remainder.',
      'mod.fracoes.title': '5. Fraction Bars',
      'mod.fracoes.desc': 'Snap colored bars together to compare equivalent fractions and sums.',
      'mod.decimais.title': '6. Decimals & Money',
      'mod.decimais.desc': 'Combine coins on the tray and watch the value appear on the number line.',
      'mod.padroes.title': '7. Patterns & Equality',
      'mod.padroes.desc': 'Complete visual sequences and balance sums on a scale without letters.',
      'mod.geometria.title': '8. Area, Perimeter & Symmetry',
      'mod.geometria.desc': 'Paint grid squares to measure area, perimeter, and mirror reflections.',
      'mod.medidas.title': '9. Clock & Ruler',
      'mod.medidas.desc': 'Drag clock hands and measure objects in centimeters and millimeters.',
      'mod.graficos.title': '10. Bar Charts & Spinner',
      'mod.graficos.desc': 'Stack blocks into bar charts and test probability with a split spinner.',

      // EF2 Modules (11 to 18)
      'mod.negativos.title': '11. Basement Elevator',
      'mod.negativos.desc': 'Ride floors above and below ground level to master negative numbers.',
      'mod.balanca.title': '12. Equation Balance',
      'mod.balanca.desc': 'Keep both pans balanced with symmetric moves to find the value of x.',
      'mod.porcentagem.title': '13. Percentage Grid',
      'mod.porcentagem.desc': 'Shade a 10×10 grid linking percents, fractions, decimals, and discounts.',
      'mod.proporcao.title': '14. Ratio & Proportion Bars',
      'mod.proporcao.desc': 'Scale recipes and mixtures while keeping both bars in proportion.',
      'mod.potencias.title': '15. Powers & Roots',
      'mod.potencias.desc': 'Explore perfect squares and cubes connecting area, volume, and roots.',
      'mod.angulos.title': '16. Angles & Triangles',
      'mod.angulos.desc': 'Drag a protractor and triangle vertices to prove angles add up to 180°.',
      'mod.pitagoras.title': '17. Visual Pythagoras',
      'mod.pitagoras.desc': 'Adjust the legs and watch the square areas show a² + b² = c².',
      'mod.cartesiano.title': '18. Coordinate Plane & Lines',
      'mod.cartesiano.desc': 'Drag two points on the grid to see slope and intercept in y = ax + b.',

      // Challenge controller & shared UI
      'ui.modesAria': 'Module modes and challenges',
      'ui.freeMode': 'Free Mode',
      'ui.randomMode': 'Random Challenge',
      'ui.nextRandom': 'Next random',
      'ui.challengeTab': 'Challenge {num}',
      'ui.challengeTabDone': 'Challenge {num} ✓',
      'ui.challengeTabAria': 'Challenge {num} ({level})',
      'ui.challengeTabDoneAria': 'Challenge {num} ({level}) — completed',
      'ui.levelEasy': 'Easy',
      'ui.levelMedium': 'Medium',
      'ui.levelHard': 'Hard',
      'ui.levelRandom': 'Random',
      'ui.defaultFreeInstruction': 'Explore the pieces freely and watch the math update in real time.',
      'ui.defaultSuccess': 'Great job! You completed Challenge {num}!',
      'ui.randomSuccess': 'Great job! You solved the Random Challenge!',
      'ui.nextChallenge': 'Go to Challenge {num}',
      'ui.backToFree': 'Back to Free Mode',
      'ui.confirmTitle': 'Confirm action',
      'ui.confirmOk': 'Confirm',
      'ui.confirmCancel': 'Cancel',
      'ui.clear': 'Clear',
      'ui.reset': 'Reset',
      'ui.check': 'Check',

      // Mini-Lesson (3-card modal + TTS audio)
      'lesson.reviewBtn': 'Review lesson',
      'lesson.reviewAria': 'Review this module mini-lesson',
      'lesson.modalAria': 'Module mini-lesson',
      'lesson.progress': '{step}/{total}',
      'lesson.step1Kicker': 'Real-world idea',
      'lesson.step2Kicker': 'Worked visual example',
      'lesson.step3Kicker': 'Golden rule',
      'lesson.prev': 'Previous',
      'lesson.next': 'Next',
      'lesson.skip': 'Skip',
      'lesson.start': 'Start exploring',
      'lesson.listen': 'Listen',
      'lesson.stopAudio': 'Stop',
      'lesson.listenAria': 'Listen to this card aloud',
      'lesson.stopAudioAria': 'Stop reading aloud',

      // Mini-Lesson — Module 1: Ten-Frames
      'lesson.dezena.card1': 'Picture an egg carton with 10 slots. When you fill the whole carton, you see a ten at a glance without counting one by one.',
      'lesson.dezena.card2Text': '7 blue counters + 3 amber counters fill all 10 slots of the frame: 7 + 3 = 10.',
      'lesson.dezena.card3': 'Look first at how many empty slots are left to make 10 — mental addition becomes much faster!',
      'lesson.dezena.svgBlue': '7 blue',
      'lesson.dezena.svgAmber': '3 amber',
      'lesson.dezena.svgFull': '10 (full frame)',

      // Mini-Lesson — Module 2: Base-10 Blocks
      'lesson.base10.card1': 'When you gather 10 one-dollar coins, you can trade them for 1 ten-dollar bill. Base-10 blocks work the same way: every group of 10 trades up.',
      'lesson.base10.card2Text': '10 green unit cubes join together into 1 amber ten-rod: 10 = 1 ten.',
      'lesson.base10.card3': 'Every 10 cubes become 1 rod, and you can ungroup 1 rod back into 10 cubes whenever you need to subtract more units.',
      'lesson.base10.svgCubes': '10 cubes (10 ones)',
      'lesson.base10.svgAction': 'Group 10',
      'lesson.base10.svgRod': '1 rod (1 ten)',
      'lesson.base10.svgEq': '10 ones = 1 ten (10)',

      // Mini-Lesson — Module 3: Multiplication Area
      'lesson.multiplicacao.card1': 'Think of a chocolate bar made of equal rows. Instead of memorizing times tables, you can see the whole rectangle or split it into two easy pieces.',
      'lesson.multiplicacao.card2Text': 'The 6 × 7 rectangle is split into 6 × 5 = 30 and 6 × 2 = 12. Adding both parts gives 30 + 12 = 42.',
      'lesson.multiplicacao.card3': 'Stuck on a tricky product like 6 × 7? Split 7 into 5 + 2 — the 5s and 2s facts are always easy!',
      'lesson.multiplicacao.svgRows': '6 rows',
      'lesson.multiplicacao.svgPartA': '6 × 5 = 30',
      'lesson.multiplicacao.svgPartB': '6 × 2 = 12',
      'lesson.multiplicacao.svgSum': '6 × 7 = 30 + 12 = 42',

      // Mini-Lesson — Module 4: Visual Division
      'lesson.divisao.card1': 'Dividing means sharing equally among friends, like dealing cards in rounds. Whatever is left over and cannot give 1 to everyone is the remainder.',
      'lesson.divisao.card2Text': 'Sharing 7 items into 2 baskets: each basket gets 3 items and 1 is left over (7 ÷ 2 = 3, remainder 1).',
      'lesson.divisao.card3': 'The remainder is always smaller than the number of groups — if there is enough for 1 each, deal one more round!',
      'lesson.divisao.svgG1': 'Basket 1 (3)',
      'lesson.divisao.svgG2': 'Basket 2 (3)',
      'lesson.divisao.svgRem': 'Remainder (1)',
      'lesson.divisao.svgEq': '7 ÷ 2 = 3, remainder 1',

      // Mini-Lesson — Module 5: Fraction Bars
      'lesson.fracoes.card1': 'A fraction is a piece of a whole, like slices of a pizza or a chocolate bar. Different-sized pieces can still cover the exact same length!',
      'lesson.fracoes.card2Text': 'One 1/2 bar has the exact same width as two 1/4 bars placed together: 1/2 = 1/4 + 1/4 = 2/4.',
      'lesson.fracoes.card3': 'The bigger the bottom number (denominator), the more pieces the whole is cut into — so each piece gets smaller!',
      'lesson.fracoes.svgWhole': '1 whole',
      'lesson.fracoes.svgSame': 'Same width!',
      'lesson.fracoes.svgEq': '1/2 = 1/4 + 1/4 = 2/4',

      // Mini-Lesson — Module 6: Decimals & Money
      'lesson.decimais.card1': 'Decimals show up every day in prices: whole dollars before the decimal point and cents after it. On a number line, they sit right between whole numbers.',
      'lesson.decimais.card2Text': 'One $ 1.00 coin plus one $ 0.50 coin make $ 1.50 — right in the middle between 1 and 2 on the line.',
      'lesson.decimais.card3': 'Think of tenths as dimes and hundredths as pennies — every 100 cents make 1 whole!',
      'lesson.decimais.svgLine': 'Number line',
      'lesson.decimais.svgMiddle': 'Halfway between 1 and 2',

      // Mini-Lesson — Module 7: Patterns & Equality
      'lesson.padroes.card1': 'The equals sign (=) works like a level seesaw: both sides must have the exact same total weight. In sequences, look for the jump that repeats every step.',
      'lesson.padroes.card2Text': '4 + 5 equals 9 on the left; to keep the scale level, 6 + 3 also equals 9 on the right.',
      'lesson.padroes.card3': 'The "=" sign does not just mean "write the answer" — it means "the same value on both sides"!',
      'lesson.padroes.svgBalanced': 'Balanced scale (9 = 9)',
      'lesson.padroes.svgLeft': '4 + 5 = 9',
      'lesson.padroes.svgRight': '6 + 3 = 9',

      // Mini-Lesson — Module 8: Area, Perimeter & Symmetry
      'lesson.geometria.card1': 'Think of a yard with grass and a fence: the grass covering the inside is the area, and the fence going all the way around is the perimeter.',
      'lesson.geometria.card2Text': 'In a 3 × 2 rectangle, 6 squares fit inside (area = 6 sq u) and the border adds up to 3 + 2 + 3 + 2 = 10 edges (perimeter = 10 u).',
      'lesson.geometria.card3': 'Area counts the shaded squares inside; perimeter counts only the outer edges around the shape!',
      'lesson.geometria.svgAreaTitle': 'AREA (inside)',
      'lesson.geometria.svgAreaEq': '6 squares = 6 sq u',
      'lesson.geometria.svgPerimTitle': 'PERIMETER (border)',
      'lesson.geometria.svgPerimEq': '3 + 2 + 3 + 2 = 10 u',

      // Mini-Lesson — Module 9: Clock & Ruler
      'lesson.medidas.card1': 'A clock measures time in hours and minutes, and a ruler measures length in centimeters and millimeters. On both tools, smaller ticks show the parts between big numbers.',
      'lesson.medidas.card2Text': 'On the clock (03:15), the short hand points to the hour (3) and the long blue hand shows minutes (15). On the ruler, 1 cm = 10 mm, so 2.5 cm = 25 mm.',
      'lesson.medidas.card3': 'On a clock, each big number equals 5 minutes for the long hand; on a ruler, every 1 cm always equals 10 mm!',
      'lesson.medidas.svgHour': 'Short: hour (3)',
      'lesson.medidas.svgMin': 'Long: min (15)',
      'lesson.medidas.svgRulerTitle': '1 cm = 10 mm',

      // Mini-Lesson — Module 10: Bar Charts & Spinner
      'lesson.graficos.card1': 'Bar charts turn survey counts into towers so you can compare totals in a glance. A spinner shows chance: the more slices a color has, the more likely it is to land there.',
      'lesson.graficos.card2Text': 'In the chart, Apple (4) is the tallest bar; on the spinner, 3 of 4 blue slices give Blue a 75% chance versus 25% for Amber.',
      'lesson.graficos.card3': 'The more times you spin the wheel, the closer the observed results get to the expected chance!',
      'lesson.graficos.svgChartTitle': 'Bars (height = total)',
      'lesson.graficos.svgSpinnerTitle': 'Spinner (3/4 Blue = 75%)',
      'lesson.graficos.svgChance': 'Blue 75% • Amber 25%',

      // Module 1: Ten-Frames
      'dezena.title': 'Ten-Frames',
      'dezena.subtitle': 'Tap cells to build numbers up to 20 and discover friends of 10.',
      'dezena.freeInstruction': 'Tap cells to add or remove blue and amber counters and watch the sum update.',
      'dezena.c1': 'Challenge 1: There are 6 blue counters. Fill the 1st frame with amber counters to make 10.',
      'dezena.c2': 'Challenge 2: Build 14 by filling the 1st frame (10) and placing 4 counters in the 2nd frame.',
      'dezena.c3': 'Challenge 3: There are 3 blue counters. How many amber counters make 10 in the 1st frame?',
      'dezena.c4': 'Challenge 4: Starting with 8 blue counters, add 5 amber counters to see 8 + 5 = 13.',
      'dezena.c5': 'Challenge 5: Build 17 with a full 1st frame and exactly 3 empty slots left in the 2nd frame.',
      'dezena.c6': 'Challenge 6: There are 15 counters. Remove counters until exactly 9 remain in the 1st frame (15 − 6).',
      'dezena.c7': 'Challenge 7: Build 12 using exactly 6 blue counters and 6 amber counters (double 6).',
      'dezena.c8': 'Challenge 8: There are 7 blue counters. Add amber counters until the total reaches 16 (7 + [?] = 16).',
      'dezena.c9': 'Challenge 9: There are 18 counters. Remove counters until only 1 counter stays in the 2nd frame (11).',
      'dezena.c10': 'Challenge 10: Fill the 1st frame with blue (10) and add amber in the 2nd until only 1 slot is left before 20.',
      'dezena.randMake10': 'Random Challenge: There are {blue} blue counters. Fill the 1st frame with amber counters to make 10.',
      'dezena.randCrossTen': 'Random Challenge: Starting with {blue} blue counters, add {amber} amber counters to make {target}.',
      'dezena.randTakeAway': 'Random Challenge: There are {start} counters. Remove counters until exactly {target} remain.',
      'dezena.frame1': '1st Frame (One Ten)',
      'dezena.frame2': '2nd Frame (Extra Ones)',
      'dezena.colorBlue': 'Blue Counter',
      'dezena.colorAmber': 'Amber Counter',
      'dezena.addOne': '+1 counter',
      'dezena.fillTen': 'Make 10',
      'dezena.totalLabel': 'Total: {total}',
      'dezena.toMake10': '{n} more to make 10',
      'dezena.exact10': '1 full ten!',
      'dezena.over10': '10 + {extra} = {total}',
      'dezena.cellAria': 'Frame {frame}, slot {pos}',
      'dezena.hintNeedMore': 'You have {current}. Add {diff} more counter(s) to reach {target}.',
      'dezena.hintTooMany': 'You have {current}. Remove {diff} counter(s) to get {target}.',
      'dezena.hintUseAmber': 'Keep the {blue} blue counters and use amber counters to complete it.',
      'dezena.hintColors': 'Use exactly {blue} blue and {amber} amber counters (now: {curBlue} blue, {curAmber} amber).',
      'dezena.hintFillFirst': 'Fill all 10 slots in the 1st frame first, then put {extra} in the 2nd.',
      'dezena.success1': 'Spot on! 6 + 4 = 10 — you found the friend of 6 to make 10!',
      'dezena.success2': 'Awesome! 10 + 4 = 14 — one full ten and 4 ones!',
      'dezena.success3': 'Well done! 3 + 7 = 10 — 3 and 7 are friends of 10!',
      'dezena.success4': 'Great work! 8 + 5 = 10 + 3 = 13!',
      'dezena.success5': 'Nice! 17 is 10 + 7 (only 3 away from 20)!',
      'dezena.success6': 'Great! 15 − 6 = 9 — removing 5 from the 2nd frame and 1 from the 1st!',
      'dezena.success7': 'Awesome! 6 + 6 = 12 — double 6 fills 10 + 2!',
      'dezena.success8': 'Sharp thinking! 7 + 9 = 16 (3 fill 10 and 6 go in the 2nd frame)!',
      'dezena.success9': 'Spot on! 18 − 7 = 11 — one full ten and 1 extra one!',
      'dezena.success10': 'Fantastic! 10 blue + 9 amber = 19 (just 1 empty slot before 20)!',
      'dezena.successRand': 'Awesome! You solved the Random Ten-Frame Challenge (total: {total})!',

      // Module 2: Base-10 Blocks
      'base10.title': 'Base-10 Blocks',
      'base10.subtitle': 'Combine cubes, rods, and flats to see tens and hundreds form.',
      'base10.freeInstruction': 'Add or remove blocks and tap rods to see how 10 ones become 1 ten.',
      'base10.c1': 'Challenge 1: Build the number 134 using flats (100), rods (10), and cubes (1).',
      'base10.c2': 'Challenge 2: Build the number 205 — notice the tens place has 0 rods!',
      'base10.c3': 'Challenge 3: Starting at 34, add +23 by placing rods and cubes to reach 57.',
      'base10.c4': 'Challenge 4: Starting at 27, add +15 and watch 10 cubes regroup into 1 rod!',
      'base10.c5': 'Challenge 5: From 32, subtract 15. Ungroup 1 rod (10) into 10 cubes so you can take away 5!',
      'base10.c6': 'Challenge 6: Starting at 85, add +37 and watch 10 rods regroup into 1 flat (100)!',
      'base10.c7': 'Challenge 7: Show 45 a different way: leave exactly 3 rods and 15 cubes on the mat!',
      'base10.c8': 'Challenge 8: From 120, subtract 45 by ungrouping the flat and a rod along the way.',
      'base10.c9': 'Challenge 9: Starting at 168, add +54 with regrouping in both ones and tens!',
      'base10.c10': 'Challenge 10: From 203, subtract 126. Ungroup 1 flat into 10 rods, then 1 rod into 10 cubes!',
      'base10.randBuild': 'Random Challenge: Build the number {target} using flats (100), rods (10), and cubes (1).',
      'base10.randAdd': 'Random Challenge: Starting at {start}, add +{delta} (watch the regrouping!).',
      'base10.randSub': 'Random Challenge: From {start}, subtract {delta}. Ungroup 1 rod (10) into 10 cubes!',
      'base10.success1': 'Excellent! 1 flat (100) + 3 rods (30) + 4 cubes (4) = 134!',
      'base10.success2': 'Spot on! 2 flats (200) + 0 rods + 5 cubes = 205!',
      'base10.success3': 'Well done! 34 + 23 = 57!',
      'base10.success4': 'Well done! 27 + 15 = 42. Ten cubes grouped into 1 new rod!',
      'base10.success5': 'Awesome! You ungrouped 1 ten and found that 32 − 15 = 17!',
      'base10.success6': 'Great! 85 + 37 = 122 — 10 tens merged into 1 hundred!',
      'base10.success7': 'Nice! 30 + 15 = 45 — the same value with 1 ten ungrouped!',
      'base10.success8': 'Excellent! 120 − 45 = 75 after ungrouping a hundred and a ten!',
      'base10.success9': 'Fantastic! 168 + 54 = 222 with double regrouping!',
      'base10.success10': 'Amazing! 203 − 126 = 77 crossing zero in the tens place!',
      'base10.successRand': 'Awesome! You solved the Random Challenge and reached {target}!',
      'base10.hintCustomDecomp': 'Leave exactly {tens} rod(s) and {units} cube(s) (now: {curTens} T and {curUnits} O).',
      'base10.hundreds': 'Hundreds',
      'base10.tens': 'Tens',
      'base10.units': 'Ones',
      'base10.flats': 'Flats (100)',
      'base10.rods': 'Rods (10)',
      'base10.cubes': 'Cubes (1)',
      'base10.ungroup100': 'Ungroup 1 → 10 T',
      'base10.ungroup10': 'Ungroup 1 → 10 O',
      'base10.group10': 'Group 10 T → 1 H',
      'base10.group1': 'Group 10 O → 1 T',
      'base10.dragTip': 'Tip: tap or drag a rod (10) onto the cubes to ungroup it.',
      'base10.resetBoard': 'Reset board',
      'base10.emptyFlats': 'No flats',
      'base10.emptyRods': 'No rods',
      'base10.emptyCubes': 'No cubes',
      'base10.limitFlats': 'Maximum of 9 flats (900) reached on this board.',
      'base10.infoMerged100': '10 rods (10) grouped into 1 flat (100)!',
      'base10.infoMerged10': '10 cubes (1) grouped into 1 rod (10)!',
      'base10.infoChain100': 'Chain regrouping: 10 tens became 1 hundred (100)!',
      'base10.hintNoCubes': 'No cubes left. Tap or drag 1 rod (10) to the cubes to ungroup it.',
      'base10.hintTooManyRods': 'Remove a few rods before ungrouping another flat.',
      'base10.hintTooManyCubes': 'Remove a few cubes before ungrouping another rod.',
      'base10.infoUngrouped100': '1 flat (100) was ungrouped into 10 rods (10).',
      'base10.infoUngrouped10': '1 rod (10) was ungrouped into 10 cubes (1).',
      'base10.hintNeedUngroup': 'You reached 17! To practice borrowing, click "Reset board" and ungroup 1 rod (10).',
      'base10.hintNeedGroup': 'The value is right! Now click "Group 10" to tidy up the place values.',
      'base10.hintNeedBorrow': 'You need to take away 5 cubes, but only have {units}. Tap or drag 1 rod (10) to the cubes!',
      'base10.hintAddMore': 'You are at {total}. Add {diff} more to reach {target}.',
      'base10.hintRemoveMore': 'You are at {total}. Remove {diff} to reach {target}.',
      'base10.ariaFlat': '100 flat. Tap to ungroup into 10 rods.',
      'base10.ariaRod': '10 rod. Tap to ungroup into 10 cubes.',
      'base10.ariaCube': '1 cube. Tap to remove.',

      // Module 3: Multiplication Area
      'mult.title': 'Multiplication Area',
      'mult.subtitle': 'Build grids and split areas to visualize times tables.',
      'mult.freeInstruction': 'Adjust rows and columns or click "Split Rectangle" to break the product into two parts.',
      'mult.c1': 'Challenge 1: Build a rectangle of 4 rows by 6 columns to see 4 × 6.',
      'mult.c2': 'Challenge 2: Build a square of 5 rows by 5 columns to see 5 × 5 = 25.',
      'mult.c3': 'Challenge 3: The rectangle is 3 × 7. Rotate or resize to 7 × 3 and see the area stays 21!',
      'mult.c4': 'Challenge 4: Build 6 × 7, turn on "Split Rectangle", and split it into (6 × 5) + (6 × 2).',
      'mult.c5': 'Challenge 5: Build a rectangle with area 36 without using the 6 × 6 square (e.g. 4 × 9 or 9 × 4).',
      'mult.c6': 'Challenge 6: Build 8 × 6 and split it in half into two equal parts: (8 × 3) + (8 × 3).',
      'mult.c7': 'Challenge 7: Build a rectangle with area 24 without using 4 on either side!',
      'mult.c8': 'Challenge 8: Build 7 × 9 and split it into (7 × 5) + (7 × 4) = 35 + 28.',
      'mult.c9': 'Challenge 9: Build a square (rows = columns) whose area is exactly 64.',
      'mult.c10': 'Challenge 10: Build 9 × 8 and split it into (9 × 5) + (9 × 3) to see 45 + 27 = 72.',
      'mult.randDims': 'Random Challenge: Build a rectangle with {r} rows and {c} columns ({r} × {c}).',
      'mult.randSplit': 'Random Challenge: Build {r} × {c}, turn on "Split Rectangle", and split into ({r} × {a}) + ({r} × {b}).',
      'mult.randArea': 'Random Challenge: Build any rectangle on the grid with area equal to {area}.',
      'mult.success1': 'Well done! 4 rows of 6 squares make exactly 24!',
      'mult.success2': 'Spot on! 5 × 5 = 25 — a perfect square!',
      'mult.success3': 'Awesome! 3 × 7 and 7 × 3 have the exact same area (21) — commutative property!',
      'mult.success4': 'Awesome! 6 × 7 = (6 × 5) + (6 × 2) = 30 + 12 = 42. Much easier to compute!',
      'mult.success5': 'Excellent! You found another rectangle with area 36!',
      'mult.success6': 'Great! 8 × 6 = 24 + 24 = 48 — splitting in half doubles an easy product!',
      'mult.success7': 'Well done! 3 × 8 (or 8 × 3) also makes area 24!',
      'mult.success8': 'Brilliant! 7 × 9 = 35 + 28 = 63!',
      'mult.success9': 'Perfect! 8 × 8 = 64 — you found the square side!',
      'mult.success10': 'Fantastic! 9 × 8 = 45 + 27 = 72 using the distributive property!',
      'mult.successRand': 'Awesome! You solved the Random Challenge ({rows} × {cols} = {area})!',
      'mult.hintDims': 'Your rectangle is {rows} × {cols} (area {area}). Adjust to {tr} rows and {tc} columns.',
      'mult.hintSplitDims': 'First set the rectangle to {tr} × {tc} (currently {rows} × {cols}).',
      'mult.hintSplitOn': 'Now click "Split Rectangle" to break {tc} into {a} + {b}.',
      'mult.hintSplitPos': 'Current split: {ca} + {cb}. Move the split to make {a} + {b}!',
      'mult.hintAreaLess': 'Current area: {area} ({rows} × {cols}). Need {diff} more squares to reach {target}.',
      'mult.hintAreaMore': 'Current area: {area} ({rows} × {cols}). {diff} over {target}.',
      'mult.hintForbidden': 'Area is right ({target}), but try another shape without using {forbid}!',
      'mult.hintSquare': 'Current area: {area} ({rows} × {cols}). For a square, rows and columns must match and equal {target}!',
      'mult.hintNeed2Cols': 'Increase to at least 2 columns to split the rectangle.',
      'mult.stageTip': 'Tap any square or drag the blue handle to resize the rectangle.',
      'mult.rowsLabel': 'Rows (height)',
      'mult.colsLabel': 'Columns (width)',
      'mult.splitBtn': 'Split Rectangle',
      'mult.joinBtn': 'Join Rectangle',
      'mult.rotateBtn': 'Rotate',
      'mult.splitPos': 'Split position',
      'mult.subNormal': '{rows} row(s) with {cols} square(s) in each',
      'mult.subSplit': 'Distributive property: splitting {cols} columns into {a} + {b}',
      'mult.gridAria': 'Rectangle of {rows} rows by {cols} columns, area {total}',

      // Module 4: Visual Division
      'divisao.title': 'Visual Division',
      'divisao.subtitle': 'Share items into equal groups and see the quotient and remainder.',
      'divisao.freeInstruction': 'Pick the total items and number of groups, then deal one per group each round.',
      'divisao.c1': 'Challenge 1: Share 12 items into 3 equal groups until none are left.',
      'divisao.c2': 'Challenge 2: Share 14 items into 4 equal groups and find the remainder.',
      'divisao.c3': 'Challenge 3: With 15 items, pick a number of groups (2 to 6) that gives remainder 0 and deal all.',
      'divisao.success1': 'Perfect! 12 ÷ 3 = 4, remainder 0 — each group has exactly 4 items!',
      'divisao.success2': 'Well done! 14 ÷ 4 = 3, remainder 2 — 2 items are left over!',
      'divisao.success3': 'Excellent! 15 ÷ {d} = {q}, remainder 0 — exact division!',
      'divisao.dividendLabel': 'Items (dividend)',
      'divisao.divisorLabel': 'Groups (divisor)',
      'divisao.dealRound': 'Deal +1 to each',
      'divisao.dealAll': 'Deal all',
      'divisao.collect': 'Collect items',
      'divisao.poolTitle': 'Tray to share ({n})',
      'divisao.remainderTitle': 'Remainder: {n} (not enough for another round)',
      'divisao.exactPool': 'All shared (remainder 0)',
      'divisao.groupLabel': 'Group {n}',
      'divisao.eqFinal': '{div} ÷ {d} = {q}, remainder {r}',
      'divisao.eqCheck': 'Check: {q} × {d} + {r} = {div}',
      'divisao.eqPartial': '{div} ÷ {d} → {q} per group ({left} left in tray)',
      'divisao.hintKeepDistributing': 'You can still share more! Click "Deal +1 to each" ({left} in tray).',
      'divisao.hintSetTarget': 'Set {div} items and {d} groups, then deal all.',
      'divisao.hintSet15': 'Set 15 items and choose a number of groups that divides 15 evenly.',
      'divisao.hintHasRemainder': '15 ÷ {d} left remainder {r}. Try another number of groups (like 3 or 5)!',

      // Module 5: Fraction Bars
      'fracoes.title': 'Fraction Bars',
      'fracoes.subtitle': 'Compare colored pieces and discover equivalent fractions and sums.',
      'fracoes.freeInstruction': 'Snap pieces into Rails A and B to compare widths and discover equivalent fractions.',
      'fracoes.c1': 'Challenge 1: Complete exactly 1 whole on Rail A using only 1/4 pieces.',
      'fracoes.c2': 'Challenge 2: Rail A has 1/2. Build an equivalent fraction on Rail B without using 1/2.',
      'fracoes.c3': 'Challenge 3: On Rail A, build exactly 3/4 using pieces of different sizes (e.g. 1/2 + 1/4).',
      'fracoes.success1': 'Perfect! 4 pieces of 1/4 make exactly 1 whole (4/4 = 1)!',
      'fracoes.success2': 'Awesome! Even with smaller pieces, the width matches 1/2 — they are equivalent fractions!',
      'fracoes.success3': 'Excellent! You added fractions of different sizes to make exactly 3/4!',
      'fracoes.wholeTitle': 'Whole Bar (Reference)',
      'fracoes.wholeUnit': '1 whole',
      'fracoes.railA': 'Rail A',
      'fracoes.railB': 'Rail B',
      'fracoes.subdivide': 'Split (÷2)',
      'fracoes.paletteTitle': 'Fraction Pieces (tap or drag to a rail)',
      'fracoes.paletteTip': 'Tap any piece on a rail to remove it. Use "Split (÷2)" to cut pieces in half.',
      'fracoes.placeholder': 'Tap or drag fraction pieces here',
      'fracoes.placeholderRef': 'Empty reference',
      'fracoes.readoutSummary': 'Rail A: {a}  |  Rail B: {b}',
      'fracoes.badgeEq': 'Equivalent! Rail A ({a}) and Rail B ({b}) have the exact same width!',
      'fracoes.badgeWholeBoth': 'Both rails completed exactly 1 whole!',
      'fracoes.badgeWholeA': 'Rail A completed exactly 1 whole!',
      'fracoes.badgeWholeB': 'Rail B completed exactly 1 whole!',
      'fracoes.badgeOver': 'A rail went past 1 whole — tap a piece to adjust.',
      'fracoes.badgeDefault': 'Compare bar widths against the 1 whole bar above',
      'fracoes.hintLockA': 'In this challenge, Rail A is the reference (1/2). Build your answer on Rail B!',
      'fracoes.hintTooFull': 'This rail is well past 1 whole. Remove a piece before adding more.',
      'fracoes.infoMinSub': 'The pieces on this rail are already at the smallest supported size.',
      'fracoes.infoSubdivided': '1/{old} was split into 1/{d} + 1/{d}!',
      'fracoes.hint1Only4': 'Use only 1/4 pieces on Rail A. Tap other pieces to remove them.',
      'fracoes.hint1More': 'You placed {n}/4 on Rail A. Add more to complete 1 whole!',
      'fracoes.hint1Over': 'Past 1 whole! Tap a piece on Rail A to remove the extra.',
      'fracoes.hint2NoHalf': 'Try matching 1/2 using smaller pieces (like 1/4, 1/6, 1/8, or 1/10)!',
      'fracoes.hint2Less': 'Rail B is still shorter than 1/2. Add more pieces!',
      'fracoes.hint2More': 'Rail B went past 1/2. Tap a piece to adjust.',
      'fracoes.hint3Diff': 'You reached 3/4! Now try using at least two different sizes (e.g. 1/2 + 1/4).',
      'fracoes.hint3Less': 'Current sum on Rail A: {sum}. Add a bit more to reach 3/4.',
      'fracoes.hint3More': 'Current sum on Rail A: {sum}. Past 3/4 — tap a piece to remove it.',

      // Module 6: Decimals & Money
      'decimais.title': 'Decimals & Money',
      'decimais.subtitle': 'Combine coins and watch the decimal value move along the 0 to 5 number line.',
      'decimais.freeInstruction': 'Tap coins to place them on the tray and watch the marker slide along the number line.',
      'decimais.c1': 'Challenge 1: Build exactly {target} on the tray and see it land halfway between 1 and 2.',
      'decimais.c2': 'Challenge 2: Combine coins to make {target} on the number line.',
      'decimais.c3': 'Challenge 3: Build {target} without using any {one} coin.',
      'decimais.success1': 'Perfect! You built {target} — right at one and a half!',
      'decimais.success2': 'Well done! You built {target} on the tray and number line!',
      'decimais.success3': 'Awesome! You built {target} using only smaller coins!',
      'decimais.lineTitle': 'Number Line (0 to 5)',
      'decimais.paletteTitle': 'Available coins (tap to add)',
      'decimais.trayTitle': 'Your tray ({count} coins — tap a coin to remove)',
      'decimais.trayEmpty': 'Tray is empty. Tap coins above to add values.',
      'decimais.decomp': '{w} whole(s) + {t} tenth(s) + {h} hundredth(s)',
      'decimais.hintMax': 'This number line goes up to {max}. Remove a coin before adding more.',
      'decimais.hintLess': 'You have {cur}. Add {diff} more to reach {target}.',
      'decimais.hintMore': 'You have {cur}. That is {diff} over {target} — tap a coin on the tray to remove it.',
      'decimais.hintNoOne': 'The total is right, but remove the {one} coin and use smaller coins!',

      // Module 7: Patterns & Equality
      'padroes.title': 'Patterns & Equality',
      'padroes.subtitle': 'Find the next term in sequences and balance sums on a scale without letters.',
      'padroes.freeInstruction': 'Switch between Sequences and Equality Scale to explore patterns and balanced sums.',
      'padroes.c1': 'Challenge 1: Look at the jump in 3, 6, 9, 12 and pick the next number.',
      'padroes.c2': 'Challenge 2: Balance the scale by finding the missing number in 4 + 5 = 6 + [?].',
      'padroes.c3': 'Challenge 3: Balance the scale by finding the missing number in 8 + 6 = 9 + [?].',
      'padroes.success1': 'Perfect! The sequence increases by 3 each time: 3, 6, 9, 12, 15!',
      'padroes.success2': 'Well done! 4 + 5 = 9 and 6 + 3 = 9 — both pans have the same weight!',
      'padroes.success3': 'Excellent! 8 + 6 = 14 and 9 + 5 = 14 — balanced equality!',
      'padroes.tabSeq': 'Sequences',
      'padroes.tabScale': 'Equality Scale',
      'padroes.ruleLabel': 'Pattern rule:',
      'padroes.rulePlus': 'Add +{step} each step',
      'padroes.chooseNext': 'Choose the next number:',
      'padroes.newSeq': 'New sequence',
      'padroes.newEq': 'New equality',
      'padroes.leftPan': 'Left Pan',
      'padroes.rightPan': 'Right Pan',
      'padroes.adjustMystery': 'Adjust the value of [?]:',
      'padroes.balanced': 'Balanced! Both sides equal {val}.',
      'padroes.rightLight': 'The right side is lighter ({r} < {l}). Increase [?].',
      'padroes.rightHeavy': 'The right side is heavier ({r} > {l}). Decrease [?].',
      'padroes.seqHintLow': '{val} is smaller than the next term. Notice how much it grows each step (+{step}).',
      'padroes.seqHintHigh': '{val} is larger than the next term. Notice how much it grows each step (+{step}).',
      'padroes.seqRight': 'That is right! {prev} + {step} = {ans}!',

      // Module 8: Area, Perimeter & Symmetry
      'geo.title': 'Area, Perimeter & Symmetry',
      'geo.subtitle': 'Paint grid squares to measure area, perimeter, and mirror reflections.',
      'geo.freeInstruction': 'Tap squares to draw shapes. Turn on Mirror Mode to draw symmetric figures.',
      'geo.c1': 'Challenge 1: Paint a shape on the grid with Area = 6 squares.',
      'geo.c2': 'Challenge 2: Paint a shape with Area = 4 and Perimeter = 10 (hint: a 2×2 square has perimeter 8!).',
      'geo.c3': 'Challenge 3: Complete the right side of the dashed line to make the figure perfectly symmetric.',
      'geo.success1': 'Well done! Your shape has Area = 6 squares (and Perimeter = {p})!',
      'geo.success2': 'Excellent! Same area 4, but a longer boundary: Perimeter = 10!',
      'geo.success3': 'Perfect! Both sides are exact mirror reflections of each other!',
      'geo.readout': 'Area: {area} u²  |  Perimeter: {perim} u',
      'geo.symYes': 'Symmetric across the center axis!',
      'geo.symNo': 'Not symmetric across the center axis',
      'geo.symEmpty': 'Tap squares to paint',
      'geo.mirrorOn': 'Mirror: ON',
      'geo.mirrorOff': 'Mirror: OFF',
      'geo.hint1Less': 'Current Area: {area}. Paint {diff} more square(s) to reach 6.',
      'geo.hint1More': 'Current Area: {area}. Unpaint {diff} square(s) to make 6.',
      'geo.hint2Area': 'Current Area: {area}, Perimeter: {perim}. First adjust to Area = 4.',
      'geo.hint2Perim': 'Area is 4, but Perimeter is {perim}. Stretch the shape (e.g. 1×4 or L-shape) to reach Perimeter 10!',
      'geo.hint3Left': 'Keep the left half as given and paint its reflection on the right half.',
      'geo.hint3Sym': 'Almost there! Check each row: the right square should be the same distance from the axis.',

      // Module 9: Clock & Ruler
      'medidas.title': 'Clock & Ruler',
      'medidas.subtitle': 'Drag the clock hands and measure lengths in centimeters and millimeters.',
      'medidas.freeInstruction': 'Drag on the clock face or drag the ribbon on the ruler to watch the readings update live.',
      'medidas.c1': 'Challenge 1: Set the clock to show exactly 03:30.',
      'medidas.c2': 'Challenge 2: The clock starts at 02:15. Advance 45 minutes to reach 03:00.',
      'medidas.c3': 'Challenge 3: On the ruler, stretch the ribbon to measure exactly {target} cm (75 mm).',
      'medidas.success1': 'Perfect! 03:30 — the minute hand points to 6 (half past)!',
      'medidas.success2': 'Well done! 02:15 + 45 min = 03:00 on the dot!',
      'medidas.success3': 'Excellent! {target} cm equals exactly 75 mm!',
      'medidas.tabClock': 'Clock',
      'medidas.tabRuler': 'Ruler (cm / mm)',
      'medidas.clockTip': 'Drag on the clock face or use the buttons below.',
      'medidas.rulerTip': 'Drag the tip of the ribbon on the ruler or use the slider.',
      'medidas.clockSub': '{h} hour(s) and {m} minute(s)',
      'medidas.rulerReadout': '{cm} cm  =  {mm} mm',
      'medidas.rulerSub': 'Every 1 cm has exactly 10 mm',
      'medidas.lengthLabel': 'Length (mm)',
      'medidas.hintClock': 'The clock shows {cur}. Adjust the hands to reach {target}.',
      'medidas.hintRulerLess': 'The ribbon measures {cm} cm ({mm} mm). Stretch {diff} mm more to reach 75 mm.',
      'medidas.hintRulerMore': 'The ribbon measures {cm} cm ({mm} mm). Shorten by {diff} mm to reach 75 mm.',

      // Module 10: Bar Charts & Spinner
      'graf.title': 'Bar Charts & Spinner',
      'graf.subtitle': 'Stack blocks into bar charts and compare observed frequency with expected probability.',
      'graf.freeInstruction': 'Stack blocks in the chart or spin the wheel to compare theoretical chance with real outcomes.',
      'graf.c1': 'Challenge 1: Build the bar chart with 5 Apples, 3 Bananas, and 2 Grapes (Orange = 0).',
      'graf.c2': 'Challenge 2: Make Banana have 3 more blocks than Grape, with a chart total of 9.',
      'graf.c3': 'Challenge 3: On the Spinner, set 3 Blue slices (75%) and 1 Amber slice (25%) and spin at least 10 times.',
      'graf.success1': 'Perfect! Apple (5) + Banana (3) + Grape (2) = 10 blocks in the chart!',
      'graf.success2': 'Well done! Banana has 3 more than Grape and the total is exactly 9!',
      'graf.success3': 'Excellent! With 75% expected chance for Blue, you compared theory against {spins} real spins!',
      'graf.tabChart': 'Bar Chart',
      'graf.tabSpinner': 'Probability Spinner',
      'graf.cat0': 'Apple',
      'graf.cat1': 'Banana',
      'graf.cat2': 'Grape',
      'graf.cat3': 'Orange',
      'graf.chartReadout': 'Total: {total} block(s)  |  Tallest bar: {max}',
      'graf.chartSub': 'Tap + or − below each column to stack blocks',
      'graf.spin1': 'Spin 1×',
      'graf.spin10': 'Spin 10×',
      'graf.resetSpins': 'Reset spins',
      'graf.sectorsLabel': 'Blue slices (out of 4):',
      'graf.blue': 'Blue',
      'graf.amber': 'Amber',
      'graf.expected': 'Expected chance',
      'graf.observed': 'Observed frequency ({n} spins)',
      'graf.spinnerReadout': 'Spins: {n}  |  Expected Blue: {exp}%  |  Observed Blue: {obs}%',
      'graf.spinnerSub': 'The more you spin, the closer observed frequency gets to expected chance',
      'graf.hint1': 'Current: Apple={a}, Banana={b}, Grape={c}, Orange={d}. Adjust to 5, 3, 2, and 0.',
      'graf.hint2Diff': 'Banana ({b}) needs to have exactly 3 more blocks than Grape ({c}).',
      'graf.hint2Total': 'The difference is 3! Now adjust the total to 9 (current: {total}).',
      'graf.hint3Sectors': 'Set the spinner to have exactly 3 Blue slices (75%) and 1 Amber slice (25%).',
      'graf.hint3Spins': 'Great! Now spin the wheel until you have at least 10 spins (current: {n}).'
    }
  };

  let currentLang = global.MatbenStorage ? global.MatbenStorage.loadLang() : 'pt';
  if (!SUPPORTED_LANGS.includes(currentLang)) {
    currentLang = 'pt';
  }

  function registerTranslations(lang, entries) {
    if (!SUPPORTED_LANGS.includes(lang) || !entries || typeof entries !== 'object') return;
    Object.assign(DICTIONARIES[lang], entries);
  }

  function getLang() {
    return currentLang;
  }

  function t(key, params) {
    const dict = DICTIONARIES[currentLang] || DICTIONARIES.pt;
    let template = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(DICTIONARIES.pt, key) ? DICTIONARIES.pt[key] : null);

    if (template === null) {
      console.warn('[MatbenI18n] Chave de tradução ausente:', key);
      return key;
    }

    if (params && typeof params === 'object') {
      template = template.replace(/\{(\w+)\}/g, (match, name) => {
        return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match;
      });
    }
    return template;
  }

  function formatNumber(value, decimals) {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    const fixed = typeof decimals === 'number' && decimals >= 0
      ? num.toFixed(decimals)
      : String(num);
    if (currentLang === 'pt') {
      return fixed.replace('.', ',');
    }
    return fixed;
  }

  function formatCurrency(value) {
    const num = Number(value);
    const safe = Number.isFinite(num) ? num : 0;
    const absStr = formatNumber(Math.abs(safe), 2);
    const sign = safe < 0 ? '-' : '';
    if (currentLang === 'pt') {
      return `${sign}R$ ${absStr}`;
    }
    return `${sign}$ ${absStr}`;
  }

  function applyTranslations(root) {
    const scope = root || document;
    document.documentElement.lang = currentLang === 'en' ? 'en-US' : 'pt-BR';

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = t(titleEl.getAttribute('data-i18n'));
    }

    const textNodes = scope.querySelectorAll('[data-i18n]');
    textNodes.forEach((el) => {
      if (el.tagName === 'TITLE') return;
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    const ariaNodes = scope.querySelectorAll('[data-i18n-aria]');
    ariaNodes.forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    const titleAttrNodes = scope.querySelectorAll('[data-i18n-title]');
    titleAttrNodes.forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });

    // Atualiza todos os botões de alternância PT | EN na página
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-lang-btn');
      const isActive = btnLang === currentLang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  function setLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) {
      console.warn('[MatbenI18n] Idioma não suportado:', lang);
      return currentLang;
    }
    currentLang = lang;
    if (global.MatbenStorage) {
      global.MatbenStorage.saveLang(lang);
    }
    applyTranslations();
    listeners.forEach((cb) => {
      try {
        cb(currentLang);
      } catch (err) {
        console.warn('[MatbenI18n] Erro em listener de idioma:', err);
      }
    });
    return currentLang;
  }

  function onLangChange(cb) {
    if (typeof cb !== 'function') return () => {};
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  const api = {
    SUPPORTED_LANGS: SUPPORTED_LANGS.slice(),
    getLang,
    setLang,
    t,
    formatNumber,
    formatCurrency,
    registerTranslations,
    applyTranslations,
    onLangChange
  };

  global.MatbenI18n = api;
  global.t = t;
  global.formatNumber = formatNumber;
  global.formatCurrency = formatCurrency;
})(window);
