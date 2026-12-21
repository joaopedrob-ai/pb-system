# PB SYSTEM — status do projeto

## No ar
- App: https://joaopedrob-ai.github.io/pb-system/ (PWA, instalar pelo Safari → Adicionar à Tela de Início)
- v1 Núcleo: treino ativo com timer, aquecimento, sugestão de carga, XP/níveis/perdas, poções, penalidade, missão diária, registros, calendário, dicas, backup.
- v1.5 Parte A: medalhas, títulos, baús, auras, missões secundárias, exames de rank, agenda semana/evolução (gráficos), relatório semanal, falas do PB.
- v1.5 Parte B: conta + sincronização (Supabase, projeto `pb-system`, região São Paulo), chat com o PB e refeições por foto (Gemini via Edge Function `pb-ai`, chave no segredo `GEMINI_API_KEY`), endpoint `ingest` para o Atalho do iPhone.
- Segurança: RLS em todas as tabelas, cadastros fechados (config + trigger `pb_single_user`).

- v2 (em andamento): **gerenciador de fases** (`js/phase.js`): recomposição ↔ bulking limpo, ajuste semanal automático de calorias (±100–150 kcal, toda segunda, comparando médias de peso), recomendação de troca de fase (cintura parada/≤45% da altura; meta de peso 85 kg ou cintura +3 cm no bulking). Menu PB → Fase atual.
- v2: **Temporadas + passe + Boss** (`js/season.js`): temporadas de 8 semanas (a 1ª começa na segunda seguinte ao primeiro uso), 7 temas que se repetem; passe com 30 marcos (600 XP cada; XP líquido ganho dentro da temporada; marcos nunca regridem) com emblemas, bônus +150 XP, poções, molduras, títulos e auras exclusivas; semana 8 vira deload automático; Boss = recorde (1RM est.) do exercício principal antes da temporada + 5%, janela da semana 8 até 7 dias depois, +500 XP e medalha Caçador de Bosses; relatório da temporada abre sozinho quando ela acaba. Menu PB → Temporada e passe; card na tela inicial.
- Missão "Tomar T" a cada 15 dias, contando da última vez que foi marcada (base 15/12/2026; se esquecer, fica pendente até marcar). Boss: alvo acompanha a progressão (melhor 1RM est. até a janela + 3%, mín. +2,5 kg). Medalhas de força para cada exercício com carga (+10/25/50/75% sobre a carga inicial; 50/100/200/400 XP).
- **Refactor visual (v22–v25, PRs #1–#4):** Início com 2 níveis de superfície (fundo + card) e azul saturado só no CTA "Iniciar treino" e no item ativo; avatar com borda de 1px sem glow; `[SISTEMA]` virou chip (+XP) dentro do card do treino (só a penalidade continua como faixa vermelha); dragão com fade na base; chip "IA" no balão do PB; Temporada + Semana num bloco só; missão diária com concluídos a 50% e água + proteína numa linha expansível; Status em 2 colunas. Todos os emojis do app trocados por ícones vetoriais monocromáticos (traço 1.75, duotone). Aba PB: chips numa linha ("Conversar" → "IA"), mais respiro no nível/XP, ícone na Sequência e bloco Sistema recolhido por padrão. Nenhuma mudança em XP, missões, rotas ou dados salvos.

## Em espera
- **Atalho da band (Huawei → Apple Saúde → ingest):** a band está sem uso; o app Saúde não tem dados de sono/passos. Retomar quando a band voltar a ser usada (testar Saúde → Explorar → Sono/Passos, depois montar o Atalho passo a passo).
- **Skins do PB e refinamentos de design:** o usuário quer fazer no computador, com mais calma. Base para skins: `img/pb.webp` (recorte com fundo transparente; original em alta no Drive/assets do usuário).

## Próximo (v2)
Editor de treino, refeições salvas, exportação PDF.

## Estrutura
- `index.html`, `css/app.css`, `sw.js` (cache: incrementar versão `?v=` e `pb-vN` a cada mudança)
- `js/data.js` (treinos e dicas), `js/engine.js` (estado e XP), `js/system.js` (v1.5 gamificação), `js/phase.js` (v2 fases), `js/season.js` (v2 temporadas), `js/cloud.js` (Supabase), `js/app.js` (interface)
- `supabase/` (schema e Edge Functions)
- Ícones: helper `ic(nome)` e dicionário `ICONS` no topo de `js/app.js` (SVG 24×24, `stroke: currentColor`; `.d` = preenchimento suave). Emojis que vêm dos dados (medalhas, fases, emblemas, Bosses, recompensas do passe, tags do diário) continuam nos arquivos de dados e viram ícone só na tela, via mapa `EMO` + `icE()` / `emoLabel()`, para não quebrar escolhas e tags já salvas. Emoji novo nos dados → adicionar ao `EMO`.
