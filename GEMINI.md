# GEMINI.md — Matben: Laboratório Visual de Matemática (Ensino Fundamental 1 e 2 | PT-BR & EN-US)

## 1. Objetivo e Escopo do Projeto
Construir o **Matben**, um portal web estático, interativo, bilíngue (PT-BR / EN-US) e 100% client-side para ensinar Matemática do **Ensino Fundamental completo (1º ao 9º ano)** pela abordagem **CPA (Concreto → Pictórico → Abstrato)**, voltado a alunos que têm dificuldade com o ensino tradicional baseado em decoreba.

*   **No escopo:** Portal principal (`index.html`) com a identidade **Matben**, filtro/abas entre **Fundamental 1 (1º–5º ano)** e **Fundamental 2 (6º–9º ano)**, alternador instantâneo de idioma (`PT | EN`), persistência de progresso e idioma no `localStorage` e **18 módulos interativos independentes** (10 no Marco 1 + 8 no Marco 2), cada um com modo livre + 3 micro-desafios guiados.
*   **Fora de escopo:** Ensino Médio/Cálculo, backend, banco de dados, autenticação, frameworks JS com build (React/Vite/Webpack) ou chamadas a APIs externas.
*   **Critério objetivo de sucesso:** Todos os módulos do marco executado abrem sem erros de console, funcionam com toque (mobile/tablet) e mouse (desktop), alternam corretamente entre PT-BR e EN-US (incluindo formatação numérica), salvam progresso no `localStorage` e passam na validação visual e funcional via `playwright-cli`.

## 2. Ambiente, Agente e Stack Técnica
*   **Sistema Operacional / Shell:** Windows (PowerShell).
*   **Agente Executor:** O próprio **Antigravity** atua como agente executor do projeto. Não utilizar API do Gemini, SDK `google-genai` nem exigir `GEMINI_API_KEY`.
*   **Stack Permitida:** HTML5 semântico, CSS3 (Custom Properties, Flexbox, Grid), JavaScript Vanilla (ES6+), SVG e HTML5 Canvas.
*   **Stack Proibida:** Bibliotecas que exijam `npm build`, jQuery, Bootstrap ou dependências externas via CDN que impeçam o uso offline (usar pilha de fontes do sistema).
*   **Servidor local para testes:** `python -m http.server 8000` (via PowerShell).

## 3. Arquitetura de Pastas e Módulos
Cada arquivo possui responsabilidade única. Não concentrar múltiplos módulos em um único HTML.

```text
/
├── GEMINI.md
├── index.html                    # Portal Matben, abas EF1/EF2, chave PT/EN e progresso geral
├── css/
│   └── style.css                 # Design system global (cores, tipografia, botões, layout mobile-first)
├── js/
│   ├── storage.js                # Leitura/escrita padronizada no localStorage (progresso + idioma)
│   ├── i18n.js                   # Dicionários PT-BR/EN-US, tradução via data-i18n e formatadores numéricos
│   ├── ui-helpers.js             # Header Matben (com chave PT/EN), feedback não-punitivo e desafios
│   ├── mod-dezena.js             # [EF1] Módulo 1: Quadro de 10 (Ten-Frames)
│   ├── mod-base10.js             # [EF1] Módulo 2: Blocos Base 10
│   ├── mod-multiplicacao.js      # [EF1] Módulo 3: Retângulo de Multiplicação
│   ├── mod-divisao.js            # [EF1] Módulo 4: Divisão Visual
│   ├── mod-fracoes.js            # [EF1] Módulo 5: Barras de Frações
│   ├── mod-decimais.js           # [EF1] Módulo 6: Decimais e Dinheiro
│   ├── mod-padroes.js            # [EF1] Módulo 7: Padrões e Igualdade
│   ├── mod-geometria.js          # [EF1] Módulo 8: Área, Perímetro e Simetria
│   ├── mod-medidas.js            # [EF1] Módulo 9: Relógio e Régua
│   ├── mod-graficos.js           # [EF1] Módulo 10: Gráficos e Roleta de Chance
│   ├── mod-negativos.js          # [EF2] Módulo 11: Elevador de Subsolo
│   ├── mod-balanca.js            # [EF2] Módulo 12: Balança de Equações
│   ├── mod-porcentagem.js        # [EF2] Módulo 13: Grade de Porcentagem
│   ├── mod-proporcao.js          # [EF2] Módulo 14: Barras de Razão e Proporção
│   ├── mod-potencias.js          # [EF2] Módulo 15: Potências e Raízes Visuais
│   ├── mod-angulos.js            # [EF2] Módulo 16: Ângulos e Triângulos
│   ├── mod-pitagoras.js          # [EF2] Módulo 17: Pitágoras Visual
│   └── mod-cartesiano.js         # [EF2] Módulo 18: Plano Cartesiano e Retas
└── modulos/
    ├── dezena.html
    ├── base10.html
    ├── multiplicacao.html
    ├── divisao.html
    ├── fracoes.html
    ├── decimais.html
    ├── padroes.html
    ├── geometria.html
    ├── medidas.html
    ├── graficos.html
    ├── negativos.html
    ├── balanca.html
    ├── porcentagem.html
    ├── proporcao.html
    ├── potencias.html
    ├── angulos.html
    ├── pitagoras.html
    └── cartesiano.html
4. Contratos de Entrada, Saída, i18n e UI Mobile-FirstEncoding e Identidade: Todos os arquivos em UTF-8. Usar Matben como marca no cabeçalho do portal, no rodapé e no <title> de todas as páginas (ex.: Matben — Barras de Frações / Matben — Fraction Bars).Contrato de Internacionalização (js/i18n.js):Idiomas suportados (lista fechada): pt (padrão, pt-BR) e en (en-US).Chave no localStorage: matben_lang_v1 ("pt" ou "en").Troca instantânea via botão PT | EN no cabeçalho de todas as páginas, atualizando document.documentElement.lang, document.title, elementos com data-i18n e textos dinâmicos (sem recarregar a página).Exportar helpers obrigatórios: t(key, params), formatNumber(value, decimals) (vírgula em pt, ponto em en) e formatCurrency(value) (R$ 1,50 em pt, $ 1.50 em en).Nenhum texto visível ao aluno pode ficar hardcoded em apenas um idioma no HTML ou JS.Schema obrigatório de progresso no localStorage: Chave única matben_progress_v1 já preparada desde a Fase 1 para os 18 módulos:JSON{
  "dezena": { "completedChallenges": [], "total": 3 },
  "base10": { "completedChallenges": [], "total": 3 },
  "multiplicacao": { "completedChallenges": [], "total": 3 },
  "divisao": { "completedChallenges": [], "total": 3 },
  "fracoes": { "completedChallenges": [], "total": 3 },
  "decimais": { "completedChallenges": [], "total": 3 },
  "padroes": { "completedChallenges": [], "total": 3 },
  "geometria": { "completedChallenges": [], "total": 3 },
  "medidas": { "completedChallenges": [], "total": 3 },
  "graficos": { "completedChallenges": [], "total": 3 },
  "negativos": { "completedChallenges": [], "total": 3 },
  "balanca": { "completedChallenges": [], "total": 3 },
  "porcentagem": { "completedChallenges": [], "total": 3 },
  "proporcao": { "completedChallenges": [], "total": 3 },
  "potencias": { "completedChallenges": [], "total": 3 },
  "angulos": { "completedChallenges": [], "total": 3 },
  "pitagoras": { "completedChallenges": [], "total": 3 },
  "cartesiano": { "completedChallenges": [], "total": 3 }
}
Otimização Obrigatória para Celulares (Mobile-First):Incluir <meta name="viewport" content="width=device-width, initial-scale=1.0"> em todas as páginas HTML.Layout responsivo com Flexbox/Grid colapsando para coluna única em telas menores que 768px.Proibição estrita de rolagem horizontal na página (overflow-x: hidden no body).Tabelas ou painéis largos devem ficar em containers roláveis (overflow-x: auto) ou virar cards no mobile.Elementos interativos (botões, sliders, peças arrastáveis) com área de toque mínima de 44px x 44px.Interações de arrastar/soltar devem usar Pointer Events (pointerdown, pointermove, pointerup) com touch-action: none na área manipulável.5. Regras de Negócio, Lista Fechada e Fases de ExecuçãoRegras Didáticas Obrigatórias:Visual tátil e limpo: Fundo claro suave (#F8FAFC), cards brancos (#FFFFFF) com cantos arredondados e sombras leves, paleta de alto contraste com cores fixas por tipo de peça.Mexer primeiro, ler depois: Máximo de 2 linhas de instrução por tela. A notação matemática aparece como legenda dinâmica atualizada em tempo real.Feedback não-punitivo: Proibido exibir "X" vermelho gigante ou mensagens de "Errado!" / "Wrong!". Mostrar visualmente o que falta ou sobra com dica curta e neutra.Lista fechada de módulos: Apenas os 18 módulos listados no schema acima. Cards do Marco 2 ficam exibidos como "Em breve / Coming soon" (desabilitados) enquanto apenas o Marco 1 estiver concluído, sendo ativados conforme cada fase do Marco 2 é implementada.MARCO 1 — Casca, Bilíngue e Ensino Fundamental 1 (1º ao 5º ano)Fase 1 — Casca, Design System, i18n e Portal (index.html, css/style.css, js/storage.js, js/i18n.js, js/ui-helpers.js): Portal Matben com abas Fundamental 1 (1º–5º) e Fundamental 2 (6º–9º), chave PT | EN, barra de progresso geral e por ciclo, e botão de resetar progresso.Fase 2 — Módulo 1: Quadro de 10 (dezena.html / mod-dezena.js): Dois Ten-Frames clicáveis para composição até 20 e amigos do 10. Modo livre + 3 desafios.Fase 3 — Módulo 2: Blocos Base 10 (base10.html / mod-base10.js): Cubinhos (1), barras (10) e placas (100) com agrupamento/desagrupamento visual. Modo livre + 3 desafios.Fase 4 — Módulo 3: Retângulo de Multiplicação (multiplicacao.html / mod-multiplicacao.js): Grade ajustável 1x1 a 10x10 com ferramenta "Cortar Retângulo" para distributiva. Modo livre + 3 desafios.Fase 5 — Módulo 4: Divisão Visual (divisao.html / mod-divisao.js): Distribuição de itens em grupos iguais com destaque para o resto (dividendo ÷ divisor = quociente, resto r). Modo livre + 3 desafios.Fase 6 — Módulo 5: Barras de Frações (fracoes.html / mod-fracoes.js): Barra inteira (1) + trilhos com encaixe magnético (1/2 a 1/10) mostrando equivalência e soma. Modo livre + 3 desafios.Fase 7 — Módulo 6: Decimais e Dinheiro (decimais.html / mod-decimais.js): Moedas (1, 0.50, 0.25, 0.10, 0.05 adaptadas para R$/$) conectadas à reta numérica (0 a 5). Modo livre + 3 desafios.Fase 8 — Módulo 7: Padrões e Igualdade (padroes.html / mod-padroes.js): Abas para sequências visuais/numéricas e balança de igualdade sem letras (4 + 5 = 6 + [?]). Modo livre + 3 desafios.Fase 9 — Módulo 8: Área, Perímetro e Simetria (geometria.html / mod-geometria.js): Malha clicável calculando área e perímetro em tempo real + modo "Espelho" de simetria. Modo livre + 3 desafios.Fase 10 — Módulo 9: Relógio e Régua (medidas.html / mod-medidas.js): Relógio analógico arrastável sincronizado com digital + régua interativa em cm/mm. Modo livre + 3 desafios.Fase 11 — Módulo 10: Gráficos e Roleta (graficos.html / mod-graficos.js): Construtor de gráfico de barras por empilhamento + roleta divisível comparando frequência real vs. chance esperada. Modo livre + 3 desafios.MARCO 2 — Ensino Fundamental 2 (6º ao 9º ano)Fase 12 — Módulo 11: Elevador de Subsolo (negativos.html / mod-negativos.js): Prédio visual de -10 a +10 com animações de subir/descer e expressão dinâmica (-2 + 5 = +3). Modo livre + 3 desafios.Fase 13 — Módulo 12: Balança de Equações (balanca.html / mod-balanca.js): Balança de dois pratos com pesos 1 e caixas x; ações simétricas de somar, subtrair ou dividir os dois lados até isolar x. Modo livre + 3 desafios.Fase 14 — Módulo 13: Grade de Porcentagem (porcentagem.html / mod-porcentagem.js): Grade 10×10 pintável conectando porcentagem, fração e decimal, mais simulador visual de desconto e acréscimo sobre um valor base. Modo livre + 3 desafios.Fase 15 — Módulo 14: Barras de Razão e Proporção (proporcao.html / mod-proporcao.js): Barras duplas de escala (ex: receita/mistura) onde multiplicar ou dividir um lado escala proporcionalmente o outro. Modo livre + 3 desafios.Fase 16 — Módulo 15: Potências e Raízes (potencias.html / mod-potencias.js): Quadrados perfeitos (1² a 10²) e cubos isométricos simples (1³ a 4³) mostrando área/volume e a operação inversa (raiz quadrada/cúbica). Modo livre + 3 desafios.Fase 17 — Módulo 16: Ângulos e Triângulos (angulos.html / mod-angulos.js): Transferidor interativo com abertura arrastável (0° a 360°, classificando agudo/reto/obtuso/raso) e triângulo com vértices arrastáveis provando visualmente que a soma dos ângulos internos é 180°. Modo livre + 3 desafios.Fase 18 — Módulo 17: Pitágoras Visual (pitagoras.html / mod-pitagoras.js): Triângulo retângulo com catetos ajustáveis (a, b) e quadrados desenhados sobre cada lado mostrando $a^2 + b^2 = c^2$ em tempo real (com destaque para ternos pitagóricos como 3-4-5 e 6-8-10). Modo livre + 3 desafios.Fase 19 — Módulo 18: Plano Cartesiano e Retas (cartesiano.html / mod-cartesiano.js): Grade cartesiana (-6 a +6) com dois pontos arrastáveis traçando a reta e atualizando em tempo real $y = ax + b$ (inclinação e intercepto). Modo livre + 3 desafios.6. Validações Obrigatórias e Tratamento de ErrosZero erros de runtime: Ao abrir qualquer página em http://localhost:8000, console.error e exceções não tratadas devem ser 0.Resiliência do localStorage: Se matben_progress_v1 ou matben_lang_v1 estiverem corrompidos ou indisponíveis, capturar exceção, restaurar o schema padrão sem travar a interface e logar aviso via console.warn.Precisão matemática:Comparar floats (frações, decimais, porcentagens, proporções, Pitágoras, retas) sempre com tolerância Math.abs(a - b) < 1e-6.Em divisao.js, garantir quociente * divisor + resto === dividendo e 0 <= resto < divisor.Em balanca.js, garantir x inteiro positivo e igualdade exata entre a equação exibida e os pesos nos pratos.Em angulos.js, garantir que a soma dos ângulos internos exibidos no triângulo feche exatamente em 180° (ajustando o terceiro ângulo para evitar erro de arredondamento).Validação por fase: Ao concluir cada fase, rodar validação via playwright-cli em viewport desktop (1280x800) e mobile (390x844) verificando: zero erros de console, zero overflow-x, alternância funcional PT | EN sem chaves não traduzidas, e conclusão + salvamento de pelo menos 1 desafio no localStorage.7. Guardrails, Git e Proibições para o AgenteNão alterar arquivos fora do escopo da fase atual (exceto habilitar o card correspondente no index.html e adicionar traduções em js/i18n.js).Não usar alert(), confirm() ou prompt() nativos do navegador (usar banners/modais internos do ui-helpers.js).Fluxo incremental com commit obrigatório: Executar exatamente uma fase por vez. Ao concluir a fase, rodar todas as validações da seção 6 no PowerShell. Assim que a fase passar nas validações, executar imediatamente git add e git commit com mensagem descritiva (ex: feat: concluir fase 3 - modulo blocos base 10) antes de avançar para a fase seguinte.Parada obrigatória entre marcos: Ao concluir e commitar a Fase 11 (fim do Marco 1), encerrar a execução e aguardar confirmação explícita do usuário antes de iniciar o Marco 2.8. Prioridade, Skills Externas e Checklist de EncerramentoHierarquia: As regras deste GEMINI.md têm prioridade sobre qualquer sugestão de skill externa.Validação visual: Ao finalizar cada fase de UI, validar o layout em desktop e mobile usando playwright-cli.Uso sob demanda: Só executar auditorias completas de design (impeccable) ou revisão/simplificação de código (agent-skills) quando solicitado pelo usuário.Checklist pré-push (antes de subir para o GitHub): Validar todos os fluxos, idiomas e layouts no playwright-cli, aplicar polimento visual com impeccable e rodar revisão final (code-review-and-quality ou code-simplify do agent-skills).