# GEMINI.md — Laboratório Visual de Matemática Básica (Ensino Fundamental)

## 1. Objetivo e Escopo do Projeto
Construir um portal web estático, interativo e 100% client-side para ensinar Matemática Básica (Ensino Fundamental) de forma visual e tátil (abordagem concreto → pictórico → abstrato), voltado a alunos que têm dificuldade com o ensino tradicional baseado em decoreba.

*   **No escopo:** Portal principal (`index.html`) com mapa de trilhas, persistência de progresso em `localStorage` e 5 módulos interativos independentes (Blocos Base 10, Retângulo de Multiplicação, Barras de Frações, Elevador de Negativos e Balança de Equações), cada um com modo livre + 3 micro-desafios guiados.
*   **Fora de escopo:** Backend, banco de dados, autenticação de usuários, frameworks JS com build (React/Vite/Webpack), chamadas a APIs externas ou conteúdos de Ensino Médio/Cálculo.
*   **Critério objetivo de sucesso:** Todos os 5 módulos abrem sem erros de console, funcionam com toque (mobile) e mouse (desktop), salvam progresso no `localStorage` e passam na validação visual e funcional via `playwright-cli`.

## 2. Ambiente, Agente e Stack Técnica
*   **Sistema Operacional / Shell:** Windows (PowerShell).
*   **Agente Executor:** O próprio **Antigravity** atua como agente executor do projeto. Não utilizar API do Gemini, SDK `google-genai` nem exigir `GEMINI_API_KEY`.
*   **Stack Permitida:** HTML5 semântico, CSS3 (Custom Properties, Flexbox, Grid), JavaScript Vanilla (ES6+), SVG e HTML5 Canvas.
*   **Stack Proibida:** Bibliotecas que exijam `npm build`, jQuery, Bootstrap, frameworks CSS pesados ou dependências externas via CDN que quebrem o uso offline (usar fontes do sistema ou fallback limpo).
*   **Servidor local para testes:** `python -m http.server 8000` (via PowerShell).

## 3. Arquitetura de Pastas e Módulos
Cada arquivo possui responsabilidade única. Não concentrar todos os módulos em um único HTML.

```text
/
├── GEMINI.md
├── index.html                  # Portal principal, mapa de módulos e barra de progresso geral
├── css/
│   └── style.css               # Design system global (cores, tipografia, botões, layout mobile-first)
├── js/
│   ├── storage.js              # Leitura/escrita padronizada no localStorage (chave única)
│   ├── ui-helpers.js           # Feedback visual não-punitivo, header de módulo e controle de desafios
│   ├── mod-base10.js           # Lógica interativa do Módulo 1 (Blocos Base 10)
│   ├── mod-multiplicacao.js    # Lógica interativa do Módulo 2 (Retângulo de Multiplicação)
│   ├── mod-fracoes.js          # Lógica interativa do Módulo 3 (Barras de Frações)
│   ├── mod-negativos.js        # Lógica interativa do Módulo 4 (Elevador de Subsolo)
│   └── mod-balanca.js          # Lógica interativa do Módulo 5 (Balança de Equações)
└── modulos/
    ├── base10.html             # Tela do Módulo 1
    ├── multiplicacao.html      # Tela do Módulo 2
    ├── fracoes.html            # Tela do Módulo 3
    ├── negativos.html          # Tela do Módulo 4
    └── balanca.html            # Tela do Módulo 5
4. Contratos de Entrada, Saída e UI Mobile-First
Encoding e Idioma: Todos os arquivos em UTF-8, interface 100% em Português do Brasil (lang="pt-BR").

Schema obrigatório no localStorage: Chave única mathlab_progress_v1 armazenando JSON:

JSON
{
  "base10": { "completedChallenges": [1, 2], "total": 3 },
  "multiplicacao": { "completedChallenges": [], "total": 3 },
  "fracoes": { "completedChallenges": [], "total": 3 },
  "negativos": { "completedChallenges": [], "total": 3 },
  "balanca": { "completedChallenges": [], "total": 3 }
}
Otimização Obrigatória para Celulares (Mobile-First):

Incluir <meta name="viewport" content="width=device-width, initial-scale=1.0"> em todas as páginas HTML.

Layout responsivo com Flexbox/Grid colapsando para coluna única em telas menores que 768px.

Proibição estrita de rolagem horizontal na página (overflow-x: hidden no body).

Tabelas ou painéis largos devem ficar em containers roláveis (overflow-x: auto) ou virar cards no mobile.

Elementos interativos (botões, sliders, peças arrastáveis) com área de toque mínima de 44px x 44px.

Interações de arrastar/soltar devem usar Pointer Events (pointerdown, pointermove, pointerup) com touch-action: none na área manipulável para não acionar scroll da tela no celular.

5. Regras de Negócio e Fases de Execução
Regras Didáticas Obrigatórias (aplicadas a todos os módulos):

Visual tátil e limpo: Fundo claro suave (#F8FAFC), cards brancos (#FFFFFF) com bordas suaves e sombras leves, paleta de alto contraste amigável para crianças (cores fixas por valor/tipo de peça).

Mexer primeiro, ler depois: Máximo de 2 linhas de instrução por tela. A notação matemática (equação/conta) deve aparecer como legenda dinâmica que atualiza em tempo real conforme o aluno manipula as peças.

Feedback não-punitivo: Proibido exibir "X" vermelho gigante ou mensagens de "Errado!". Quando o desafio não estiver resolvido, o próprio estado visual mostra a diferença (ex: balança inclinada, barra sobrando) com dica curta e neutra.

Lista fechada de módulos: Apenas os 5 módulos abaixo (base10, multiplicacao, fracoes, negativos, balanca). Não inventar módulos extras.

Fases de Execução (ordem obrigatória):

Fase 1 — Casca, Design System e Portal (index.html, css/style.css, js/storage.js, js/ui-helpers.js): Criar o portal com os 5 cards de módulos, barra de progresso geral lida do localStorage e botão de resetar progresso.

Fase 2 — Módulo 1: Blocos Base 10 (modulos/base10.html, js/mod-base10.js): Cubinhos (1), barras (10) e placas (100). Juntar 10 unidades funde em 1 dezena; clicar/arrastar 1 dezena para unidades desagrupa em 10 unidades. Legenda dinâmica mostra o número formado (C, D, U). Modo livre + 3 desafios (ex: formar 134, somar 27 + 15 com reagrupamento, subtrair 32 - 15 desagrupando).

Fase 3 — Módulo 2: Retângulo de Multiplicação (modulos/multiplicacao.html, js/mod-multiplicacao.js): Grade interativa ajustável de 1x1 até 10x10 com sliders ou arraste de canto. Ferramenta "Cortar Retângulo" que divide a grade em duas cores para visualizar propriedade distributiva (ex: 6x7 = 6x5 + 6x2). Modo livre + 3 desafios.

Fase 4 — Módulo 3: Barras de Frações (modulos/fracoes.html, js/mod-fracoes.js): Barra inteira de referência (1) e trilhos abaixo onde o aluno adiciona e subdivide peças (1/2, 1/3, 1/4, 1/6, 1/8, 1/10, 1/12) com encaixe magnético. Mostra soma dinâmica e equivalência quando as larguras coincidem. Modo livre + 3 desafios.

Fase 5 — Módulo 4: Elevador de Subsolo (modulos/negativos.html, js/mod-negativos.js): Prédio visual com andares de -10 a +10 (térreo 0 destacado). Controles de subir (+) e descer (-) que animam o elevador e mostram a expressão matemática correspondente (-2 + 5 = +3). Modo livre + 3 desafios.

Fase 6 — Módulo 5: Balança de Equações (modulos/balanca.html, js/mod-balanca.js): Balança de dois pratos com física visual de inclinação. Peças de peso 1 e caixa misteriosa x. Botões para adicionar/remover pesos ou dividir igualmente os dois pratos simultaneamente até isolar x. Modo livre + 3 desafios.

6. Validações Obrigatórias e Tratamento de Erros
Zero erros de runtime: Ao abrir qualquer página em http://localhost:8000, console.error e exceções não tratadas devem ser 0.

Resiliência do localStorage: Se o JSON em mathlab_progress_v1 estiver corrompido ou indisponível, capturar exceção, restaurar o schema padrão sem travar a interface e logar aviso via console.warn.

Precisão matemática:

Em fracoes.js, comparar equivalência com tolerância Math.abs(a - b) < 1e-6 (nunca === direto em floats).

Em balanca.js, garantir que o valor oculto de x seja sempre inteiro positivo e que a equação exibida bata exatamente com a soma dos pesos nos pratos.

Validação por fase: Ao concluir cada fase, iniciar servidor local (se não estiver rodando) e validar via playwright-cli em viewport desktop (1280x800) e mobile (390x844) que: não há overflow-x, não há erros no console e pelo menos 1 desafio do módulo pode ser completado e salvo no localStorage.

7. Guardrails, Git e Proibições para o Agente
Não alterar arquivos fora do escopo da fase atual.

Não usar alert(), confirm() ou prompt() nativos do navegador (usar modais ou banners internos do ui-helpers.js).

Fluxo incremental com commit obrigatório: Executar exatamente uma fase por vez. Ao concluir a fase, rodar as validações (console, layout desktop/mobile e funcionamento do desafio) no PowerShell. Assim que a fase passar 100%, executar imediatamente git add e git commit com mensagem descritiva (ex: feat: concluir fase 2 - modulo blocos base 10) antes de iniciar a fase seguinte.

8. Prioridade, Skills Externas e Checklist de Encerramento
Hierarquia: As regras deste GEMINI.md têm prioridade sobre qualquer sugestão de skill externa.

Validação visual: Ao finalizar cada fase de UI, validar o layout em desktop e mobile usando playwright-cli.

Uso sob demanda: Só executar auditorias completas de design (impeccable) ou revisão/simplificação de código (agent-skills) quando solicitado pelo usuário.

Checklist pré-push (antes de subir para o GitHub): Validar todos os fluxos e layouts no playwright-cli, aplicar polimento visual com impeccable e rodar revisão final (code-review-and-quality ou code-simplify do agent-skills).