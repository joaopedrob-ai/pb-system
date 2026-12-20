/* PB SYSTEM — dados do treino e dicas de execução */
window.PB_DATA = (function () {
  // unit: 'kg' (carga) ou 'pc' (peso corporal). comp: composto (gera aquecimento). each: série por lado.
  const EX = {
    supino_reto: { name: 'Supino reto', grp: 'Peito', comp: true, tip: {
      setup: 'Deite com os olhos abaixo da barra. Escápulas encaixadas pra trás e pra baixo, leve arco nas costas, pés firmes no chão.',
      exec: 'Desça a barra controlada até a linha do mamilo, cotovelos a ~45–60° do tronco. Empurre pra cima e levemente pra trás.',
      feel: 'Peitoral (principalmente meio), ombro da frente e tríceps.',
      err: ['Cotovelos abertos a 90° (sobrecarrega o ombro)', 'Quicar a barra no peito', 'Tirar o quadril do banco'] } },
    supino_incl_halter: { name: 'Supino inclinado c/ halteres', grp: 'Peito', comp: true, tip: {
      setup: 'Banco a 30–45°. Halteres na altura do peito, escápulas encaixadas.',
      exec: 'Desça até sentir o alongamento do peitoral, cotovelos um pouco abaixo do banco. Suba aproximando os halteres sem bater.',
      feel: 'Parte superior do peitoral.',
      err: ['Banco muito inclinado (vira exercício de ombro)', 'Encurtar a amplitude', 'Bater os halteres no topo'] } },
    supino_incl: { name: 'Supino inclinado', grp: 'Peito', comp: true, tip: {
      setup: 'Banco a 30–45°, escápulas encaixadas, pegada um pouco mais aberta que os ombros.',
      exec: 'Desça a barra até a parte alta do peito, controlando. Empurre até quase estender os cotovelos.',
      feel: 'Parte superior do peitoral e ombro da frente.',
      err: ['Descer a barra no pescoço', 'Levantar o quadril', 'Descer rápido demais'] } },
    crossover_baixa: { name: 'Crossover polia baixa', grp: 'Peito', tip: {
      setup: 'Polias na posição mais baixa, um passo à frente, tronco levemente inclinado.',
      exec: 'Traga as mãos de baixo pra cima em arco até a altura do queixo, cotovelos levemente dobrados e fixos.',
      feel: 'Parte superior do peitoral, contraindo no topo.',
      err: ['Dobrar e esticar os cotovelos (vira supino)', 'Usar impulso do corpo', 'Subir demais os ombros'] } },
    crucifixo: { name: 'Crucifixo (máquina ou polia)', grp: 'Peito', tip: {
      setup: 'Ajuste a máquina com as alças na altura do peito. Peito estufado, escápulas pra trás.',
      exec: 'Abra os braços até sentir o peitoral alongar, cotovelos levemente dobrados. Feche abraçando um barril.',
      feel: 'Peitoral inteiro, principalmente no alongamento.',
      err: ['Abrir além do confortável pro ombro', 'Cotovelos dobrando durante o movimento', 'Ombros indo pra frente'] } },
    desenv_militar: { name: 'Desenvolvimento militar', grp: 'Ombro', comp: true, tip: {
      setup: 'Sentado ou em pé, barra/halteres na altura do queixo, abdômen e glúteos firmes.',
      exec: 'Empurre pra cima até quase estender os cotovelos, levando a cabeça levemente à frente no topo. Desça controlado.',
      feel: 'Ombro da frente e lateral, tríceps.',
      err: ['Arquear demais a lombar', 'Descer só metade', 'Usar impulso das pernas'] } },
    elev_lateral: { name: 'Elevação lateral', grp: 'Ombro', tip: {
      setup: 'Em pé, leve inclinação à frente, halteres ao lado do corpo, cotovelos levemente dobrados.',
      exec: 'Suba os braços pros lados até a altura dos ombros, liderando com os cotovelos. Desça devagar (2–3 s).',
      feel: 'Deltoide lateral (o que deixa o ombro largo).',
      err: ['Balançar o tronco', 'Subir o trapézio junto', 'Subir acima da linha do ombro'] } },
    elev_lateral_polia: { name: 'Elevação lateral na polia', grp: 'Ombro', tip: {
      setup: 'Polia baixa, cabo passando na frente ou atrás do corpo, mão do lado oposto à polia.',
      exec: 'Eleve o braço pro lado até a altura do ombro, controlando a volta sem deixar o peso encostar.',
      feel: 'Deltoide lateral com tensão constante.',
      err: ['Puxar com o trapézio', 'Girar o tronco', 'Voltar rápido'] } },
    triceps_pulley: { name: 'Tríceps pulley', grp: 'Tríceps', tip: {
      setup: 'De frente pra polia alta, cotovelos colados ao lado do corpo, tronco levemente inclinado.',
      exec: 'Estenda os cotovelos totalmente, segure 1 s embaixo, volte até ~90° sem mexer os ombros.',
      feel: 'Tríceps (atrás do braço).',
      err: ['Cotovelos saindo do lugar', 'Jogar o corpo em cima da barra', 'Amplitude curta'] } },
    frances_polia: { name: 'Tríceps francês na polia', grp: 'Tríceps', tip: {
      setup: 'De costas pra polia, corda acima da cabeça, cotovelos apontados pra frente.',
      exec: 'Estenda os braços acima da cabeça e volte até sentir o tríceps alongar bem atrás da cabeça.',
      feel: 'Cabeça longa do tríceps (a que dá volume no braço).',
      err: ['Abrir demais os cotovelos', 'Arquear as costas', 'Não alongar na volta'] } },
    frances_halter: { name: 'Tríceps francês c/ halter', grp: 'Tríceps', tip: {
      setup: 'Sentado com apoio nas costas, halter seguro com as duas mãos acima da cabeça.',
      exec: 'Desça o halter atrás da cabeça até alongar o tríceps e estenda de volta, cotovelos apontando pra cima.',
      feel: 'Cabeça longa do tríceps.',
      err: ['Cotovelos abrindo', 'Encurtar a descida', 'Compensar com a lombar'] } },
    crunch_maquina: { name: 'Crunch na máquina', grp: 'Abdômen', tip: {
      setup: 'Ajuste o banco, segure as alças, pés presos.',
      exec: 'Enrole a coluna aproximando costelas do quadril, solte o ar na descida. Volte controlando.',
      feel: 'Reto abdominal.',
      err: ['Puxar com os braços', 'Mexer só o quadril', 'Ir rápido sem contrair'] } },
    puxada_aberta: { name: 'Puxada alta pegada aberta', grp: 'Costas', comp: true, tip: {
      setup: 'Pegada um pouco mais aberta que os ombros, coxas presas, peito estufado.',
      exec: 'Puxe a barra até a parte alta do peito levando os cotovelos pra baixo e pra trás. Suba alongando bem as costas.',
      feel: 'Dorsais (laterais das costas), deixando as costas mais largas.',
      err: ['Puxar com os braços (bíceps)', 'Jogar o tronco muito pra trás', 'Barra atrás da nuca'] } },
    remada_curvada: { name: 'Remada curvada c/ barra', grp: 'Costas', comp: true, tip: {
      setup: 'Quadril pra trás, tronco a ~45°, coluna neutra, joelhos levemente dobrados.',
      exec: 'Puxe a barra em direção ao umbigo, cotovelos próximos do corpo. Desça até esticar os braços sem perder a postura.',
      feel: 'Meio das costas e dorsais.',
      err: ['Arredondar a lombar', 'Levantar o tronco a cada repetição', 'Puxar com impulso'] } },
    serrote: { name: 'Remada serrote', grp: 'Costas', each: true, tip: {
      setup: 'Joelho e mão de um lado no banco, coluna neutra, halter na outra mão.',
      exec: 'Puxe o halter em direção ao quadril, como se serrasse. Desça alongando bem a costa.',
      feel: 'Dorsal do lado que puxa.',
      err: ['Girar o tronco', 'Puxar pro peito (vira ombro)', 'Encurtar a descida'] } },
    crucifixo_inverso: { name: 'Crucifixo inverso', grp: 'Ombro post.', tip: {
      setup: 'Na máquina (peck deck invertido) ou na polia, braços estendidos à frente.',
      exec: 'Abra os braços pra trás em arco até a linha do corpo, segure 1 s e volte controlando.',
      feel: 'Parte de trás do ombro e meio das costas (melhora a postura).',
      err: ['Usar trapézio subindo os ombros', 'Carga alta com amplitude curta', 'Dobrar os cotovelos'] } },
    rosca_scott: { name: 'Rosca scott', grp: 'Bíceps', tip: {
      setup: 'Axilas encaixadas no topo do banco scott, braços apoiados.',
      exec: 'Suba até contrair o bíceps e desça devagar até quase estender o cotovelo.',
      feel: 'Bíceps, principalmente na parte de baixo.',
      err: ['Tirar o braço do apoio', 'Soltar o peso na descida', 'Não estender o braço'] } },
    rosca_martelo: { name: 'Rosca martelo', grp: 'Bíceps', tip: {
      setup: 'Em pé, halteres com pegada neutra (palmas viradas pro corpo).',
      exec: 'Suba sem mexer os cotovelos, desça controlando.',
      feel: 'Braquial e braquiorradial (volume do braço e antebraço).',
      err: ['Balançar o corpo', 'Cotovelo indo pra frente', 'Descer rápido'] } },
    bayesian: { name: 'Bayesian curl (ou rosca banco inclinado)', grp: 'Bíceps', tip: {
      setup: 'De costas pra polia baixa, braço estendido atrás do corpo (ou sentado no banco inclinado com halteres).',
      exec: 'Flexione o cotovelo mantendo o braço atrás do tronco. Volte até alongar totalmente.',
      feel: 'Bíceps em posição alongada (ótimo pra hipertrofia).',
      err: ['Trazer o cotovelo pra frente', 'Amplitude curta', 'Usar impulso'] } },
    encolhimento: { name: 'Encolhimento (trapézio)', grp: 'Trapézio', tip: {
      setup: 'Em pé com halteres ou barra, braços estendidos.',
      exec: 'Suba os ombros em direção às orelhas, segure 1 s no topo, desça alongando.',
      feel: 'Trapézio superior.',
      err: ['Girar os ombros', 'Dobrar os cotovelos', 'Movimento curto'] } },
    pendulo: { name: 'Agachamento pêndulo', grp: 'Quadríceps', comp: true, tip: {
      setup: 'Costas apoiadas, pés no meio da plataforma na largura do quadril.',
      exec: 'Desça o mais fundo que conseguir com controle, joelhos acompanhando a ponta dos pés. Suba empurrando com o pé inteiro.',
      feel: 'Quadríceps (frente da coxa) e glúteos.',
      err: ['Descer pouco', 'Joelhos caindo pra dentro', 'Tirar o calcanhar da plataforma'] } },
    leg_press: { name: 'Leg press', grp: 'Quadríceps', comp: true, tip: {
      setup: 'Lombar e quadril colados no encosto, pés na largura do quadril no meio da plataforma.',
      exec: 'Desça até ~90° de joelho ou mais sem tirar o quadril do banco. Empurre sem travar os joelhos.',
      feel: 'Quadríceps e glúteos.',
      err: ['Quadril saindo do banco no fundo', 'Travar o joelho no topo', 'Amplitude curta com muita carga'] } },
    extensora: { name: 'Cadeira extensora', grp: 'Quadríceps', tip: {
      setup: 'Joelho alinhado com o eixo da máquina, rolo na canela perto do tornozelo.',
      exec: 'Estenda as pernas até o fim, segure 1 s, desça controlando até ~90°.',
      feel: 'Quadríceps, principalmente reto femoral.',
      err: ['Jogar o peso', 'Tirar o quadril do banco', 'Descer rápido'] } },
    flexora: { name: 'Cadeira flexora (sentado)', grp: 'Posterior', tip: {
      setup: 'Sentado, joelho alinhado com o eixo, trave das coxas bem presa. Leve inclinação do tronco à frente ajuda a alongar.',
      exec: 'Flexione os joelhos até o máximo, segure 1 s e volte devagar até quase estender.',
      feel: 'Posterior da coxa (a versão sentada alonga mais e gera mais crescimento).',
      err: ['Quadril levantando do banco', 'Voltar rápido', 'Amplitude curta'] } },
    adutora: { name: 'Cadeira adutora', grp: 'Adutores', tip: {
      setup: 'Costas apoiadas, abertura confortável que alongue a parte interna da coxa.',
      exec: 'Feche as pernas até encostar as almofadas e volte controlando.',
      feel: 'Parte interna da coxa.',
      err: ['Abrir além do confortável', 'Soltar o peso na volta', 'Usar impulso'] } },
    abdutora: { name: 'Cadeira abdutora', grp: 'Glúteos', tip: {
      setup: 'Sentado, tronco levemente inclinado à frente pra pegar mais glúteo.',
      exec: 'Abra as pernas até o máximo, segure 1 s, volte controlando.',
      feel: 'Glúteo médio (lateral do quadril).',
      err: ['Movimento curto', 'Voltar rápido', 'Tronco balançando'] } },
    pant_pe: { name: 'Panturrilha em pé', grp: 'Panturrilha', tip: {
      setup: 'Pontas dos pés na plataforma, joelhos estendidos (sem travar).',
      exec: 'Desça o calcanhar o máximo pra alongar, pausa 1 s embaixo, suba até a ponta dos pés.',
      feel: 'Panturrilha (gastrocnêmio).',
      err: ['Quicar embaixo', 'Amplitude curta', 'Dobrar os joelhos'] } },
    pant_legpress: { name: 'Panturrilha no leg press', grp: 'Panturrilha', tip: {
      setup: 'Pontas dos pés na borda de baixo da plataforma, joelhos estendidos (destravados).',
      exec: 'Deixe a plataforma descer alongando bem e empurre com a ponta dos pés.',
      feel: 'Panturrilha (gastrocnêmio).',
      err: ['Dobrar os joelhos', 'Pés escorregando', 'Movimento curto'] } },
    capitao: { name: 'Elevação de pernas (cadeira capitão)', grp: 'Abdômen', unit: 'pc', tip: {
      setup: 'Antebraços apoiados, costas coladas no encosto.',
      exec: 'Suba os joelhos em direção ao peito enrolando o quadril. Desça devagar sem balançar.',
      feel: 'Abdômen inferior.',
      err: ['Balançar as pernas', 'Só subir as pernas sem enrolar o quadril', 'Descer soltando'] } },
    abd_declinado: { name: 'Abdominal declinado c/ anilha', grp: 'Abdômen', tip: {
      setup: 'Pés presos no banco declinado, anilha no peito.',
      exec: 'Enrole o tronco subindo até ~45°, desça controlando sem encostar totalmente.',
      feel: 'Reto abdominal.',
      err: ['Puxar o pescoço', 'Subir com impulso', 'Subir reto sem enrolar'] } },
    puxada_triangulo: { name: 'Puxada triângulo', grp: 'Costas', comp: true, tip: {
      setup: 'Pegada neutra no triângulo, coxas presas, peito estufado.',
      exec: 'Puxe até a parte alta do peito com os cotovelos colados ao corpo. Suba alongando.',
      feel: 'Dorsais (parte de baixo).',
      err: ['Puxar com os braços', 'Balançar o tronco', 'Não alongar em cima'] } },
    remada_aberta: { name: 'Remada aberta', grp: 'Costas', tip: {
      setup: 'Na máquina ou polia, pegada aberta, peito apoiado ou tronco firme.',
      exec: 'Puxe levando os cotovelos pra fora e pra trás, aperte as escápulas. Volte alongando.',
      feel: 'Meio das costas e ombro posterior.',
      err: ['Subir os ombros', 'Usar impulso do tronco', 'Encurtar a volta'] } },
    stiff: { name: 'Stiff', grp: 'Posterior', comp: true, tip: {
      setup: 'Em pé, barra na frente das coxas, joelhos levemente dobrados e fixos.',
      exec: 'Leve o quadril pra trás descendo a barra rente às pernas até sentir o posterior alongar. Suba contraindo glúteos.',
      feel: 'Posterior da coxa e glúteos.',
      err: ['Arredondar a lombar', 'Dobrar os joelhos a cada repetição', 'Barra longe do corpo'] } },
    elev_pelvica: { name: 'Elevação pélvica', grp: 'Glúteos', comp: true, tip: {
      setup: 'Costas apoiadas no banco na altura das escápulas, barra no quadril (com proteção), pés na largura do quadril.',
      exec: 'Suba o quadril até alinhar com o tronco, contraia o glúteo 1 s, queixo pra baixo. Desça controlando.',
      feel: 'Glúteos.',
      err: ['Arquear a lombar no topo', 'Pés muito longe (vira posterior)', 'Não contrair no topo'] } }
  };

  const W = (id, sets, min, max, rir, rest, load, extra) => Object.assign({ id, sets, min, max, rir, rest, load }, extra || {});
  const WORKOUTS = {
    push: { name: 'PUSH', groups: 'Peito · Ombro · Tríceps', ex: [
      W('supino_reto', 4, 5, 8, '1–2', 180, 66), W('supino_incl_halter', 3, 8, 10, '1–2', 150, null),
      W('crossover_baixa', 3, 12, 15, '0–1', 90, 30), W('desenv_militar', 3, 6, 10, '1–2', 150, 40),
      W('elev_lateral', 4, 12, 20, '0–1', 90, 24), W('triceps_pulley', 3, 10, 12, '0–1', 90, 45),
      W('frances_polia', 3, 10, 15, '0–1', 90, 30), W('crunch_maquina', 3, 10, 15, '0–1', 75, 52)] },
    pull: { name: 'PULL', groups: 'Costas · Bíceps · Trapézio', ex: [
      W('puxada_aberta', 4, 6, 10, '1–2', 150, 50), W('remada_curvada', 3, 6, 10, '1–2', 150, 30),
      W('serrote', 3, 8, 12, '1', 90, 26), W('crucifixo_inverso', 3, 12, 20, '0–1', 90, 32),
      W('rosca_scott', 3, 8, 12, '0–1', 90, 20), W('rosca_martelo', 3, 10, 12, '0–1', 90, 32),
      W('encolhimento', 3, 10, 15, '1', 90, 60)] },
    legs: { name: 'LEGS', groups: 'Quadríceps · Posterior · Panturrilha', ex: [
      W('pendulo', 4, 6, 10, '1–2', 180, 160), W('extensora', 3, 12, 15, '0–1', 90, 66.2),
      W('flexora', 3, 10, 12, '0–1', 90, 52.6), W('adutora', 3, 12, 15, '1', 90, 79),
      W('pant_pe', 4, 10, 15, '0–1', 90, null), W('capitao', 3, 10, 15, '0–1', 75, 0)] },
    upper: { name: 'UPPER', groups: 'Peito · Costas · Ombro · Braços', ex: [
      W('supino_incl', 4, 5, 8, '1–2', 180, 60), W('crucifixo', 3, 12, 15, '0–1', 90, 52),
      W('puxada_triangulo', 3, 8, 10, '1–2', 120, 50), W('remada_aberta', 3, 10, 12, '1', 120, 70),
      W('elev_lateral_polia', 4, 12, 20, '0–1', 90, 20),
      W('bayesian', 3, 10, 12, '0–1', 90, 28, { bi: 'A' }), W('frances_halter', 3, 10, 12, '0–1', 90, 22, { bi: 'A' })] },
    lower: { name: 'LOWER', groups: 'Posterior · Glúteos · Panturrilha', ex: [
      W('stiff', 4, 6, 10, '1–2', 180, 60), W('leg_press', 3, 10, 12, '1–2', 120, 160),
      W('elev_pelvica', 3, 8, 12, '1', 120, 40), W('flexora', 3, 10, 12, '0–1', 90, 52.6),
      W('abdutora', 3, 15, 20, '0–1', 90, 86), W('pant_legpress', 4, 10, 15, '0–1', 90, null),
      W('abd_declinado', 3, 10, 15, '0–1', 75, null)] }
  };
  // 0=domingo ... 6=sábado
  const SCHEDULE = { 1: 'push', 2: 'pull', 3: 'legs', 5: 'upper', 6: 'lower' };
  // exercícios principais pro atributo FOR (meta de força estimada = 100%)
  const MAIN_LIFTS = { supino_reto: 100, puxada_aberta: 85, pendulo: 220, stiff: 120 };
  const CARDIO_TYPES = ['Esteira', 'Esteira inclinada', 'Bike', 'Escada', 'Elíptico', 'Caminhada', 'Outro'];
  const TAGS = ['😴 Dormi mal', '💪 Treino excelente', '⚠️ Dor', '🍕 Comi mal', '😤 Estressado', '🔥 Motivado'];
  return { EX, WORKOUTS, SCHEDULE, MAIN_LIFTS, CARDIO_TYPES, TAGS };
})();
