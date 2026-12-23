/* PB SYSTEM — interface */
(function () {
  const D = window.PB_DATA, P = window.PB, Y = window.PB_SYS, CL = window.PB_CLOUD, F = window.PB_PHASE, Z = window.PB_SEASON;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  const fmt = n => (n == null ? '' : String(Math.round(n * 10) / 10).replace('.', ','));
  const fmtK = n => (Math.round(n * 10) / 10).toLocaleString('pt-BR'); // com separador de milhar (ex.: 50.000)
  const S = () => P.S;
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const ui = { tab: 'home', logDay: P.today(), calMonth: P.today().slice(0, 7), calView: 'mes', nutOpen: false };
  // ícones vetoriais (traço 1.75, duotone via .d = preenchimento suave na cor do texto)
  const ICONS = {
    spark: '<path class="d" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.7 1.6 1.6.7-1.6.7L19 20.6l-.7-1.6-1.6-.7 1.6-.7z"/>',
    bell: '<path class="d" d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    bolt: '<path class="d" d="M13 2 4 14h7l-1 8 9-12h-7z"/><path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    flame: '<path class="d" d="M12 22c4 0 7-2.7 7-6.6 0-3.8-2.6-6.2-4.3-8.4-.4 2-1.4 3.2-2.7 3.8C12.4 7.5 11 4.6 8.5 2.5 8.6 6 5 8.9 5 13.8 5 18.9 8.3 22 12 22z"/><path d="M12 22c4 0 7-2.7 7-6.6 0-3.8-2.6-6.2-4.3-8.4-.4 2-1.4 3.2-2.7 3.8C12.4 7.5 11 4.6 8.5 2.5 8.6 6 5 8.9 5 13.8 5 18.9 8.3 22 12 22z"/>',
    flask: '<path class="d" d="M6.2 15h11.6l2 4.2A1.3 1.3 0 0 1 18.6 21H5.4a1.3 1.3 0 0 1-1.2-1.8z"/><path d="M9 3h6M10 3v6l-5.8 10.2A1.3 1.3 0 0 0 5.4 21h13.2a1.3 1.3 0 0 0 1.2-1.8L14 9V3M6.2 15h11.6"/>',
    trophy: '<path class="d" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8.5 21h7M9.5 17h5v4h-5z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    drop: '<path class="d" d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/><path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    cam: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>',
    swords: '<path class="d" d="M14.5 4H20v5.5l-8 8-5.5-5.5z"/><path d="M14.5 4H20v5.5L10 19.5 4.5 14zM4 4h5.5l2.5 2.5M20 20l-3.5-3.5M4.5 19.5 8 16M13 13l2.5 2.5"/>',
    run: '<path d="M14 5.5a1.8 1.8 0 1 0 0-.01M9 21l3-6 3 2.5V21M6 12.5l3-3.5 4 1 2.5 3 3 .5M12 15l-2-5"/>',
    dumbbell: '<path class="d" d="M3 9h3v6H3zM18 9h3v6h-3z"/><path d="M3 9h3v6H3zM18 9h3v6h-3zM6 7.5h2.5v9H6zM15.5 7.5H18v9h-2.5zM8.5 12h7"/>',
    gem: '<path class="d" d="M7 4h10l4 5-9 11L3 9z"/><path d="M7 4h10l4 5-9 11L3 9zM3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
    checkc: '<path class="d" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8 12.5l2.8 2.8L16.5 9.5"/>',
    moon: '<path class="d" d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    dragon: '<path class="d" d="M3 19c4-1 6-4 7-8 1.5 2.5 3.5 4 6 4-1-3 0-7 5-10-4 0-7.5 1.5-9.5 4.5C9.5 7.5 6.5 6 3 6c2 4 2 9 0 13z"/><path d="M3 19c4-1 6-4 7-8 1.5 2.5 3.5 4 6 4-1-3 0-7 5-10-4 0-7.5 1.5-9.5 4.5C9.5 7.5 6.5 6 3 6c2 4 2 9 0 13z"/>',
    shield: '<path class="d" d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/>',
    wing: '<path class="d" d="M21 5C14 5 7 8 4 15c3-1.5 5-1.5 7 0-1 1.5-1.5 3-1.5 4.5C15 17 19 12 21 5z"/><path d="M21 5C14 5 7 8 4 15c3-1.5 5-1.5 7 0-1 1.5-1.5 3-1.5 4.5C15 17 19 12 21 5zM4 15l-1 4"/>',
    target: '<path class="d" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 11.5v1"/>',
    arm: '<path class="d" d="M5 19c0-5 1.5-9 4-13l3 1.5-1.5 4c3-1.5 7-1 9 2.5 0 3-2.5 5-6 5z"/><path d="M5 19c0-5 1.5-9 4-13l3 1.5-1.5 4c3-1.5 7-1 9 2.5 0 3-2.5 5-6 5zM5 19h8.5"/>',
    leg: '<path class="d" d="M9 3h5l-.5 8 1 7.5H19V21h-8l-.5-9.5z"/><path d="M9 3h5l-.5 8 1 7.5H19V21h-8l-.5-9.5z"/>',
    core: '<path class="d" d="M6 4h12v16H6z"/><path d="M6 4h12v16H6zM12 4v16M6 9.5h12M6 14.5h12"/>',
    foot: '<path class="d" d="M8 3h5v9l6 4.5V20H8z"/><path d="M8 3h5v9l6 4.5V20H8zM8 16h4"/>',
    mountain: '<path class="d" d="M3 20 9.5 8l3.5 6 2.5-3.5L21 20z"/><path d="M3 20 9.5 8l3.5 6 2.5-3.5L21 20z"/>',
    tag: '<path class="d" d="M3 12V4h8l10 10-8 8z"/><path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01"/>',
    gift: '<path class="d" d="M4 11h16v10H4z"/><path d="M3 7h18v4H3zM4 11v10h16V11M12 7v14M12 7S10.5 3 8 3.5 7.5 7 12 7zM12 7s1.5-4 4-3.5S16.5 7 12 7z"/>',
    scroll: '<path class="d" d="M7 3h11v15a3 3 0 0 1-3 3H6a3 3 0 0 0 3-3V3z"/><path d="M7 3h11v15a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h12v1a3 3 0 0 0 3 3M7 3a2 2 0 0 0-2 2v12M10 8h5M10 12h5"/>',
    cloud: '<path class="d" d="M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.5 4.3 4.3 0 0 1 17.5 19z"/><path d="M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.5 4.3 4.3 0 0 1 17.5 19z"/>',
    watch: '<path class="d" d="M7 7h10v10H7z"/><path d="M7 7h10v10H7zM9 7l.5-4h5l.5 4M9 17l.5 4h5l.5-4M12 10v2.5l1.5 1"/>',
    chart: '<path class="d" d="M6 13h3v7H6zM11 9h3v11h-3zM16 5h3v15h-3z"/><path d="M6 13h3v7H6zM11 9h3v11h-3zM16 5h3v15h-3zM3 20h18"/>',
    alarm: '<path class="d" d="M12 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path d="M12 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 9v4l2.5 1.5M3.5 5.5 6 3M20.5 5.5 18 3"/>',
    disk: '<path class="d" d="M8 4h8v5H8z"/><path d="M4 4h13l3 3v13H4zM8 4v5h8V4M7.5 20v-6h9v6"/>',
    scale: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0zM12 4h.01"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    user: '<path class="d" d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/><path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20a7.5 7.5 0 0 1 15 0"/>',
    timer: '<path class="d" d="M12 6a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15z"/><path d="M12 6a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zM10 2.5h4M12 2.5V6M12 10v3.5l2 1.5M18.5 6.5 20 5"/>',
    steak: '<path class="d" d="M14 4c4 0 6.5 3 6.5 6.5S17 20 10 20c-4 0-6.5-2-6.5-5 0-4 4.5-4.5 5.5-7S11 4 14 4z"/><path d="M14 4c4 0 6.5 3 6.5 6.5S17 20 10 20c-4 0-6.5-2-6.5-5 0-4 4.5-4.5 5.5-7S11 4 14 4zM14.5 9.5a2 2 0 1 0 0 .01"/>',
    ruler: '<path class="d" d="M3 16 16 3l5 5L8 21z"/><path d="M3 16 16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>',
    book: '<path class="d" d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5zM12 6v13.5"/>',
    books: '<path class="d" d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M4 4h4v16H4zM10 4h4v16h-4zM15.5 5.5l3.8-1 3 15.5-3.8 1zM4 8h4M10 8h4"/>',
    pencil: '<path class="d" d="M15 4.5l4.5 4.5L9 19.5H4.5V15z"/><path d="M15 4.5l4.5 4.5L9 19.5H4.5V15zM12.5 7l4.5 4.5"/>',
    pill: '<path class="d" d="M4.5 13.5l9-9a4.2 4.2 0 0 1 6 6l-4.5 4.5L9 9z"/><path d="M4.5 13.5l9-9a4.2 4.2 0 0 1 6 6l-9 9a4.2 4.2 0 0 1-6-6zM9 9l6 6"/>',
    syringe: '<path class="d" d="M14 5l5 5-8.5 8.5-5-5z"/><path d="M14 5l5 5-8.5 8.5-5-5zM17 3l4 4M19 5l-2 2M5.5 13.5 3 21l7.5-2.5M10 9l1.5 1.5M8 11l1.5 1.5"/>',
    xc: '<path class="d" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9 9l6 6M15 9l-6 6"/>',
    lock: '<path class="d" d="M5 11h14v10H5z"/><path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
    box: '<path d="M5 5h14v14H5z"/>',
    folder: '<path class="d" d="M3 6h6l2 2h10v11H3z"/><path d="M3 6h6l2 2h10v11H3z"/>',
    plate: '<path class="d" d="M12.5 6a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z"/><path d="M12.5 6a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM3 4v5a2 2 0 0 0 2 2v9M5 4v5M21.5 4v16M21.5 4c-1.5 1-2 3-2 5s.5 3 2 3"/>',
    bag: '<path class="d" d="M5 9h14v11H5z"/><path d="M5 9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11H5zM9 6V4h6v2M5 13h14M10 13v2h4v-2"/>',
    spiral: '<path d="M12 12.5a1 1 0 1 1 1-1 2.5 2.5 0 0 1-2.5 2.5A3.5 3.5 0 0 1 7 10.5 5 5 0 0 1 12 5.5a6.5 6.5 0 0 1 6.5 6.5 8 8 0 0 1-8 8 9 9 0 0 1-7-3.5"/>',
    frame: '<path class="d" d="M6 6h12v12H6z"/><path d="M3 3h18v18H3zM6 6h12v12H6zM6 15l3.5-3.5 3 3 2-2L18 16"/>',
    crown: '<path class="d" d="M3 7l4.5 4L12 5l4.5 6L21 7l-2 11H5z"/><path d="M3 7l4.5 4L12 5l4.5 6L21 7l-2 11H5zM5 21h14"/>',
    sun: '<path class="d" d="M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z"/><path d="M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    star: '<path class="d" d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9z"/><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9z"/>',
    eye: '<path class="d" d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
    diamond: '<path class="d" d="M12 3l8 9-8 9-8-9z"/><path d="M12 3l8 9-8 9-8-9z"/>',
    sword: '<path class="d" d="M20 4v4l-9 9-4-4 9-9z"/><path d="M20 4v4l-9 9-4-4 9-9zM5.5 11.5l7 7M8 16l-4 4M3 18.5 5.5 21"/>',
    gear: '<path class="d" d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z"/><path d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM10.5 3h3l.5 2.5 2 1 2.3-1.3 2.1 2.1-1.3 2.3.9 2 2.5.5v3l-2.5.5-.9 2 1.3 2.3-2.1 2.1-2.3-1.3-2 .9-.5 2.5h-3l-.5-2.5-2-.9-2.3 1.3-2.1-2.1 1.3-2.3-.9-2L3 13.5v-3l2.5-.5.9-2-1.3-2.3 2.1-2.1 2.3 1.3 2-1z"/>',
    nut: '<path class="d" d="M7.5 4h9l4.5 8-4.5 8h-9L3 12z"/><path d="M7.5 4h9l4.5 8-4.5 8h-9L3 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
    chain: '<path d="M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1-1"/>',
    axe: '<path class="d" d="M14 3c3 0 6 3 6 7l-5 1-3-3z"/><path d="M14 3c3 0 6 3 6 7l-5 1-3-3 2-5zM13.5 9.5 4 19l1 1 9.5-9.5"/>',
    hammer: '<path class="d" d="M9 3h9l2 4h-11z"/><path d="M9 3h9l2 4h-11zM9 3 6 5l3 2M13 7v14"/>',
    wrench: '<path class="d" d="M20.5 7.5a5 5 0 0 1-6.8 4.7L6.5 19.5a2.1 2.1 0 0 1-3-3l7.3-7.2a5 5 0 0 1 6.7-6.3L14 6.5 17.5 10z"/><path d="M20.5 7.5a5 5 0 0 1-6.8 4.7L6.5 19.5a2.1 2.1 0 0 1-3-3l7.3-7.2a5 5 0 0 1 6.7-6.3L14 6.5 17.5 10z"/>',
    rock: '<path class="d" d="M4 18l2-7 5-5 6 2 3 6-2 4z"/><path d="M4 18l2-7 5-5 6 2 3 6-2 4zM11 6l1 5 6-3M12 11l-6 0"/>',
    statue: '<path class="d" d="M8 21V9a4 4 0 0 1 8 0v12z"/><path d="M8 21V9a4 4 0 0 1 8 0v12zM6 21h12M10 11h1M13 11h1M11 15h2"/>',
    volcano: '<path class="d" d="M3 20l6-9h6l6 9z"/><path d="M3 20l6-9h6l6 9zM10 11l1 2 1-1 1 1 1-2M12 8V3M9 5l1.5 2M15 5l-1.5 2"/>',
    burst: '<path class="d" d="M12 3l2 5 5-2-2 5 4 2-4 2 2 5-5-2-2 5-2-5-5 2 2-5-4-2 4-2-2-5 5 2z"/><path d="M12 3l2 5 5-2-2 5 4 2-4 2 2 5-5-2-2 5-2-5-5 2 2-5-4-2 4-2-2-5 5 2z"/>',
    chili: '<path class="d" d="M15 8c3 2 3 7-1 10s-9 3-11 2c5-1 7-4 8-8s2-5 4-4z"/><path d="M15 8c3 2 3 7-1 10s-9 3-11 2c5-1 7-4 8-8s2-5 4-4zM15 8c0-2 1-4 3-5"/>',
    comet: '<path class="d" d="M15 9a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z"/><path d="M15 9a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM11.5 10.5 3 3M11 13.5 5 10M14 10 11 4"/>',
    orb: '<path class="d" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/>',
    hole: '<path class="d" d="M12 9c5 0 9 2 9 4.5S17 18 12 18s-9-2-9-4.5S7 9 12 9z"/><path d="M12 9c5 0 9 2 9 4.5S17 18 12 18s-9-2-9-4.5S7 9 12 9zM7 13.5c1-1 3-1.5 5-1.5s4 .5 5 1.5"/>',
    bat: '<path class="d" d="M12 9l1.5-2 .5 3c2-1.5 5-2 8-1-2 1-3 3-3 6-1.5-1.5-3.5-1.5-5 1l-2-1-2 1c-1.5-2.5-3.5-2.5-5-1 0-3-1-5-3-6 3-1 6-.5 8 1l.5-3z"/><path d="M12 9l1.5-2 .5 3c2-1.5 5-2 8-1-2 1-3 3-3 6-1.5-1.5-3.5-1.5-5 1l-2-1-2 1c-1.5-2.5-3.5-2.5-5-1 0-3-1-5-3-6 3-1 6-.5 8 1l.5-3z"/>',
    crystal: '<path class="d" d="M12 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/><path d="M12 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM7 17l-1.5 4h13L17 17M9 8.5a3.5 3.5 0 0 1 3-2"/>',
    skull: '<path class="d" d="M12 3a8 8 0 0 0-5 14.2V21h10v-3.8A8 8 0 0 0 12 3z"/><path d="M12 3a8 8 0 0 0-5 14.2V21h10v-3.8A8 8 0 0 0 12 3zM9 10.5a1.5 1.5 0 1 0 0 .01M15 10.5a1.5 1.5 0 1 0 0 .01M10 21v-3M14 21v-3"/>',
    candle: '<path class="d" d="M8 10h8v11H8z"/><path d="M8 10h8v11H8zM12 10V8M12 2.5c1.5 1.5 2 2.5 2 3.5a2 2 0 0 1-4 0c0-1 .5-2 2-3.5z"/>',
    planet: '<path class="d" d="M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/><path d="M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM6.5 9.5C3 10.5 1.5 12 2.5 13.5c1.5 2 8 1 13-1.5S22.5 7 21.5 6c-.5-.7-2-.7-4 0"/>',
    paw: '<path class="d" d="M12 12c3 0 5.5 3.5 5.5 6 0 2-1.5 2.5-3 2.5S13 20 12 20s-1 .5-2.5.5-3-.5-3-2.5c0-2.5 2.5-6 5.5-6z"/><path d="M12 12c3 0 5.5 3.5 5.5 6 0 2-1.5 2.5-3 2.5S13 20 12 20s-1 .5-2.5.5-3-.5-3-2.5c0-2.5 2.5-6 5.5-6zM9 4a1.8 2.3 0 1 0 0 4.6A1.8 2.3 0 1 0 9 4zM15 4a1.8 2.3 0 1 0 0 4.6A1.8 2.3 0 1 0 15 4zM4.5 9a1.7 2 0 1 0 0 4 1.7 2 0 1 0 0-4zM19.5 9a1.7 2 0 1 0 0 4 1.7 2 0 1 0 0-4z"/>',
    coin: '<path class="d" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/>',
    castle: '<path class="d" d="M4 9h16v12H4z"/><path d="M4 21V5h3v2h2.5V5h5v2H17V5h3v16zM10 21v-4a2 2 0 0 1 4 0v4M4 11h16"/>',
    medal: '<path class="d" d="M12 11a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/><path d="M12 11a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM8 12 5 3h4l3 7 3-7h4l-3 9"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M4 10.5l3.5-.9-1-3.5M20 13.5l-3.5.9 1 3.5M6.5 17.9l1-3.5-3.5-.9M17.5 6.1l-1 3.5 3.5.9"/>',
    cube: '<path class="d" d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    fang: '<path class="d" d="M4 4l4 3h8l4-3-1 8-7 9-7-9z"/><path d="M4 4l4 3h8l4-3-1 8-7 9-7-9zM9 11h.01M15 11h.01M10.5 15h3l-1.5 2z"/>',
    leaf: '<path class="d" d="M5 19C5 10 10 4 20 4c0 10-6 15-15 15z"/><path d="M5 19C5 10 10 4 20 4c0 10-6 15-15 15zM5 19l8-8M4 20l1-1"/>',
    clover: '<path class="d" d="M12 11.5C10 8 6 8 6 10.5s4 3 6 1zM12 11.5c2-3.5 6-3.5 6-1s-4 3-6 1zM12 11.5c-3.5 2-3.5 6-1 6s1-4 1-6zM12 11.5c3.5-2 3.5-6 1-6s-1 4-1 6z"/><path d="M12 11.5C10 8 6 8 6 10.5s4 3 6 1c2-3.5 6-3.5 6-1s-4 3-6 1zM12 11.5c-1-3.5-3-6-1-6.5s2 2.5 1 6.5zM12 11.5c-1 3.5-1 6 0 6s1-2.5 0-6zM12 17.5c0 1.5.5 2.5 2 3.5"/>',
    claw: '<path d="M5 20c0-6 2-11 6-15M10 20c0-5 2-9 6-12M15 20c0-4 2-7 5-9"/>',
    serpent: '<path d="M4 19c3 0 3-4 6-4s3 4 6 4 3-4 3-7-2-5-4.5-5S10 9 10 11M14 7h.01M18 5l2-1"/>',
    spider: '<path class="d" d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/><path d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 9V3M9 11 4 7l-1-3M9 13l-5 1-2 3M15 11l5-4 1-3M15 13l5 1 2 3M10 15l-3 4M14 15l3 4"/>',
    alert: '<path class="d" d="M12 3.5l9.5 16.5h-19z"/><path d="M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.5h.01"/>',
    pizza: '<path class="d" d="M3 5c6-2.5 12-2.5 18 0L12 21z"/><path d="M3 5c6-2.5 12-2.5 18 0L12 21zM4.5 8.5c5-1.8 10-1.8 15 0M10 11h.01M14 13h.01M12 16h.01"/>',
    chat: '<path class="d" d="M4 5h16v11H9l-5 4z"/><path d="M4 5h16v11H9l-5 4z"/>'
  };
  // emoji (dados de medalhas/fases) → ícone vetorial
  const EMO = {'⚔': 'swords', '🔥': 'flame', '🏆': 'trophy', '🏃': 'run', '🏋': 'dumbbell', '💎': 'gem', '✅': 'checkc', '💧': 'drop', '😴': 'moon', '🐲': 'dragon', '🐉': 'dragon', '🦾': 'arm', '💪': 'arm', '🛡': 'shield', '🪽': 'wing', '🎯': 'target', '🦵': 'leg', '🍑': 'leg', '🧱': 'core', '🦶': 'foot', '⛰': 'mountain', '⚖': 'scale', '📈': 'trend', '🎁': 'gift', '⏱': 'timer', '🥩': 'steak', '📏': 'ruler', '📖': 'book', '📚': 'books', '⚡': 'bolt', '📝': 'pencil', '🧪': 'flask', '🎒': 'bag', '📊': 'chart', '🔒': 'lock', '⬜': 'box', '🌀': 'spiral', '🏷': 'tag', '💾': 'disk', '📂': 'folder', '✨': 'spark', '💊': 'pill', '💉': 'syringe', '❌': 'xc', '☁': 'cloud', '⌚': 'watch', '🍽': 'plate', '📷': 'cam', '💬': 'chat', '🌙': 'moon', '⏰': 'alarm', '📜': 'scroll', '🖼': 'frame', '👑': 'crown', '🌅': 'sun', '🔹': 'diamond', '🗡': 'sword', '👁': 'eye', '💠': 'gem', '⚙': 'gear', '🔩': 'nut', '⛓': 'chain', '🪓': 'axe', '🔨': 'hammer', '🛠': 'wrench', '🪨': 'rock', '🗿': 'statue', '🩸': 'drop', '🌋': 'volcano', '💢': 'burst', '🌶': 'chili', '☄': 'comet', '🌑': 'orb', '🕳': 'hole', '🦇': 'bat', '🔮': 'crystal', '🌌': 'spiral', '💀': 'skull', '🕯': 'candle', '🪐': 'planet', '🦁': 'paw', '⭐': 'star', '🪙': 'coin', '🏰': 'castle', '🎖': 'medal', '☀': 'sun', '❄': 'snow', '🧊': 'cube', '🌨': 'cloud', '🐺': 'fang', '🏔': 'mountain', '🌬': 'wind', '🦅': 'wing', '☠': 'skull', '🌿': 'leaf', '🍀': 'clover', '🐊': 'claw', '🐍': 'serpent', '🕷': 'spider', '🦎': 'claw', '🦣': 'mountain', '⚠': 'alert', '🍕': 'pizza', '😤': 'burst' };
  const icE = (e, cls) => { const k = String(e || '').replace(/\uFE0F/g, ''); return EMO[k] ? ic(EMO[k], cls) : esc(e); };
  // rótulo com emoji no início (ex.: tags do diário, guardadas pelo texto): ícone + resto do texto
  const emoLabel = t => { const m = String(t).match(/^(\S+)\s+(.*)$/); const k = m && m[1].replace(/\uFE0F/g, ''); return m && EMO[k] ? ic(EMO[k]) + ' ' + esc(m[2]) : esc(t); };
  const ic = (n, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  let lastC = null;

  // ---------- util UI ----------
  function toast(txt, kind, tag) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = '<b>' + (tag || '[SISTEMA]') + '</b>' + txt;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
  function sheet(html) {
    close();
    const o = document.createElement('div');
    o.className = 'ov'; o.id = 'ov';
    o.innerHTML = '<div class="sheet"><div class="grab"></div>' + html + '</div>';
    o.addEventListener('click', e => { if (e.target === o) close(); });
    document.body.appendChild(o);
  }
  function close() { const o = $('#ov'); if (o) o.remove(); }
  let actx = null;
  function audio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }
  function beep() {
    if (!actx) return;
    [0, .25, .5].forEach((t, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(.001, actx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.4, actx.currentTime + t + .02);
      g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + t + .2);
      o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .22);
    });
  }
  document.addEventListener('pointerdown', audio, { once: false, passive: true });

  // ---------- XP / level-up ----------
  function commit(silent) {
    P.save();
    let c = P.compute();
    const nt = Z.update(c);
    if (nt.length) { if (nt.some(r => r.type === 'xp')) c = P.compute(); passToast(nt); }
    if (lastC && !silent) {
      const diff = c.total - lastC.total;
      if (diff > 0) toast('+' + diff + ' XP', '', '[XP]');
      else if (diff < 0) toast(diff + ' XP', 'red', '[XP]');
    }
    if (lastC && lastC.medals && c.medals) c.medals.forEach((m, i) => { const o = lastC.medals[i]; if (o && m.tier > o.tier) setTimeout(() => toast('Medalha ' + Y.TIERS[m.tier] + ' · ' + m.name + ' (+' + (m.xp || Y.TXP)[m.tier] + ' XP)', 'gold', '[MEDALHA]'), 500); });
    if (c.rankIdx > (S().seen.rankBest || 0)) { const up = Math.floor(c.rankIdx / 3) > Math.floor((S().seen.rankBest || 0) / 3); S().seen.rankBest = c.rankIdx; P.save(); if (lastC) setTimeout(() => toast('Promovido: ' + c.rank.label + (up ? ' — nova aura liberada!' : ''), 'gold', '[RANK]'), 700); }
    if (c.level > (S().seen.levelMax || 1)) { S().seen.levelMax = c.level; P.save(); }
    if (c.level > S().seen.level) { S().seen.level = c.level; P.save(); levelUp(c); }
    else if (c.level < S().seen.level) { S().seen.level = c.level; P.save(); toast('Você caiu para o nível ' + c.level + '. Recupere-se, Caçador.', 'red', '[ALERTA]'); }
    lastC = c;
    return c;
  }
  function passToast(nt) {
    const top = nt[nt.length - 1];
    setTimeout(() => toast('Marco ' + top.t + ' do passe alcançado' + (nt.length > 1 ? ' (+' + (nt.length - 1) + ' antes)' : '') + ': ' + icE(top.icon) + ' ' + esc(top.name), 'gold', '[PASSE]'), 450);
  }
  function levelUp(c) {
    const o = document.createElement('div');
    o.className = 'lvup';
    o.innerHTML = '<div class="hud ac" style="font-size:13px">[SISTEMA] VOCÊ SUBIU DE NÍVEL</div><div class="art"></div><h1>NÍVEL ' + c.level + '</h1>' +
      '<div class="hud" style="margin-top:6px">' + c.rank.label + '</div><p class="mut" style="margin:14px 30px 22px;font-size:13px">O PB sente seu poder crescendo.<br>' + ic('gift') + ' Um baú foi liberado na aba PB.</p>' +
      '<button class="btn" style="padding:12px 36px">Continuar</button>';
    o.querySelector('button').onclick = () => o.remove();
    document.body.appendChild(o);
    audio(); beep();
  }

  // ---------- render ----------
  function render() {
    const app = $('#app');
    if (S().active) { app.innerHTML = vWorkout(); $('#nav').style.display = 'none'; timerRender(); return; }
    $('#nav').style.display = '';
    app.innerHTML = ({ home: vHome, cal: vCal, train: vTrain, log: vLog, pb: vPB })[ui.tab]();
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.t === ui.tab));
    timerRender();
  }
  function go(t) { ui.tab = t; window.scrollTo(0, 0); render(); }

  // ---------- Início ----------
  function greet() { const h = new Date().getHours(); return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
  function dueReminders(k) {
    return S().reminders.filter(r => { const d = Math.round((P.parse(k) - P.parse(r.start)) / 864e5); return d >= 0 && d % r.every === 0; });
  }
  function phaseBanner() {
    const ph = F.ensure(), r = F.recommendation(), ws = P.addDays(P.weekStart(P.today()), -7), a = ph.adj[ws];
    if (r) return '<div class="sys gold" onclick="A.phase()"><b>[FASE · RECOMENDAÇÃO]</b>O PB recomenda trocar para ' + esc(F.PHASES[r.to].name) + '. Toque para ver ›</div>';
    if (a && a.applied && !a.seen) return '<div class="sys" onclick="A.phase()"><b>[FASE · AJUSTE SEMANAL]</b>Meta de calorias ' + (a.delta > 0 ? '+' : '') + a.delta + ' kcal → ' + fmtK(a.kcal) + ' kcal. ' + esc(a.reason) + ' ›</div>';
    return '';
  }
  function sysMsg(k) { // só a penalidade fica como faixa; o resto do [SISTEMA] vai em sysChips()
    const pen = P.penaltyFor(k);
    if (pen && !pen.done) return '<div class="sys red"><b>[ZONA DE PENALIDADE]</b>Você faltou ontem. Missão de penalidade: ' + esc(pen.task) + '. Não cumprir = −200 XP.</div>';
    return '';
  }
  // [SISTEMA] compacto: vira chip dentro do card do treino (penalidade continua como faixa vermelha, via sysMsg)
  function sysChips(k) {
    const w = P.workoutFor(k), m = P.mission(k);
    let label, t;
    if (m.full) { label = '✓ Missão concluída'; t = 'Missão diária concluída. O PB está orgulhoso.'; }
    else if (w && !P.trainedOn(k)) { const xp = 100 + D.WORKOUTS[w].ex.reduce((a, e) => a + e.sets * 10, 0); label = '+' + xp + ' XP'; t = 'Uma dungeon foi aberta: ' + D.WORKOUTS[w].name + '. Recompensa: até +' + xp + ' XP.'; }
    else if (!w) { label = 'Recuperação'; t = 'Dia de descanso. Recuperação também é treino — hidrate-se e durma bem.'; }
    else { label = '+50 XP missão'; t = 'Continue. Complete a missão diária para ganhar +50 XP.'; }
    const chip = (txt, info) => '<button class="hchip" data-t="' + esc('[SISTEMA] ' + info) + '" onclick="A.toastInfo(this.dataset.t)">' + esc(txt) + '</button>';
    return chip(label, t) + (P.isDeload(k) ? chip('Deload', 'Semana de deload ativa: cargas mais leves, sem perda de XP por queda de desempenho.') : '');
  }
  // avatar do caçador (foto do usuário; o PB aparece só no balão)
  function meAv() {
    const a = S().profile.avatar, n = (S().profile.name || '?').trim();
    const ini = esc(n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
    const fc = Z.frameColor(), fst = fc ? 'border-color:' + fc + ';' : ''; // moldura da temporada: só a cor da borda fina, sem glow
    return '<label class="av me' + (a ? '' : ' empty') + '" style="' + fst + (a ? 'background-image:url(' + a + ')' : '') + '">' + (a ? '' : ini + '<i>' + ic('cam') + '</i>') +
      '<input type="file" accept="image/*" hidden onchange="A.setAvatar(this)"></label>';
  }
  function setAvatar(inp) {
    const f = inp.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const z = 256, m = Math.min(img.width, img.height), cv = document.createElement('canvas');
      cv.width = cv.height = z;
      cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, z, z);
      S().profile.avatar = cv.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(url);
      commit(true); render(); document.querySelectorAll('.av.me').forEach(el => { el.outerHTML = meAv(); }); toast('Avatar atualizado.');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('Não consegui abrir essa imagem.', 'red'); };
    img.src = url;
  }
  function delAvatar() { if (!S().profile.avatar) return; delete S().profile.avatar; close(); commit(true); render(); toast('Avatar removido.'); }
  function vHome() {
    const k = P.today(), c = lastC || P.compute(), w = P.workoutFor(k), m = P.mission(k);
    const rem = dueReminders(k);
    const pct = Math.round(c.into / c.need * 100);
    const done = w && P.sessionsOn(k).some(P.sessComplete);
    return '<div class="scr">' +
      '<div class="top">' + meAv() + '<div class="hi">' + greet() + ',<b>' + esc(S().profile.name) + (Z.emblem() ? ' ' + icE(Z.emblem()) : '') + '</b><span class="ttl">' + esc(titleName(c)) + '</span></div>' +
      '<button class="ibtn" onclick="A.bell()" aria-label="Lembretes">' + ic('bell') + (rem.length ? '<i class="dot"></i>' : '') + '</button></div>' +
      sysMsg(k) + phaseBanner() +
      (rem.length ? '<div class="sys"><b>[LEMBRETE]</b>' + rem.map(r => esc(r.name)).join(' · ') + '</div>' : '') +
      '<div class="hero' + (w ? '' : ' rest') + '"><div class="art"></div><div class="tx">' +
      '<div class="hchips"><span class="pill">' + (w ? 'Dungeon do dia' : 'Descanso') + '</span>' + sysChips(k) + '</div>' +
      '<h2>' + (w ? D.WORKOUTS[w].name : 'REST') + '</h2><p>' + (w ? D.WORKOUTS[w].groups + '<br>' + D.WORKOUTS[w].ex.length + ' exercícios · ~' + estMin(w) + ' min' : 'Recupere-se para a próxima dungeon.') + '</p>' +
      '<div style="margin-top:12px">' + (w ? (done ? '<span class="btn ghost">✓ Concluída</span>' : '<button class="btn" onclick="A.start(\'' + w + '\')">Iniciar treino ▸</button>') : '<button class="btn ghost" onclick="A.go(\'train\')">Treino extra</button>') + '</div></div></div>' +
      '<div class="pbsay" onclick="A.chat()"><div class="av sm"></div><span class="grow quote">' + esc(Y.pbLine(c)) + '</span><span class="aichip">' + ic('spark') + 'IA</span></div>' +
      seasonWeek(c, k) +
      (c.examAvail ? '<div class="sys gold" onclick="A.exam(\'' + c.examAvail + '\')"><b>[EXAME DE RANK]</b>Você atingiu o nível para o Rank ' + c.examAvail + '. Toque para ver o Exame ›</div>' : '') +
      examBanner(c) +
      (Y.pendingChests().length ? '<div class="sys gold" onclick="A.chests()"><b>[RECOMPENSA]</b>' + ic('gift') + ' ' + Y.pendingChests().length + ' baú(s) de nível para abrir ›</div>' : '') +
      '<div class="sec">Missão diária <small>' + m.done + '/' + m.total + ' · +50 XP</small></div><div class="card" style="margin-top:0">' + missionList(m) +
      '<div class="bar" style="margin-top:8px"><i style="width:' + Math.round(m.pct * 100) + '%"></i></div></div>' +
      sideCard(c) +
      '<div class="sec">Status <small onclick="A.go(\'pb\')">ver tudo ›</small></div><div class="card stat" style="margin-top:0">' +
      '<div class="ring" style="background:conic-gradient(var(--ac) ' + pct + '%,var(--line) 0)"><div>NÍVEL<b>' + c.level + '</b>' + c.rank.letter + (c.rank.div ? ' · ' + c.rank.div : '') + '</div></div>' +
      '<div class="st2">' +
      '<div class="sti">' + ic('bolt') + '<div><small>XP</small><b>' + c.into + '/' + c.need + '</b></div></div>' +
      '<div class="sti">' + ic('flame') + '<div><small>Sequência</small><b>' + P.streak() + '</b></div></div>' +
      '<div class="sti">' + ic('flask') + '<div><small>Poções</small><b>' + P.potionsLeft() + '</b></div></div>' +
      '<div class="sti">' + ic('trophy') + '<div><small>Recordes</small><b>' + c.prs.length + '</b></div></div></div></div>' +
      '</div>';
  }
  // missão diária: concluídos a 50%, água + proteína agrupadas numa linha expansível
  function missionList(m) {
    const row = (i, sub) => '<div class="q' + (i.ok ? ' ok' : '') + (sub ? ' sub' : '') + '" onclick="A.quest(\'' + i.id + '\')"><div class="ck">' + (i.ok ? ic('check') : '') + '</div><span class="lbl">' + esc(i.label) + '</span><em>' + (i.info === 'toque p/ marcar' ? '' : esc(i.info)) + '</em></div>';
    const nut = m.items.filter(i => i.id === 'agua' || i.id === 'proteina');
    let out = '', grouped = false;
    m.items.forEach(i => {
      if (nut.length < 2 || nut.indexOf(i) < 0) { out += row(i); return; }
      if (grouped) return; grouped = true;
      const n = nut.filter(x => x.ok).length, all = n === nut.length;
      out += '<div class="q grp' + (all ? ' ok' : '') + (ui.nutOpen ? ' open' : '') + '" onclick="A.nutToggle()"><div class="ck">' + (all ? ic('check') : ic('drop')) + '</div><span class="lbl">Água e proteína</span><em>' + n + '/' + nut.length + ic('chev', 'chev') + '</em></div>' +
        (ui.nutOpen ? nut.map(x => row(x, true)).join('') : '');
    });
    return out;
  }
  // Temporada + Semana num bloco só
  function seasonWeek(c, k) {
    const ws = P.weekStart(k);
    let week = '';
    for (let i = 0; i < 7; i++) {
      const d = P.addDays(ws, i), wk = P.workoutFor(d), st = P.dayStatus(d);
      const cls = (P.trainedOn(d) ? 'done' : st === 'missed' ? 'miss' : st === 'potion' ? 'pot' : '') + (d === k ? ' now' : '');
      week += '<div class="wd ' + cls + '">' + WD[P.parse(d).getDay()] + '<b>' + (wk ? D.WORKOUTS[wk].name : '—') + '</b><i></i></div>';
    }
    const n = Z.current(), streak = '<span class="streak">' + ic('flame') + P.streak() + '</span>';
    let head, extra = '';
    if (!n) {
      const th = Z.theme(1);
      head = '<div class="sw-h" onclick="A.season()" style="--sc:' + th.c + '"><div class="grow"><div class="hud sw-k">EM BREVE · ' + esc(Z.seasonName(1)) + '</div><div class="mut" style="font-size:12px">Começa ' + fdate(Z.startOf(1)) + '. Ver o passe ›</div></div>' + streak + '</div>';
    } else {
      const th = Z.theme(n), p = Z.pass(n, c), wk = Z.weekOf(n, k), b = Z.bossOf(n);
      head = '<div class="sw-h" onclick="A.season()" style="--sc:' + th.c + '"><div class="grow"><div class="hud sw-k">TEMPORADA ' + n + ' · SEMANA ' + Math.min(wk, 8) + '/8</div><b class="sw-n">' + esc(th.name) + '</b></div>' +
        '<div class="sw-t"><b>' + p.tier + '</b><small>/30</small></div>' + streak + '</div>' +
        '<div class="bar sw-bar" style="--sc:' + th.c + '"><i style="width:' + Math.round(p.into / p.need * 100) + '%"></i></div>';
      extra = b.open ? '<div class="bossline" onclick="A.season()">' + icE(b.icon) + ' <b>BOSS: ' + esc(b.name) + '</b> · ' + esc(b.exName) + (b.target ? ' · alvo ' + fmt(b.target) + ' kg (1RM est.)' : '') + ' ›</div>'
        : b.win && k <= b.to ? '<div class="bossline">' + icE(b.icon) + ' <b>BOSS DERROTADO</b> · +' + Z.BOSS_XP + ' XP</div>' : '';
    }
    return '<div class="card sw">' + head + '<div class="week">' + week + '</div>' + extra + '</div>';
  }
  function estMin(w) { return Math.round(D.WORKOUTS[w].ex.reduce((a, e) => a + e.sets * (e.rest + 45), 0) / 60 / 5) * 5; }

  // ---------- Treino (escolha) ----------
  function vTrain() {
    const k = P.today(), w = P.workoutFor(k);
    const keys = Object.keys(D.WORKOUTS);
    const recent = [...S().sessions].reverse().slice(0, 5);
    return '<div class="scr"><div class="h1">Treino</div><p class="mut" style="font-size:13px">Escolha a dungeon. Hoje: <b class="ac">' + (w ? D.WORKOUTS[w].name : 'descanso') + '</b></p>' +
      keys.map(x => { const W = D.WORKOUTS[x]; return '<div class="card row" onclick="A.preview(\'' + x + '\')"><div class="grow"><div style="font-weight:700;font-size:17px">' + W.name + (x === w ? ' <span class="pill" style="margin-left:6px">hoje</span>' : '') + '</div><div class="mut" style="font-size:12px">' + W.groups + ' · ' + W.ex.length + ' exerc. · ~' + estMin(x) + ' min</div></div><button class="btn" onclick="event.stopPropagation();A.start(\'' + x + '\')">▸</button></div>'; }).join('') +
      '<div class="sec">Últimos treinos</div>' +
      (recent.length ? '<div class="card" style="margin-top:0">' + recent.map(s => '<div class="list-i" onclick="A.dayDetail(\'' + s.date + '\')"><span class="grow"><b>' + esc(s.name) + '</b> <span class="mut" style="font-size:12px">' + fdate(s.date) + ' · ' + Math.round((s.end - s.start) / 60000) + ' min</span></span><span class="' + ((s.xp || 0) >= 0 ? 'ac' : 'bad') + ' hud">' + ((s.xp || 0) >= 0 ? '+' : '') + (s.xp || 0) + ' XP</span></div>').join('') + '</div>' : '<div class="empty">Nenhum treino ainda. A primeira dungeon te espera.</div>') +
      '</div>';
  }
  function fdate(k) { const d = P.parse(k); return WD[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function preview(wKey) {
    const ps = P.planned(wKey);
    sheet('<h3>' + D.WORKOUTS[wKey].name + '</h3><p class="mut" style="font-size:13px">' + D.WORKOUTS[wKey].groups + '</p>' +
      ps.map(p => { const sg = P.suggestion(p); return '<div class="list-i"><span class="grow">' + esc(p.name) + (p.bi ? ' <span class="tag bi">bi-set</span>' : '') + '<br><span class="mut" style="font-size:12px">' + p.sets + '×' + p.min + '–' + p.max + ' · RIR ' + p.rir + ' · ' + p.rest + 's</span></span><span class="hud">' + (p.unit === 'pc' || sg.w === 0 ? 'PC' : sg.w ? fmt(sg.w) + ' kg' : '—') + '</span></div>'; }).join('') +
      '<button class="btn w" style="margin-top:14px" onclick="A.start(\'' + wKey + '\')">Iniciar ▸</button>');
  }

  // ---------- Treino ativo ----------
  let wakeLock = null;
  async function wake() { try { if ('wakeLock' in navigator && S().active) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wake(); timerRender(); } });

  function start(wKey) {
    close();
    if (S().active) { render(); return; }
    const k = P.today();
    let firstComp = true;
    const ex = P.planned(wKey).map(p => {
      const sg = P.suggestion(p);
      const w = p.unit === 'pc' ? 0 : sg.w;
      const lastR = sg.last ? sg.last.sets.map(s => s.r) : [];
      const log = [];
      if (p.comp && firstComp && w) { P.warmups(p, w).forEach(x => log.push({ w: x.w, r: x.r, done: false, warm: true })); firstComp = false; }
      for (let i = 0; i < p.sets; i++) log.push({ w: w == null ? '' : w, r: sg.up ? p.min : '', ph: lastR[i] || p.max, done: false });
      return { id: p.id, name: p.name, grp: p.grp, sets: p.sets, min: p.min, max: p.max, rir: p.rir, rest: p.rest, unit: p.unit, each: p.each, bi: p.bi || null, up: sg.up, last: sg.last ? sg.last.sets.map(s => fmt(s.w) + '×' + s.r).join(' · ') : null, log };
    });
    S().active = { id: 'S' + Date.now(), wKey, name: D.WORKOUTS[wKey].name, date: k, start: Date.now(), deload: P.isDeload(k), ex, timer: null };
    P.save(); wake(); window.scrollTo(0, 0); render();
    toast('Dungeon ' + D.WORKOUTS[wKey].name + ' iniciada. Boa caçada.');
  }
  function vWorkout() {
    const a = S().active;
    const tot = a.ex.reduce((x, e) => x + e.sets, 0), dn = a.ex.reduce((x, e) => x + e.log.filter(l => l.done && !l.warm).length, 0);
    return '<div class="scr" style="padding-top:0"><div class="wk-head"><div class="row"><button class="ibtn" style="margin:0" onclick="A.quit()">✕</button><div class="grow"><div class="h1" style="font-size:26px">' + esc(a.name) + (a.deload ? ' <span class="tag">DELOAD</span>' : '') + '</div>' +
      '<div class="mut hud" style="font-size:12px"><span id="elapsed">' + elapsed() + '</span> · ' + dn + '/' + tot + ' séries</div></div><button class="btn" onclick="A.finish()">Finalizar</button></div>' +
      '<div class="bar" style="margin-top:10px;height:6px"><i style="width:' + Math.round(dn / tot * 100) + '%"></i></div></div>' +
      a.ex.map((e, i) => exCard(e, i)).join('') +
      '<button class="btn ghost w" style="margin-top:16px" onclick="A.finish()">Finalizar treino</button><div style="height:90px"></div></div>';
  }
  function elapsed() { const s = Math.floor((Date.now() - S().active.start) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function exCard(e, i) {
    const all = e.log.filter(l => !l.warm).every(l => l.done);
    const pc = e.unit === 'pc';
    let n = 0;
    return '<div class="ex' + (all ? ' doneex' : '') + '" id="ex' + i + '"><div class="row" style="align-items:flex-start"><div class="grow"><h3>' + (i + 1) + '. ' + esc(e.name) + '</h3>' +
      '<div class="meta">' + e.sets + '×' + e.min + '–' + e.max + (e.each ? ' (cada lado)' : '') + ' · RIR ' + e.rir + ' · descanso ' + e.rest + 's</div>' +
      (e.up ? '<span class="tag up">▲ subir carga</span>' : '') + (e.bi ? '<span class="tag bi">BI-SET ' + e.bi + '</span>' : '') + (e.last ? '<span class="tag">última: ' + e.last + '</span>' : '') +
      '</div><button class="info" onclick="A.tip(\'' + e.id + '\')">i</button></div>' +
      '<div class="hdr"><span>#</span><span>' + (pc ? 'extra kg' : 'kg') + '</span><span>reps</span><span></span></div>' +
      e.log.map((l, j) => { if (!l.warm) n++; return '<div class="set' + (l.warm ? ' warm' : '') + (l.done ? ' done' : '') + '"><span class="n">' + (l.warm ? 'AQ' : n) + '</span>' +
        '<div class="u"><input inputmode="decimal" value="' + esc(fmt(num(l.w))) + '" placeholder="' + (pc ? '0' : '—') + '" onchange="A.setv(' + i + ',' + j + ',\'w\',this.value)"></div>' +
        '<div class="u"><input inputmode="numeric" value="' + esc(l.r) + '" placeholder="' + esc(l.ph || '') + '" onchange="A.setv(' + i + ',' + j + ',\'r\',this.value)"></div>' +
        '<button class="go" onclick="A.check(' + i + ',' + j + ')">✓</button></div>'; }).join('') +
      '<div class="row" style="margin-top:8px;gap:6px"><button class="chip" onclick="A.addSet(' + i + ')">+ série</button>' + (e.log.length > 1 ? '<button class="chip" onclick="A.delSet(' + i + ')">− série</button>' : '') + '<span class="grow"></span><button class="chip" onclick="A.timer(' + e.rest + ')">' + ic('timer') + ' ' + e.rest + 's</button></div></div>';
  }
  function setv(i, j, f, v) {
    const log = S().active.ex[i].log, l = log[j];
    l[f] = f === 'r' ? (parseInt(v) || '') : (num(v) == null ? '' : num(v));
    // Séries válidas usam sempre a mesma carga: o peso vai para as outras válidas ainda não feitas.
    if (f === 'w' && !l.warm) {
      const rows = document.querySelectorAll('#ex' + i + ' .set');
      log.forEach((x, k) => { if (k !== j && !x.warm && !x.done) { x.w = l.w; const inp = rows[k] && rows[k].querySelector('input'); if (inp) inp.value = fmt(num(x.w)); } });
    }
    P.save();
  }
  function check(i, j) {
    audio();
    const a = S().active, e = a.ex[i], l = e.log[j];
    if (!l.done) {
      if (l.r === '' || l.r == null) l.r = +l.ph || e.max;
      if (l.w === '' || l.w == null) l.w = 0;
      l.done = true;
      const partner = e.bi && a.ex[i + 1] && a.ex[i + 1].bi === e.bi;
      if (!l.warm && partner) toast('Bi-set: vá direto para ' + a.ex[i + 1].name);
      else startTimer(l.warm ? 60 : e.rest);
      if (!l.warm && l.r < e.min) toast('Abaixo da faixa (' + e.min + '–' + e.max + '). Considere reduzir a carga.', 'red');
    } else l.done = false;
    P.save(); render();
  }
  function addSet(i) { const e = S().active.ex[i], last = e.log[e.log.length - 1]; e.log.push({ w: last ? last.w : '', r: '', ph: e.max, done: false }); e.sets++; P.save(); render(); }
  function delSet(i) { const e = S().active.ex[i]; const idx = e.log.map(l => !l.warm).lastIndexOf(true); if (idx >= 0 && e.sets > 1) { e.log.splice(idx, 1); e.sets--; } P.save(); render(); }
  function quit() {
    sheet('<h3>Sair da dungeon?</h3><p class="mut" style="margin:8px 0 14px;font-size:14px">Você pode salvar o que fez até agora (séries não feitas contam −15 XP cada) ou descartar.</p>' +
      '<button class="btn w" onclick="A.finish()">Salvar e finalizar</button><button class="btn red w" style="margin-top:8px" onclick="A.discard()">Descartar treino</button><button class="btn ghost w" style="margin-top:8px" onclick="A.close()">Continuar treinando</button>');
  }
  function discard() { S().active = null; P.save(); close(); stopTimer(); render(); }
  function finish() {
    const a = S().active;
    const tot = a.ex.reduce((x, e) => x + e.sets, 0), dn = a.ex.reduce((x, e) => x + e.log.filter(l => l.done && !l.warm).length, 0);
    const vol = a.ex.reduce((x, e) => x + e.log.filter(l => l.done && !l.warm).reduce((y, l) => y + (+l.w || 0) * (+l.r || 0), 0), 0);
    sheet('<h3>Finalizar ' + esc(a.name) + '</h3><div class="row" style="margin-top:12px"><div class="card grow center" style="margin:0"><div class="big">' + dn + '/' + tot + '</div><div class="mut" style="font-size:11px">séries</div></div><div class="card grow center" style="margin:0"><div class="big">' + fmtK(Math.round(vol)) + '</div><div class="mut" style="font-size:11px">volume kg</div></div><div class="card grow center" style="margin:0"><div class="big">' + elapsed().split(':')[0] + '</div><div class="mut" style="font-size:11px">min</div></div></div>' +
      (dn < tot ? '<div class="sys red"><b>[AVISO]</b>' + (tot - dn) + ' séries não feitas: −' + (tot - dn) * 15 + ' XP e sem bônus de dungeon concluída.</div>' : '<div class="sys"><b>[SISTEMA]</b>Dungeon completa! +100 XP de bônus.</div>') +
      '<label class="lb">Cardio feito agora (min)</label><div class="row"><input class="in" id="fcm" inputmode="numeric" placeholder="' + S().settings.cardio + '"><select class="in" id="fct" style="width:48%">' + D.CARDIO_TYPES.map(t => '<option>' + t + '</option>').join('') + '</select></div>' +
      '<label class="lb">Como foi? (diário)</label><input class="in" id="fnote" placeholder="Opcional">' +
      '<button class="btn w" style="margin-top:14px" onclick="A.save()">Salvar treino</button><button class="btn ghost w" style="margin-top:8px" onclick="A.close()">Voltar</button>');
  }
  function saveWorkout() {
    const a = S().active; if (!a) return;
    const cm = parseInt($('#fcm').value), ct = $('#fct').value, note = $('#fnote').value.trim();
    a.end = Date.now(); delete a.timer;
    a.ex.forEach(e => e.log.forEach(l => { l.w = +l.w || 0; l.r = +l.r || 0; delete l.ph; }));
    S().sessions.push(a); S().active = null;
    if (cm > 0) { const d = P.day(a.date); (d.cardio = d.cardio || []).push({ type: ct, min: cm }); }
    if (note) { const d = P.day(a.date); d.note = (d.note ? d.note + '\n' : '') + a.name + ': ' + note; }
    close(); stopTimer();
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    const before = lastC ? lastC.prs.length : 0;
    const c = commit();
    const s = S().sessions[S().sessions.length - 1];
    const newPr = c.prs.filter(p => p.sid === s.id);
    ui.tab = 'home'; render();
    toast('Dungeon finalizada: ' + (s.xp >= 0 ? '+' : '') + s.xp + ' XP', s.xp >= 0 ? '' : 'red');
    if (newPr.length) setTimeout(() => toast(newPr.length + ' novo(s) recorde(s)! ' + newPr.map(p => p.name).join(', '), 'gold', '[RECORDE]'), 400);
    void before;
  }
  function tip(id) {
    const ex = D.EX[id], t = ex.tip;
    const h = P.history(id).slice(0, 5);
    sheet('<h3>' + esc(ex.name) + '</h3><span class="tag">' + esc(ex.grp) + '</span>' +
      '<div class="tipb"><b>POSIÇÃO</b>' + esc(t.setup) + '</div><div class="tipb"><b>EXECUÇÃO</b>' + esc(t.exec) + '</div><div class="tipb"><b>ONDE SENTIR</b>' + esc(t.feel) + '</div>' +
      '<div class="tipb"><b>ERROS COMUNS</b><ul>' + t.err.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '<div class="tipb"><b>HISTÓRICO</b>' + (h.length ? h.map(x => '<div class="xpl"><span>' + fdate(x.date) + '</span><span class="hud">' + x.sets.map(s => fmt(s.w) + '×' + s.r).join(' · ') + '</span></div>').join('') : '<span class="mut">Sem registros ainda.</span>') + '</div>' +
      '<button class="btn ghost w" style="margin-top:14px" onclick="A.close()">Fechar</button>');
  }

  // ---------- timer de descanso (baseado em timestamp: sobrevive ao app em 2º plano) ----------
  let tInt = null, tFired = false;
  function startTimer(sec) {
    const a = S().active; if (!a) return;
    a.timer = { end: Date.now() + sec * 1000, total: sec }; tFired = false; P.save(); timerRender();
  }
  function stopTimer() { if (S().active) { S().active.timer = null; P.save(); } const el = $('#timer'); if (el) el.remove(); clearInterval(tInt); tInt = null; }
  function adjTimer(d) { const t = S().active && S().active.timer; if (!t) return; t.end += d * 1000; if (t.end - Date.now() > 0) tFired = false; P.save(); timerRender(); }
  function timerRender() {
    const t = S().active && S().active.timer;
    let el = $('#timer');
    if (!t) { if (el) el.remove(); clearInterval(tInt); tInt = null; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'timer'; el.className = 'timer';
      el.innerHTML = '<div class="t" id="tt"></div><div class="grow lb2">DESCANSO<br><span id="tl"></span></div><button class="bt" onclick="A.adj(-15)">−15</button><button class="bt" onclick="A.adj(15)">+15</button><button class="bt" onclick="A.skip()">✕</button>';
      document.body.appendChild(el);
    }
    const tick = () => {
      const tt = S().active && S().active.timer; if (!tt) return timerRender();
      const left = Math.ceil((tt.end - Date.now()) / 1000);
      const e2 = $('#elapsed'); if (e2) e2.textContent = elapsed();
      if (left <= 0) {
        $('#tt').textContent = '0:00'; $('#tl').textContent = 'Próxima série!'; el.classList.add('end');
        if (!tFired) { tFired = true; beep(); const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 900); }
        if (left < -20) stopTimer();
        return;
      }
      el.classList.remove('end');
      $('#tt').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      $('#tl').textContent = 'de ' + tt.total + 's';
    };
    tick();
    if (!tInt) tInt = setInterval(tick, 250);
  }
  setInterval(() => { const e2 = $('#elapsed'); if (e2 && S().active) e2.textContent = elapsed(); }, 1000);

  // ---------- Registros ----------
  function vLog() {
    const k = ui.logDay, d = P.peekDay(k), st = S().settings, t = P.today();
    const w = P.water(k), pr = P.protein(k), cm = P.cardioMin(k);
    const canPotion = P.workoutFor(k) && !P.trainedOn(k) && !d.potion && k <= t && k >= S().profile.startDate;
    const r = d.ready || {};
    return '<div class="scr"><div class="h1">Registros</div>' +
      '<div class="datebar" style="margin-top:10px"><button onclick="A.logDay(-1)">‹</button><b>' + (k === t ? 'Hoje · ' : '') + fdate(k) + '</b><button onclick="A.logDay(1)"' + (k >= t ? ' disabled style="opacity:.3"' : '') + '>›</button></div>' +
      // água
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('drop') + '</span><div class="grow"><div class="mut" style="font-size:12px">Água</div><div class="big">' + fmt(w / 1000) + '<small class="mut" style="font-size:18px"> / ' + fmt(st.water / 1000) + ' L</small></div></div></div>' +
      '<div class="bar" style="margin-top:8px"><i style="width:' + Math.min(100, w / st.water * 100) + '%"></i></div>' +
      '<div class="qbtns"><button class="qbtn p" onclick="A.add(\'water\',250)">+250</button><button class="qbtn p" onclick="A.add(\'water\',500)">+500</button><button class="qbtn p" onclick="A.add(\'water\',750)">+750</button><button class="qbtn" onclick="A.add(\'water\',-250)">−250</button></div></div>' +
      // proteína
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('steak') + '</span><div class="grow"><div class="mut" style="font-size:12px">Proteína</div><div class="big">' + pr + '<small class="mut" style="font-size:18px"> / ' + st.protein + ' g</small></div></div></div>' +
      '<div class="bar" style="margin-top:8px"><i style="width:' + Math.min(100, pr / st.protein * 100) + '%"></i></div>' +
      '<div class="qbtns"><button class="qbtn p" onclick="A.add(\'protein\',10)">+10</button><button class="qbtn p" onclick="A.add(\'protein\',25)">+25</button><button class="qbtn p" onclick="A.add(\'protein\',40)">+40</button><button class="qbtn" onclick="A.add(\'protein\',-10)">−10</button></div>' +
      '</div>' + mealsCard(k) +
      // cardio
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('run') + '</span><div class="grow"><div class="mut" style="font-size:12px">Cardio</div><div class="big">' + cm + '<small class="mut" style="font-size:18px"> / ' + (P.penaltyFor(k) ? P.penaltyFor(k).need : (P.workoutFor(k) ? st.cardio : 0)) + ' min</small></div></div><button class="btn" onclick="A.cardio()">+ Cardio</button></div>' +
      (d.cardio && d.cardio.length ? d.cardio.map((c, i) => '<div class="list-i"><span class="grow">' + esc(c.type) + '</span><b>' + c.min + ' min</b><button class="x" onclick="A.delCardio(' + i + ')">✕</button></div>').join('') : '') + '</div>' +
      // sono
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('moon') + '</span><div class="grow"><div class="mut" style="font-size:12px">Sono (noite anterior)</div></div></div>' +
      (() => { const h = d.sleep && +d.sleep.h > 0 ? +d.sleep.h : null, t = h != null ? Math.round(h * 60) : null, hh = t != null ? Math.floor(t / 60) : '', mm = t != null ? t % 60 : '';
        return '<div class="row" style="margin-top:6px"><div class="grow"><label class="lb">Horas</label><input class="in" id="sl_h" inputmode="numeric" value="' + hh + '" placeholder="7" onchange="A.sleepHM()"></div>' +
          '<div class="grow"><label class="lb">Minutos</label><input class="in" id="sl_m" inputmode="numeric" value="' + mm + '" placeholder="30" onchange="A.sleepHM()"></div></div>'; })() +
      '<label class="lb">Qualidade</label><div class="row" style="gap:4px">' + [1, 2, 3, 4, 5].map(q => '<button class="chip' + (d.sleep && +d.sleep.q === q ? ' on' : '') + '" style="padding:9px 0;flex:1;justify-content:center" onclick="A.sleep(\'q\',' + q + ')">' + q + '</button>').join('') + '</div></div>' +
      // corpo
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('scale') + '</span><div class="grow"><div class="mut" style="font-size:12px">Corpo</div></div><button class="chip" onclick="A.measures()">' + ic('ruler') + ' Medidas</button></div>' +
      '<div class="row"><div class="grow"><label class="lb">Peso (kg)</label><input class="in" inputmode="decimal" value="' + fmt(d.weight) + '" placeholder="' + fmt(lastVal('weight') || S().profile.weight) + '" onchange="A.val(\'weight\',this.value)"></div>' +
      '<div class="grow"><label class="lb">Cintura (cm) · semanal</label><input class="in" inputmode="decimal" value="' + fmt(d.waist) + '" placeholder="' + fmt(lastVal('waist')) + '" onchange="A.val(\'waist\',this.value)"></div></div>' +
      '<div class="row"><div class="grow"><label class="lb">Passos</label><input class="in" inputmode="numeric" value="' + (d.steps || '') + '" placeholder="' + st.steps + '" onchange="A.val(\'steps\',this.value)"></div><div class="grow"></div></div></div>' +
      // diário
      '<div class="card"><div class="row"><span style="font-size:22px">' + ic('book') + '</span><div class="grow"><div class="mut" style="font-size:12px">Diário do Caçador</div></div><button class="chip" onclick="A.diary()">' + ic('books') + ' Ver diário</button></div>' +
      '<div class="row" style="margin-top:10px"><b class="grow" style="font-size:13px">' + ic('bolt') + ' Check-in de prontidão</b>' + (r.e ? '<b class="hud ' + (readyScore(r) >= 60 ? 'ok' : 'bad') + '">' + readyScore(r) + '%</b>' : '') + '</div>' +
      [['e', 'Energia'], ['m', 'Disposição'], ['s', 'Dor muscular (5 = nenhuma)']].map(([f, lb]) => '<label class="lb">' + lb + '</label><div class="row" style="gap:4px">' + [1, 2, 3, 4, 5].map(q => '<button class="chip' + (+r[f] === q ? ' on' : '') + '" style="padding:8px 0;flex:1;justify-content:center" onclick="A.ready(\'' + f + '\',' + q + ')">' + q + '</button>').join('') + '</div>').join('') +
      (r.e && readyScore(r) < 50 ? '<div class="sys red"><b>[SISTEMA]</b>Prontidão baixa. Treine, mas pode fazer RIR 2–3 hoje.</div>' : '') +
      '<b style="display:block;font-size:13px;margin-top:16px">' + ic('pencil') + ' Como foi o dia</b>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">' + D.TAGS.map(tg => '<button class="chip' + ((d.tags || []).includes(tg) ? ' on' : '') + '" onclick="A.tag(\'' + esc(tg) + '\')">' + emoLabel(tg) + '</button>').join('') + '</div>' +
      '<textarea class="in" id="dnote" rows="3" style="margin-top:10px" placeholder="Como foi o dia?" oninput="A.noteDraft(this.value)">' + esc(d.note || '') + '</textarea>' +
      '<div class="mut" id="dstat" style="font-size:12px;margin-top:8px;text-align:right">' + (d.noteAt ? '✓ Salvo automaticamente às ' + hm(d.noteAt) : 'Salva sozinho enquanto você preenche') + '</div></div>' +
      // poção
      (canPotion ? '<div class="card"><div class="row"><span style="font-size:22px">' + ic('flask') + '</span><div class="grow"><b>Poção de Recuperação</b><div class="mut" style="font-size:12px">Protege a sequência e evita −300 XP. Restam ' + P.potionsLeft(k) + ' este mês.</div></div>' + (P.potionsLeft(k) ? '<button class="btn" onclick="A.potion()">Usar</button>' : '') + '</div></div>' : '') +
      (d.potion ? '<div class="sys"><b>[POÇÃO]</b>Poção usada neste dia. <u onclick="A.unpotion()">desfazer</u></div>' : '') +
      '</div>';
  }
  const readyScore = r => Math.round(((+r.e || 3) + (+r.m || 3) + (+r.s || 3)) / 15 * 100);
  function lastVal(f) { const ks = Object.keys(S().days).sort().reverse(); for (const k of ks) if (S().days[k][f]) return S().days[k][f]; return null; }
  function add(f, n) { const d = P.day(ui.logDay); d[f] = Math.max(0, (d[f] || 0) + n); commit(); render(); }
  function val(f, v) { const d = P.day(ui.logDay); const n = num(v); if (n == null) delete d[f]; else d[f] = n; if (f === 'weight' && n && ui.logDay === P.today()) S().profile.weight = n; commit(true); }
  function sleepHM() { // horas + minutos exatos (guardado em horas decimais, sem arredondar)
    const h = parseInt($('#sl_h').value, 10), m = parseInt($('#sl_m').value, 10), d = P.day(ui.logDay);
    if (isNaN(h) && isNaN(m)) { if (d.sleep) delete d.sleep.h; commit(); return; } // sem render: não apaga o campo que ainda está sendo digitado
    const mi = Math.max(0, Math.min(59, isNaN(m) ? 0 : m));
    d.sleep = d.sleep || {}; d.sleep.h = Math.max(0, isNaN(h) ? 0 : h) + mi / 60; commit();
  }
  function sleep(f, v) { const d = P.day(ui.logDay); d.sleep = d.sleep || {}; d.sleep[f] = f === 'h' ? num(v) : v; commit(); render(); }
  function ready(f, v) { const d = P.day(ui.logDay); d.ready = d.ready || {}; d.ready[f] = v; stamp(d); commit(true); render(); }
  function tag(tg) { const d = P.day(ui.logDay); d.tags = d.tags || []; const i = d.tags.indexOf(tg); if (i >= 0) d.tags.splice(i, 1); else d.tags.push(tg); stamp(d); commit(true); render(); }
  const hm = ts => { const x = new Date(ts); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
  // diário salva sozinho: cada mudança grava e marca a hora do registro
  const stamp = d => { delete d.noteDirty; if (hasEntry(d)) d.noteAt = Date.now(); else delete d.noteAt; };
  let noteT = null;
  function noteDraft(v) { const d = P.day(ui.logDay); d.note = v; stamp(d); P.save(); const st = $('#dstat'); if (st) st.textContent = d.noteAt ? '✓ Salvo automaticamente às ' + hm(d.noteAt) : 'Salva sozinho enquanto você preenche'; clearTimeout(noteT); noteT = setTimeout(() => commit(true), 1500); }
  function note(v) { P.day(ui.logDay).note = v; P.save(); }
  function saveNote() {
    const el = $('#dnote'), d = P.day(ui.logDay);
    if (el) d.note = el.value.trim();
    if (!hasEntry(d)) { toast('Faça o check-in, marque uma tag ou escreva algo primeiro.', 'red'); return; }
    delete d.noteDirty; d.noteAt = Date.now(); commit(); if (el) el.blur(); render();
    toast('Registro do dia salvo no diário.', '', '[DIÁRIO]');
  }
  const hasEntry = d => !!((d.note || '').trim() || (d.tags && d.tags.length) || (d.ready && d.ready.e));
  const readyLine = d => { const r = d.ready; if (!r || !r.e) return ''; const sc = readyScore(r); return '<div style="font-size:12px;margin-top:6px">' + ic('bolt') + ' Prontidão <b class="hud ' + (sc >= 60 ? 'ok' : 'bad') + '">' + sc + '%</b> <span class="mut">· energia ' + (r.e || '—') + ' · disposição ' + (r.m || '—') + ' · dor ' + (r.s || '—') + '</span></div>'; };
  function diary() {
    const ks = Object.keys(S().days).filter(k => hasEntry(S().days[k])).sort().reverse();
    sheet('<h3>' + ic('books') + ' Diário do Caçador <small class="mut" style="font-size:13px;font-weight:400">' + ks.length + ' dia' + (ks.length === 1 ? '' : 's') + '</small></h3>' +
      (ks.length ? ks.map(k => { const d = S().days[k]; return '<div class="card" style="margin:10px 0 0;padding:12px" onclick="A.dayDetail(\'' + k + '\')"><div class="row"><b class="grow" style="font-size:13px">' + (k === P.today() ? 'Hoje · ' : '') + fdate(k) + '</b><span class="mut" style="font-size:11px">' + (d.noteAt ? hm(d.noteAt) : '') + ' ›</span></div>' +
        readyLine(d) +
        (d.tags && d.tags.length ? '<div class="row" style="flex-wrap:wrap;gap:4px;margin-top:6px">' + d.tags.map(t => '<span class="chip" style="padding:3px 9px;font-size:11px">' + esc(t) + '</span>').join('') + '</div>' : '') +
        (d.note ? '<div style="font-size:13px;margin-top:6px;white-space:pre-wrap">' + esc(d.note) + '</div>' : '') + '</div>'; }).join('')
        : '<div class="empty" style="margin-top:12px">Nenhum registro ainda. Faça o check-in ou escreva como foi o dia: salva sozinho.</div>') +
      '<button class="btn ghost w" style="margin-top:14px" onclick="A.close()">Fechar</button>');
  }
  function cardio() {
    sheet('<h3>Registrar cardio</h3><label class="lb">Tipo</label><div class="row" style="flex-wrap:wrap;gap:6px" id="ctypes">' + D.CARDIO_TYPES.map((t, i) => '<button class="chip' + (i === 1 ? ' on' : '') + '" onclick="document.querySelectorAll(\'#ctypes .chip\').forEach(c=>c.classList.remove(\'on\'));this.classList.add(\'on\')">' + t + '</button>').join('') + '</div>' +
      '<label class="lb">Minutos</label><input class="in" id="cmin" inputmode="numeric" placeholder="' + S().settings.cardio + '"><button class="btn w" style="margin-top:14px" onclick="A.saveCardio()">Salvar</button>');
  }
  function saveCardio() { const m = parseInt($('#cmin').value) || S().settings.cardio; const t = $('#ctypes .on').textContent; const d = P.day(ui.logDay); (d.cardio = d.cardio || []).push({ type: t, min: m }); close(); commit(); render(); }
  function delCardio(i) { P.day(ui.logDay).cardio.splice(i, 1); commit(); render(); }
  function potion() { P.day(ui.logDay).potion = true; commit(); render(); toast('Poção usada. Sequência protegida.', 'gold', '[POÇÃO]'); }
  function unpotion() { delete P.day(ui.logDay).potion; commit(); render(); }
  function measures() {
    const last = S().measures[S().measures.length - 1] || {};
    const F = [['chest', 'Peito'], ['arm', 'Braço (contraído)'], ['shoulders', 'Ombros'], ['thigh', 'Coxa']];
    sheet('<h3>Medidas mensais (cm)</h3>' + F.map(([f, lb]) => '<label class="lb">' + lb + (last[f] ? ' · última: ' + fmt(last[f]) : '') + '</label><input class="in" id="m_' + f + '" inputmode="decimal">').join('') +
      '<button class="btn w" style="margin-top:14px" onclick="A.saveMeasures()">Salvar</button>' +
      (S().measures.length ? '<div class="sec">Histórico</div>' + [...S().measures].reverse().map(m => '<div class="xpl"><span>' + fdate(m.date) + '</span><span class="hud">' + F.map(([f]) => m[f] ? fmt(m[f]) : '—').join(' · ') + '</span></div>').join('') : ''));
  }
  function saveMeasures() { const m = { date: P.today() }; ['chest', 'arm', 'shoulders', 'thigh'].forEach(f => { const n = num($('#m_' + f).value); if (n) m[f] = n; }); if (Object.keys(m).length > 1) S().measures.push(m); P.save(); close(); toast('Medidas salvas.'); }

  // ---------- Calendário ----------
  function vCal() {
    const V = [['sem', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano'], ['evo', 'Evolução']];
    const head = '<div class="h1">Agenda</div><div class="seg">' + V.map(([id, lb]) => '<button class="' + (ui.calView === id ? 'on' : '') + '" onclick="A.calView(\'' + id + '\')">' + lb + '</button>').join('') + '</div>';
    return '<div class="scr">' + head + ({ sem: calWeek, mes: calMonth, ano: calYear, evo: evolution })[ui.calView]() + '</div>';
  }
  function calMonth() {
    const [y, m] = ui.calMonth.split('-').map(Number);
    const first = new Date(y, m - 1, 1), off = (first.getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
    let cells = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => '<div class="wh">' + x + '</div>').join('');
    for (let i = 0; i < off; i++) cells += '<div></div>';
    let tr = 0, vol = 0, cmt = 0;
    for (let d = 1; d <= days; d++) {
      const k = P.dk(new Date(y, m - 1, d)), st = P.dayStatus(k);
      if (P.trainedOn(k)) tr++;
      cmt += P.cardioMin(k);
      P.sessionsOn(k).forEach(s => s.ex.forEach(e => e.log.forEach(l => { if (l.done && !l.warm) vol += l.w * l.r; })));
      cells += '<div class="cd ' + st + (k === P.today() ? ' today' : '') + '" onclick="A.dayDetail(\'' + k + '\')">' + d + '<i></i></div>';
    }
    const c = lastC || P.compute();
    const mxp = c.log.filter(x => x.k.startsWith(ui.calMonth)).reduce((a, x) => a + x.xp, 0);
    return '<div class="datebar" style="margin-top:12px"><button onclick="A.calMove(-1)">‹</button><b>' + MES[m - 1] + ' ' + y + '</b><button onclick="A.calMove(1)">›</button></div>' +
      '<div class="cal">' + cells + '</div>' +
      '<div class="legend"><span style="--c:var(--ok)">Missão 100%</span><span style="--c:var(--warn)">Parcial</span><span style="--c:var(--bad)">Faltou</span><span style="--c:var(--ac)">Descanso</span><span style="--c:var(--pur)">Poção</span></div>' +
      '<div class="sec">Resumo do mês</div><div class="bubs" style="grid-template-columns:1fr 1fr 1fr 1fr"><div class="bub">Treinos<b>' + tr + '</b></div><div class="bub">Volume<b>' + fmtK(Math.round(vol)) + ' kg' + '</b></div><div class="bub">Cardio<b>' + cmt + " min</b></div><div class=\"bub\">XP<b class=\"" + (mxp >= 0 ? '' : 'bad') + '">' + mxp + '</b></div></div>' +
      weekSummary();
  }
  function weekSummary() {
    const ws = P.weekStart(P.today());
    let done = 0, sched = 0, cm = 0, wt = 0, sl = [];
    for (let i = 0; i < 7; i++) { const k = P.addDays(ws, i); if (P.workoutFor(k)) { sched++; if (P.trainedOn(k)) done++; } cm += P.cardioMin(k); wt += P.water(k); const d = P.peekDay(k); if (d.sleep && d.sleep.h) sl.push(+d.sleep.h); }
    return '<div class="sec">Esta semana</div><div class="bubs" style="grid-template-columns:1fr 1fr 1fr 1fr"><div class="bub">Treinos<b>' + done + '/' + sched + '</b></div><div class="bub">Cardio<b>' + cm + " min</b></div><div class=\"bub\">Água<b>" + fmt(wt / 1000) + ' L</b></div><div class="bub">Sono<b>' + (sl.length ? P.fmtH(sl.reduce((a, b) => a + b, 0) / sl.length) : '—') + '</b></div></div>';
  }
  function calYear() {
    const y = +ui.calMonth.slice(0, 4);
    let out = '<div class="datebar" style="margin-top:12px"><button onclick="A.calMove(-12)">‹</button><b>' + y + '</b><button onclick="A.calMove(12)">›</button></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px">';
    for (let m = 0; m < 12; m++) {
      const days = new Date(y, m + 1, 0).getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7;
      let g = '', tr = 0;
      for (let i = 0; i < off; i++) g += '<span></span>';
      for (let d = 1; d <= days; d++) { const k = P.dk(new Date(y, m, d)), st = P.dayStatus(k); if (P.trainedOn(k)) tr++; g += '<span class="cd ' + st + '" style="border-radius:3px;aspect-ratio:1"></span>'; }
      out += '<div class="card" style="margin:0;padding:9px" onclick="A.calOpen(\'' + y + '-' + String(m + 1).padStart(2, '0') + '\')"><div style="font-size:11px;font-weight:600;display:flex;justify-content:space-between">' + MES[m].slice(0, 3) + '<span class="ac">' + (tr || '') + '</span></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:5px">' + g + '</div></div>';
    }
    return out + '</div>';
  }
  function dayDetail(k) {
    const d = P.peekDay(k), m = P.mission(k), c = lastC || P.compute();
    const xp = c.log.filter(x => x.k === k), tot = xp.reduce((a, x) => a + x.xp, 0);
    const sets = xp.filter(x => !x.txt).length;
    const ss = P.sessionsOn(k);
    sheet('<h3>' + fdate(k) + ' <span class="hud ' + (tot >= 0 ? 'ac' : 'bad') + '" style="font-size:15px;float:right">' + (tot >= 0 ? '+' : '') + tot + ' XP</span></h3>' +
      '<div style="margin-top:8px">' + m.items.map(i => '<div class="q ' + (i.ok ? 'ok' : '') + '"><div class="ck">' + (i.ok ? '✓' : '') + '</div><span class="lbl">' + esc(i.label) + '</span><em>' + esc(i.info) + '</em></div>').join('') + '</div>' +
      ss.map(s => '<div class="sec">' + esc(s.name) + ' <small>' + Math.round((s.end - s.start) / 60000) + ' min</small></div>' + s.ex.map(e => { const l = e.log.filter(x => x.done && !x.warm); return l.length ? '<div class="xpl"><span>' + esc(e.name) + '</span><span class="hud" style="font-size:12px">' + l.map(x => fmt(x.w) + '×' + x.r).join(' · ') + '</span></div>' : ''; }).join('')).join('') +
      (d.weight || d.waist || d.steps ? '<div class="sec">Corpo</div><div class="mut" style="font-size:13px">' + [d.weight && fmt(d.weight) + ' kg', d.waist && 'cintura ' + fmt(d.waist) + ' cm', d.steps && d.steps + ' passos'].filter(Boolean).join(' · ') + '</div>' : '') +
      (hasEntry(d) ? '<div class="sec">Diário</div>' + readyLine(d) + '<div style="font-size:13px;margin-top:6px">' + esc((d.tags || []).join(' ')) + (d.tags && d.tags.length && d.note ? '<br>' : '') + esc(d.note || '').replace(/\n/g, '<br>') + '</div>' : '') +
      (xp.length ? '<div class="sec">XP do dia</div>' + (sets ? '<div class="xpl"><span>' + sets + ' séries feitas</span><span class="ac hud">+' + sets * 10 + '</span></div>' : '') + xp.filter(x => x.txt).map(x => '<div class="xpl"><span>' + esc(x.txt) + '</span><span class="hud ' + (x.xp >= 0 ? 'ac' : 'bad') + '">' + (x.xp >= 0 ? '+' : '') + x.xp + '</span></div>').join('') : '') +
      '<button class="btn ghost w" style="margin-top:14px" onclick="A.editDay(\'' + k + '\')">Editar registros deste dia</button>');
  }

  // ---------- PB ----------
  function vPB() {
    const c = lastC || P.compute(), a = P.attrs(), st = P.stats();
    const L = { FOR: 'Força', VIT: 'Vitalidade', AGI: 'Agilidade', SEN: 'Percepção', INT: 'Inteligência' };
    const H = { FOR: 'cargas dos exercícios principais vs metas', VIT: 'treinos feitos nos últimos 28 dias', AGI: 'cardio dos últimos 7 dias (meta 150 min)', SEN: 'média de sono em 14 dias', INT: 'metas de água e proteína em 14 dias' };
    const stage = c.level >= 35 ? 'Guardião' : c.level >= 10 ? 'Jovem' : 'Filhote';
    const hist = [...c.log].filter(x => x.txt).reverse().slice(0, 25);
    const ws = P.weekStart(P.today()), dl = P.isDeload(P.today());
    return '<div class="scr"><div class="row"><div class="h1 grow">PB</div><span class="hud mut" style="font-size:12px">DRAGÃO SOMBRA · ' + stage.toUpperCase() + '</span></div>' +
      '<div class="pbhero"><div class="art"></div><div class="ov2"><div class="row"><div class="grow"><div class="hud ac" style="font-size:12px">' + c.rank.label.toUpperCase() + '</div><div class="h1" style="font-size:44px">NÍVEL ' + c.level + '</div></div><div class="center"><div class="big">' + c.total + '</div><div class="mut" style="font-size:10px;margin-top:2px">XP TOTAL</div></div></div>' +
      '<div class="bar" style="margin-top:12px"><i style="width:' + Math.round(c.into / c.need * 100) + '%"></i></div><div class="mut hud" style="font-size:11px;margin-top:8px">' + c.into + ' / ' + c.need + ' XP para o nível ' + (c.level + 1) + '</div></div></div>' +
      '<div class="row chipsx"><button class="chip on" onclick="A.chat()" aria-label="Conversar com o PB">' + ic('spark') + 'IA</button><button class="chip" onclick="A.titles()">' + ic('tag') + '<span class="cl">' + esc(titleName(c)) + '</span></button><button class="chip" onclick="A.auras()"><i class="adot" style="background:' + auraColor() + '"></i>Aura</button><button class="chip" onclick="A.chests()">' + ic('gift') + 'Baús' + (Y.pendingChests().length ? ' <b class="gold">' + Y.pendingChests().length + '</b>' : '') + '</button>' + (c.examAvail || activeExam(c) ? '<button class="chip" onclick="A.exam(\'' + (c.examAvail || activeExam(c).L) + '\')">' + ic('scroll') + 'Exame</button>' : '') + '</div>' +
      medalGrid(c, false, 'Medalhas') + medalGrid(c, true, 'Medalhas de força') +
      '<div class="sec">Atributos</div><div class="card" style="margin-top:0">' + Object.keys(a).map(x => '<div class="attr" onclick="A.toastInfo(\'' + L[x] + ': ' + H[x] + '\')"><b>' + x + '</b><div class="bar"><i style="width:' + a[x] + '%"></i></div><span class="hud" style="text-align:right">' + a[x] + '</span></div>').join('') + '</div>' +
      '<div class="sec">Estatísticas</div><div class="bubs" style="grid-template-columns:1fr 1fr 1fr"><div class="bub">Treinos<b>' + st.sessions + '</b></div><div class="bub">Séries<b>' + st.sets + '</b></div><div class="bub">Volume<b>' + fmtK(Math.round(st.vol)) + ' kg</b></div><div class="bub"><span class="bl">' + ic('flame') + 'Sequência</span><b>' + P.streak() + '</b></div><div class="bub">Recordes<b>' + c.prs.length + '</b></div><div class="bub">Poções<b>' + P.potionsLeft() + '/2</b></div></div>' +
      '<div class="sec">Histórico de XP</div><div class="card" style="margin-top:0">' + (hist.length ? hist.map(x => '<div class="xpl"><span><span class="mut" style="font-size:11px">' + fdate(x.k) + '</span> ' + esc(x.txt) + '</span><span class="hud ' + (x.xp >= 0 ? 'ac' : 'bad') + '">' + (x.xp >= 0 ? '+' : '') + x.xp + '</span></div>').join('') : '<div class="empty">Sem XP ainda. Comece a caçada.</div>') + '</div>' +
      '<div class="syswrap' + (ui.sysOpen ? ' open' : '') + '"><button class="sec sectog" onclick="A.sysToggle(this)" aria-expanded="' + !!ui.sysOpen + '">Sistema <small>11 itens' + ic('chev', 'chev') + '</small></button><div class="card syscard" style="margin-top:0;padding:4px 14px">' +
      '<button class="menu-i" onclick="A.account()"><span>' + ic('cloud') + '</span><span>Conta e sincronização</span><span>' + (CL.user ? '<b class="ok">ON</b>' : 'off') + '</span></button>' +
      '<button class="menu-i" onclick="A.shortcut()"><span>' + ic('watch') + '</span><span>Atalho do iPhone (band)</span><span>›</span></button>' +
      '<button class="menu-i" onclick="A.report()"><span>' + ic('chart') + '</span><span>Relatório semanal</span><span>›</span></button>' +
      '<button class="menu-i" onclick="A.deload()"><span>' + ic('moon') + '</span><span>Semana de deload</span><span>' + (dl ? 'ATIVA' : 'off') + '</span></button>' +
      '<button class="menu-i" onclick="A.season()"><span>' + ic('trophy') + '</span><span>Temporada e passe</span><span>' + (Z.current() ? 'T' + Z.current() + ' · ' + Z.tierOf(Z.current()) + '/30' : 'em breve') + '</span></button>' +
      '<button class="menu-i" onclick="A.phase()"><span>' + icE(F.PHASES[F.ensure().cur].icon) + '</span><span>Fase atual · ' + esc(F.label()) + '</span><span>' + F.PHASES[F.ensure().cur].short + '</span></button>' +
      '<button class="menu-i" onclick="A.settings()"><span>' + ic('user') + '</span><span>Perfil e metas</span><span>›</span></button>' +
      '<button class="menu-i" onclick="A.loads()"><span>' + ic('dumbbell') + '</span><span>Cargas iniciais</span><span>›</span></button>' +
      '<button class="menu-i" onclick="A.reminders()"><span>' + ic('alarm') + '</span><span>Lembretes</span><span>' + S().reminders.length + '</span></button>' +
      '<button class="menu-i" onclick="A.rules()"><span>' + ic('scroll') + '</span><span>Regras do Sistema</span><span>›</span></button>' +
      '<button class="menu-i" onclick="A.backup()"><span>' + ic('disk') + '</span><span>Backup e exportação</span><span>›</span></button>' +
      '</div></div><p class="mut center" style="font-size:11px;margin-top:16px">PB SYSTEM v2 · dados salvos neste aparelho' + (ws ? '' : '') + '</p></div>';
  }
  function deload() {
    const ws = P.weekStart(P.today()), a = S().deloadWeeks, i = a.indexOf(ws);
    if (i >= 0) a.splice(i, 1); else a.push(ws);
    commit(true); render(); toast(i >= 0 ? 'Deload desativado.' : 'Deload ativado nesta semana: use ~60% do volume e cargas um pouco menores.');
  }
  // ---------- v2: temporadas + passe + boss ----------
  function seasonCtx() {
    const n = Z.current(), b = Z.bossOf(n), p = Z.pass(n, lastC || P.compute());
    return Z.seasonName(n) + ', semana ' + Z.weekOf(n, P.today()) + ' de 8 (semana 8 = deload + Boss). Passe: marco ' + p.tier + '/30. Boss: ' + b.name + ' (' + b.exName + ')' + (b.target ? ', alvo 1RM estimado ' + b.target + ' kg' : ', alvo ainda não definido') + (b.win ? ', DERROTADO' : b.open ? ', janela aberta até ' + b.to : '') + '.';
  }
  function bossCard(b) {
    const st = b.win ? '<div class="sys" style="margin-top:10px"><b>[DERROTADO]</b>' + fdate(b.win.k) + ': ' + fmt(b.win.w) + ' kg × ' + b.win.r + ' (1RM est. ' + fmt(b.win.e) + ' kg). +' + Z.BOSS_XP + ' XP.</div>'
      : b.lost ? '<div class="sys red" style="margin-top:10px"><b>[O BOSS ESCAPOU]</b>A janela fechou em ' + fdate(b.to) + '. Na próxima temporada tem outro.</div>'
      : b.open ? '<div class="sys gold" style="margin-top:10px"><b>[JANELA ABERTA]</b>Até ' + fdate(b.to) + '. Faça no treino que tem ' + esc(b.exName) + ': qualquer série válida que bata o alvo derrota o Boss.</div>'
      : '<p class="mut" style="font-size:12px;margin-top:8px">Aparece na semana 8 (' + fdate(b.from) + ') e fica até ' + fdate(b.to) + '. Use a semana de deload para chegar descansado. O alvo acompanha a sua evolução (seu recorde + 3%, mín. +2,5 kg) e trava quando a janela abre.</p>';
    return '<div class="card boss"><div class="row" style="align-items:center"><div style="font-size:40px">' + icE(b.icon) + '</div><div class="grow"><div class="hud" style="font-size:11px;color:var(--bad)">BOSS DA TEMPORADA</div><b style="font-size:17px">' + esc(b.name) + '</b><div class="mut" style="font-size:12px">' + esc(b.exName) + '</div></div></div>' +
      (b.target ? '<div class="row" style="margin-top:10px;font-size:12px"><span class="grow mut">HP do Boss</span><span class="hud">' + (b.win ? 0 : b.hp) + '%</span></div><div class="bar hp"><i style="width:' + (b.win ? 0 : b.hp) + '%"></i></div>' +
        '<div class="xpl"><span>Alvo (1RM estimado)</span><span class="hud">' + fmt(b.target) + ' kg</span></div><div class="xpl"><span>' + (b.upcoming ? 'Seu recorde até agora' : 'Seu recorde quando a janela abriu') + '</span><span class="hud">' + fmt(b.base) + ' kg</span></div>' +
        (b.best ? '<div class="xpl"><span>Melhor tentativa</span><span class="hud">' + fmt(b.best) + ' kg</span></div>' : '') +
        (!b.win ? '<div class="tipb" style="font-size:13px;margin-top:8px"><b>COMO DERROTAR</b>Qualquer uma destas séries vence: ' + b.plan.map(x => fmt(x.w) + ' kg × ' + x.r).join(' · ') + '</div>' : '')
        : '<p class="mut" style="font-size:12px;margin-top:8px">Registre ' + esc(b.exName) + ' nos treinos para revelar o alvo do Boss (seu recorde + 3%).</p>') + st + '</div>';
  }
  function season(n) {
    n = n || Z.current();
    if (!n) {
      const th = Z.theme(1);
      return sheet('<div class="seashead" style="--sc:' + th.c + ';--sc2:' + th.c2 + '"><div class="hud" style="font-size:11px">EM BREVE</div><div class="h1" style="font-size:30px">' + esc(Z.seasonName(1)) + '</div><p style="font-size:13px;opacity:.85">Começa ' + fdate(Z.startOf(1)) + ' e dura 8 semanas.</p></div>' +
        '<div class="tipb"><b>COMO FUNCIONA</b>Semanas 1–7: treino normal com progressão de carga. Semana 8: deload automático e o Boss da Temporada, um teste de força num exercício principal. Todo XP que você ganha na temporada avança o passe: são 30 marcos (' + Z.TIER_XP + ' XP cada), com auras, molduras, títulos, emblemas, poções e bônus de XP exclusivos.</div>' + tierGrid(1, 0));
    }
    const th = Z.theme(n), c = lastC || P.compute(), p = Z.pass(n, c), cur = n === Z.current(), wk = cur ? Math.min(Z.weekOf(n, P.today()), 8) : 8, b = Z.bossOf(n);
    let dots = ''; for (let i = 1; i <= 8; i++) dots += '<i class="' + (i < wk ? 'd' : i === wk ? 'n' : '') + '">' + (i === 8 ? ic('dragon') : i) + '</i>';
    sheet('<div class="seashead" style="--sc:' + th.c + ';--sc2:' + th.c2 + '"><div class="hud" style="font-size:11px;opacity:.85">' + (cur ? 'SEMANA ' + wk + ' DE 8 · ATÉ ' + fdate(Z.endOf(n)).toUpperCase() : 'ENCERRADA') + '</div><div class="h1" style="font-size:28px">' + esc(Z.seasonName(n)) + '</div><div class="wkdots">' + dots + '</div></div>' +
      '<div class="sec">Passe da temporada <small>' + fmtK(p.xp) + ' XP na temporada</small></div><div class="card" style="margin-top:0"><div class="row" style="align-items:flex-end"><div class="grow"><div class="big">Marco ' + p.tier + '<small class="mut" style="font-size:15px"> / 30</small></div></div><span class="mut hud" style="font-size:11px">' + (p.tier >= 30 ? 'COMPLETO' : fmtK(p.into) + ' / ' + p.need + ' XP') + '</span></div><div class="bar" style="margin-top:6px"><i style="width:' + Math.round(p.into / p.need * 100) + '%;background:' + th.c + '"></i></div>' + tierGrid(n, p.tier) + '</div>' +
      '<div class="sec">Boss</div>' + bossCard(b) +
      '<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost grow" onclick="A.collection()">' + ic('bag') + ' Coleção</button><button class="btn ghost grow" onclick="A.seasonReport(' + n + ')">' + ic('chart') + ' Relatório</button></div>' +
      (Z.current() > 1 ? '<div class="sec">Temporadas</div><div class="card" style="margin-top:0;padding:4px 14px">' + Array.from({ length: Z.current() }, (_, i) => Z.current() - i).map(m => '<button class="menu-i" onclick="A.season(' + m + ')"><span>' + (Z.bossOf(m).win ? icE(Z.bossOf(m).icon) : ic('trophy')) + '</span><span>' + esc(Z.seasonName(m)) + '</span><span>' + Z.tierOf(m) + '/30</span></button>').join('') + '</div>' : ''));
  }
  function tierGrid(n, tier) {
    let g = '<div class="tiers">';
    for (let t = 1; t <= 30; t++) { const r = Z.reward(n, t); g += '<button class="tier' + (t <= tier ? ' ok' : t === tier + 1 ? ' nx' : '') + '" onclick="A.toastInfo(\'Marco ' + t + ': ' + esc(r.name).replace(/'/g, '') + (t <= tier ? ' ✓' : '') + '\')"><small>' + t + '</small><span>' + (t <= tier || t === tier + 1 ? icE(r.icon) : ic('lock')) + '</span></button>'; }
    return g + '</div>';
  }
  function collection() {
    const fr = Z.frames(), em = Z.emblems(), z = Z.ensure();
    sheet('<h3>Coleção</h3><p class="mut" style="font-size:12px;margin-top:4px">Itens do passe. Os de temporadas passadas ficam guardados para sempre.</p>' +
      '<div class="sec">Molduras do avatar</div>' + (fr.length ? '<div class="card" style="margin-top:0;padding:4px 14px"><button class="menu-i" onclick="A.setFrame(\'\')"><span>' + (!z.frame ? ic('checkc') : ic('box')) + '</span><span>Sem moldura</span><span></span></button>' + fr.map(f => '<button class="menu-i" onclick="A.setFrame(\'' + f.id + '\')"><span>' + (z.frame === f.id ? ic('checkc') : '<i class="adot" style="background:' + f.c + '"></i>') + '</span><span>' + esc(f.name) + '</span><span class="mut" style="font-size:11px">T' + f.n + '</span></button>').join('') + '</div>' : '<div class="empty">Marcos 5, 15 e 25 do passe.</div>') +
      '<div class="sec">Emblemas <small>aparece ao lado do seu nome</small></div>' + (em.length ? '<div class="emgrid"><button class="emb' + (!z.emblem ? ' on' : '') + '" onclick="A.setEmblem(\'\')">—</button>' + em.map(e => '<button class="emb' + (z.emblem === e.id ? ' on' : '') + '" onclick="A.setEmblem(\'' + e.id + '\')">' + icE(e.icon) + '</button>').join('') + '</div>' : '<div class="empty">8 emblemas por temporada no passe.</div>') +
      '<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost grow" onclick="A.auras()">' + ic('spiral') + ' Auras</button><button class="btn ghost grow" onclick="A.titles()">' + ic('tag') + ' Títulos</button></div>');
  }
  function seasonReport(n) {
    const r = Z.report(n, lastC || P.compute()), d = (a, b, u) => a != null && b != null ? fmt(a) + ' → ' + fmt(b) + ' ' + u + ' <small class="' + (b - a > 0 ? 'ok' : b - a < 0 ? 'bad' : 'mut') + '">' + (b - a > 0 ? '+' : '') + fmt(b - a) + '</small>' : '—';
    const dw = (a, b) => a != null && b != null ? fmt(a) + ' → ' + fmt(b) + ' kg <small class="mut">' + (b - a > 0 ? '+' : '') + fmt(b - a) + '</small>' : '—';
    const dc = (a, b) => a != null && b != null ? fmt(a) + ' → ' + fmt(b) + ' cm <small class="' + (b - a < 0 ? 'ok' : b - a > 0 ? 'bad' : 'mut') + '">' + (b - a > 0 ? '+' : '') + fmt(b - a) + '</small>' : '—';
    sheet('<div class="hud gold">[RELATÓRIO DA TEMPORADA]</div><h3>' + esc(r.name) + '</h3><p class="mut" style="font-size:12px">' + fdate(r.a) + ' → ' + fdate(r.b) + '</p>' +
      '<div class="bubs" style="grid-template-columns:1fr 1fr 1fr;margin-top:10px"><div class="bub">XP<b>' + fmtK(r.xp) + '</b></div><div class="bub">Passe<b>' + r.tier + '/30</b></div><div class="bub">Recordes<b>' + r.prs + '</b></div><div class="bub">Treinos<b>' + r.done + '/' + r.sched + '</b></div><div class="bub">Sessões<b>' + r.sessions + '</b></div><div class="bub">Boss<b>' + (r.boss.win ? '✓' : r.boss.lost ? '✗' : '…') + '</b></div></div>' +
      '<div class="sec">Força (1RM estimado)</div><div class="card" style="margin-top:0">' + r.lifts.map(l => '<div class="xpl"><span>' + esc(l.name) + '</span><span class="hud">' + d(l.first, l.best, 'kg') + '</span></div>').join('') + '</div>' +
      '<div class="sec">Corpo</div><div class="card" style="margin-top:0"><div class="xpl"><span>Peso (média 1ª → última semana)</span><span class="hud">' + dw(r.w0, r.w1) + '</span></div><div class="xpl"><span>Cintura</span><span class="hud">' + dc(r.waist0, r.waist1) + '</span></div></div>' +
      '<div class="sec">Boss</div>' + bossCard(r.boss) +
      '<button class="btn w" style="margin-top:14px" onclick="A.season(' + (Z.current() || 1) + ')">' + (n < Z.current() ? 'Ver a nova temporada ›' : 'Voltar ao passe') + '</button>');
  }

  // ---------- v2: gerenciador de fases ----------
  function phase() {
    const ph = F.ensure(), cur = F.PHASES[ph.cur], other = ph.cur === 'recomp' ? 'bulk' : 'recomp', s = S().settings;
    const r = F.recommendation(), ws = P.addDays(P.weekStart(P.today()), -7);
    const last = ph.adj[ws]; if (last && last.applied && !last.seen) { last.seen = true; P.save(); }
    const live = F.analyze(P.weekStart(P.today())), lw = F.weekAvg(P.weekStart(P.today())), t = F.waistTrend();
    const sgn = n => (n > 0 ? '+' : '') + fmt(n);
    const pctTxt = a => a.pct == null ? '—' : sgn(a.pct) + '%';
    const wk = F.weeksIn(), weightNow = F.lastWeight();
    const gTxt = ph.cur === 'recomp' ? 'Peso estável (±' + fmt(weightNow * 0.005) + ' kg por semana)' : '+' + fmt(weightNow * 0.0025) + ' a +' + fmt(weightNow * 0.005) + ' kg por semana';
    const adjs = Object.keys(ph.adj).sort().reverse().filter(k => !ph.adj[k].base).slice(0, 8);
    sheet('<h3>Gerenciador de fases</h3>' +
      '<div class="card" style="margin:12px 0 0;background:linear-gradient(135deg,#2a6dff,#0e1d4d)"><div class="hud" style="font-size:11px;opacity:.8">FASE ATUAL · HÁ ' + wk + ' SEMANA' + (wk === 1 ? '' : 'S') + '</div><div class="h1" style="font-size:34px;margin-top:2px">' + icE(cur.icon) + ' ' + esc(cur.name.toUpperCase()) + '</div><p style="font-size:13px;opacity:.85;margin-top:4px">' + esc(cur.how) + '</p></div>' +
      (r ? '<div class="sys gold" style="margin-top:12px"><b>[RECOMENDAÇÃO DO PB]</b>' + esc(r.why) + '<div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" onclick="A.phaseSet(\'' + r.to + '\')">Trocar para ' + esc(F.PHASES[r.to].name) + '</button><button class="btn ghost" onclick="A.phaseDismiss(\'' + r.key + '\')">Agora não</button></div></div>' : '') +
      '<div class="sec">Metas desta fase</div><div class="card" style="margin-top:0">' +
      '<div class="xpl"><span>' + ic('flame') + ' Calorias</span><span class="hud">' + fmtK(s.kcal) + ' kcal</span></div>' +
      '<div class="xpl"><span>' + ic('steak') + ' Proteína</span><span class="hud">' + s.protein + ' g</span></div>' +
      '<div class="xpl"><span>' + ic('scale') + ' Peso</span><span class="hud" style="text-align:right">' + gTxt + '</span></div>' +
      '<div class="xpl"><span>' + ic('ruler') + ' Cintura</span><span class="hud">' + (ph.cur === 'recomp' ? 'diminuindo' : 'subir no máx. 3 cm') + '</span></div></div>' +
      '<div class="sec">Acompanhamento</div><div class="card" style="margin-top:0">' +
      '<div class="xpl"><span>Peso médio desta semana</span><span class="hud">' + (lw.avg ? fmt(lw.avg) + ' kg <small class="mut">(' + lw.n + ' pesagens)</small>' : '—') + '</span></div>' +
      '<div class="xpl"><span>Variação vs semana passada</span><span class="hud">' + (live.nodata ? '<small class="mut">precisa de 3+ pesagens</small>' : pctTxt(live)) + '</span></div>' +
      '<div class="xpl"><span>Cintura (4 semanas)</span><span class="hud">' + (t ? fmt(t.last.v) + ' cm' + (t.d != null ? ' <small class="' + (t.d < 0 ? 'ok' : t.d > 0 ? 'bad' : 'mut') + '">' + sgn(t.d) + ' cm</small>' : '') : '<small class="mut">sem medidas</small>') + '</span></div>' +
      '<p class="mut" style="font-size:12px;margin-top:8px">Pese-se de manhã, em jejum, pelo menos 3× por semana, e meça a cintura 1× por semana (em Registros). Toda segunda o PB compara as médias e ajusta as calorias.</p></div>' +
      '<div class="sec">Ajuste semanal automático</div><div class="card" style="margin-top:0"><div class="row" style="align-items:center"><span class="grow" style="font-size:13px">O PB ajusta a meta de calorias em ±100–150 kcal conforme o resultado da semana.</span><button class="chip' + (ph.auto ? ' on' : '') + '" onclick="A.phaseAuto()">' + (ph.auto ? 'Ligado' : 'Desligado') + '</button></div>' +
      (adjs.length ? adjs.map((k, i) => { const a = ph.adj[k]; return '<div class="xpl"><span><span class="mut" style="font-size:11px">Semana de ' + fdate(k) + '</span><br><span style="font-size:12px">' + esc(a.reason) + (a.pct != null ? ' (' + pctTxt(a) + ')' : '') + '</span></span><span class="hud ' + (a.applied ? (a.delta > 0 ? 'ok' : 'bad') : 'mut') + '" style="text-align:right">' + (a.undone ? 'desfeito' : a.applied ? (a.delta > 0 ? '+' : '') + a.delta + ' kcal' : a.delta ? 'sugerido ' + (a.delta > 0 ? '+' : '') + a.delta : 'manter') + (i === 0 && a.applied ? '<br><button class="chip" style="margin-top:4px;padding:4px 8px;font-size:11px" onclick="A.phaseUndo(\'' + k + '\')">Desfazer</button>' : '') + '</span></div>'; }).join('') : '<p class="mut" style="font-size:12px;margin-top:8px">O primeiro ajuste aparece na segunda-feira, depois de uma semana completa de pesagens.</p>') + '</div>' +
      (ph.hist.length ? '<div class="sec">Histórico de fases</div><div class="card" style="margin-top:0">' + [...ph.hist].reverse().map(h => '<div class="xpl"><span>' + icE(F.PHASES[h.phase].icon) + ' ' + esc(F.PHASES[h.phase].name) + '</span><span class="hud mut">' + fdate(h.from) + ' → ' + fdate(h.to) + '</span></div>').join('') + '</div>' : '') +
      '<button class="btn ghost w" style="margin-top:14px" onclick="A.phaseSet(\'' + other + '\')">Trocar manualmente para ' + esc(F.PHASES[other].name) + '</button>' +
      '<p class="mut center" style="font-size:11px;margin-top:8px">O PB recomenda, mas a decisão de trocar de fase é sempre sua.</p>');
  }
  function phaseSet(to) {
    const P2 = F.PHASES[to], d = to === 'bulk' ? '+250' : '−250';
    if (!confirm('Trocar para ' + P2.name + '?\n\n' + P2.how + '\nA meta de calorias muda ' + d + ' kcal.')) return;
    F.setPhase(to); close(); commit(true); render(); toast('Nova fase: ' + P2.name + '. Meta: ' + fmtK(S().settings.kcal) + ' kcal.', 'gold', '[FASE]');
  }
  function phaseAuto() { const ph = F.ensure(); ph.auto = !ph.auto; commit(true); phase(); }
  function phaseUndo(ws) { if (F.undo(ws)) { commit(true); render(); phase(); toast('Ajuste desfeito. Meta: ' + fmtK(S().settings.kcal) + ' kcal.'); } }
  function phaseDismiss(key) { F.dismiss(key); close(); render(); toast('Ok. O PB volta a avaliar em 2 semanas.'); }
  function phaseTick() {
    const a = F.tick();
    if (a && a.applied) { lastC = null; commit(true); if (!S().active) render(); setTimeout(() => toast('Ajuste semanal: ' + (a.delta > 0 ? '+' : '') + a.delta + ' kcal → ' + fmtK(a.kcal) + ' kcal.', '', '[FASE]'), 900); }
    else if (F.recommendation() && !S().active) render();
  }

  function settings() {
    const p = S().profile, s = S().settings;
    const f = (id, lb, v, im) => '<label class="lb">' + lb + '</label><input class="in" id="' + id + '" value="' + esc(v) + '" inputmode="' + (im || 'decimal') + '">';
    sheet('<h3>Perfil e metas</h3>' +
      '<div class="row" style="margin-top:10px;align-items:center">' + meAv() + '<div class="grow mut" style="font-size:12px">Toque na foto para trocar seu avatar</div>' + (p.avatar ? '<button class="btn ghost" style="padding:8px 12px;font-size:12px" onclick="A.delAvatar()">Remover</button>' : '') + '</div>' +
      f('s_name', 'Nome de caçador', p.name, 'text') + '<div class="row"><div class="grow">' + f('s_weight', 'Peso (kg)', fmt(p.weight)) + '</div><div class="grow">' + f('s_height', 'Altura (cm)', p.height) + '</div></div>' +
      '<div class="row"><div class="grow">' + f('s_water', 'Água (ml)', s.water) + '</div><div class="grow">' + f('s_protein', 'Proteína (g)', s.protein) + '</div></div>' +
      '<div class="row"><div class="grow">' + f('s_cardio', 'Cardio dia de treino (min)', s.cardio) + '</div><div class="grow">' + f('s_steps', 'Passos', s.steps) + '</div></div>' +
      f('s_kcal', 'Calorias (referência)', s.kcal) +
      '<label class="lb">Início da contagem (XP e penalidades)</label><input class="in" id="s_start" type="date" value="' + p.startDate + '">' +
      '<button class="btn w" style="margin-top:14px" onclick="A.saveSettings()">Salvar</button>');
  }
  function saveSettings() {
    const p = S().profile, s = S().settings, v = id => $('#' + id).value;
    p.name = v('s_name').trim() || p.name; p.weight = num(v('s_weight')) || p.weight; p.height = num(v('s_height')) || p.height;
    ['water', 'protein', 'cardio', 'steps', 'kcal'].forEach(x => { const n = num(v('s_' + x)); if (n != null) s[x] = n; });
    if (v('s_start')) p.startDate = v('s_start');
    close(); commit(true); render(); toast('Configurações salvas.');
  }
  function loads() {
    let html = '<h3>Cargas iniciais</h3><p class="mut" style="font-size:12px;margin-top:4px">Usadas só até o primeiro registro de cada exercício. Depois, o Sistema sugere com base no histórico.</p>';
    for (const w in D.WORKOUTS) {
      html += '<div class="sec">' + D.WORKOUTS[w].name + '</div>';
      P.planned(w).forEach(p => { if (p.unit !== 'pc') html += '<div class="list-i"><span class="grow">' + esc(p.name) + '</span><input class="in" style="width:90px;padding:7px" inputmode="decimal" value="' + fmt(p.load) + '" placeholder="kg" onchange="A.setLoad(\'' + p.id + '\',this.value)"></div>'; });
    }
    sheet(html + '<button class="btn w" style="margin-top:14px" onclick="A.close()">Pronto</button>');
  }
  function setLoad(id, v) { const n = num(v); S().overrides[id] = Object.assign(S().overrides[id] || {}, { load: n }); P.save(); }
  function reminders() {
    const r = S().reminders;
    sheet('<h3>Lembretes</h3><p class="mut" style="font-size:12px;margin-top:4px">Aparecem no Início no dia certo. (Notificações push chegam na v1.5.)</p>' +
      (r.length ? r.map((x, i) => '<div class="list-i"><span class="grow"><b>' + esc(x.name) + '</b><br><span class="mut" style="font-size:12px">a cada ' + x.every + ' dia(s) · desde ' + fdate(x.start) + '</span></span><button class="x" onclick="A.delRem(' + i + ')">✕</button></div>').join('') : '<div class="empty">Nenhum lembrete.</div>') +
      '<div class="sec">Novo lembrete</div><input class="in" id="r_name" placeholder="Ex.: Medicação, creatina, medidas"><div class="row" style="margin-top:8px"><div class="grow"><label class="lb">A cada (dias)</label><input class="in" id="r_every" inputmode="numeric" value="1"></div><div class="grow"><label class="lb">Começando em</label><input class="in" id="r_start" type="date" value="' + P.today() + '"></div></div>' +
      '<button class="btn w" style="margin-top:12px" onclick="A.addRem()">Adicionar</button>');
  }
  function addRem() { const n = $('#r_name').value.trim(); if (!n) return; S().reminders.push({ id: Date.now(), name: n, every: Math.max(1, parseInt($('#r_every').value) || 1), start: $('#r_start').value || P.today() }); P.save(); reminders(); render(); }
  function delRem(i) { S().reminders.splice(i, 1); P.save(); reminders(); render(); }
  function bell() {
    const k = P.today(), rem = dueReminders(k), pen = P.penaltyFor(k);
    sheet('<h3>Notificações do Sistema</h3>' + (pen ? '<div class="sys ' + (pen.done ? '' : 'red') + '"><b>[PENALIDADE]</b>' + esc(pen.task) + (pen.done ? ' — cumprida ✓' : '') + '</div>' : '') +
      (rem.length ? rem.map(r => '<div class="sys"><b>[LEMBRETE]</b>' + esc(r.name) + '</div>').join('') : '<div class="empty">Nenhum lembrete pra hoje.</div>') +
      '<button class="btn ghost w" style="margin-top:14px" onclick="A.close();A.reminders()">Gerenciar lembretes</button>');
  }
  function rules() {
    const R = [['Série feita', '+10'], ['Carga subiu (dentro da faixa)', '+40'], ['Novo recorde (1RM estimado)', '+50'], ['Dungeon concluída', '+100'], ['Cardio', '+2/min (máx. 80)'], ['Sono ≥8h e qualidade ≥4', '+30'], ['Sono ≥7h', '+20'], ['Meta de água', '+10'], ['Meta de proteína', '+20'], ['Missão diária 100%', '+50'], ['Semana perfeita', '+300'], ['Boss da Temporada derrotado', '+500'], ['Bônus do passe (8 marcos por temporada)', '+150'],
      ['Série não feita', '−15'], ['Queda de desempenho >5% (fora do deload)', '−30'], ['Sono <6h', '−20'], ['Água <50% (dia encerrado)', '−10'], ['Proteína <70% (dia encerrado)', '−10'], ['Treino perdido', '−300'], ['Penalidade não cumprida', '−200']];
    sheet('<h3>Regras do Sistema</h3>' + R.map(([a, b]) => '<div class="xpl"><span>' + a + '</span><span class="hud ' + (b[0] === '−' ? 'bad' : 'ac') + '">' + b + '</span></div>').join('') +
      '<div class="tipb"><b>NÍVEIS</b>Nível n exige 1500 + 200×(n−1) XP. Você pode cair de nível, mas nunca de rank.</div>' +
      '<div class="tipb"><b>RANKS</b>E (1) · D (10) · C (20) · B (35) · A (50) · S (75), cada um com divisões III, II e I.</div>' +
      '<div class="tipb"><b>ZONA DE PENALIDADE</b>Faltou um treino programado? No dia seguinte aparece a missão de penalidade: cardio do dia + 15 min.</div>' +
      '<div class="tipb"><b>POÇÕES</b>2 por mês. Protegem a sequência e evitam o −300 de um treino perdido.</div>' +
      '<div class="tipb"><b>PROGRESSÃO</b>Dupla progressão: bateu o topo da faixa em todas as séries → o Sistema sugere +2–3% de carga.</div>');
  }
  function backup() {
    sheet('<h3>Backup e exportação</h3><p class="mut" style="font-size:12px;margin-top:4px">Os dados ficam salvos neste iPhone. Faça backup de vez em quando (a sincronização automática chega na v1.5).</p>' +
      '<button class="btn w" style="margin-top:12px" onclick="A.exportJSON()">' + ic('disk') + ' Baixar backup (.json)</button>' +
      '<button class="btn ghost w" style="margin-top:8px" onclick="A.exportCSV()">' + ic('chart') + ' Exportar treinos (.csv)</button>' +
      '<label class="btn ghost w" style="margin-top:8px">' + ic('folder') + ' Restaurar backup<input type="file" accept=".json,application/json" style="display:none" onchange="A.importJSON(this)"></label>' +
      '<button class="btn red w" style="margin-top:20px" onclick="A.reset()">Apagar todos os dados</button>');
  }
  function download(name, text, type) {
    const b = new Blob([text], { type }), u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 1000);
  }
  function exportJSON() { download('pbsystem-backup-' + P.today() + '.json', JSON.stringify(S()), 'application/json'); }
  function exportCSV() {
    const rows = [['data', 'treino', 'exercicio', 'serie', 'kg', 'reps']];
    S().sessions.forEach(s => s.ex.forEach(e => { let n = 0; e.log.forEach(l => { if (l.done && !l.warm) rows.push([s.date.split('-').reverse().join('/'), s.name, e.name, ++n, String(l.w).replace('.', ','), l.r]); }); }));
    download('pbsystem-treinos-' + P.today() + '.csv', rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\n'), 'text/csv');
  }
  function importJSON(inp) {
    const f = inp.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { const d = JSON.parse(rd.result); if (!d.v || !d.sessions) throw 0; P.S = P.migrate(Object.assign(P.defaults(), d)); P.save(); close(); lastC = null; commit(true); render(); toast('Backup restaurado.'); } catch (e) { toast('Arquivo inválido.', 'red'); } };
    rd.readAsText(f);
  }
  function reset() {
    if (!confirm('Apagar TODOS os dados do PB SYSTEM? Isso não pode ser desfeito.')) return;
    localStorage.removeItem(P.KEY); P.S = P.defaults(); P.save(); close(); lastC = null; commit(true); ui.tab = 'home'; render();
  }
  function quest(id) {
    if (id === 'treino') { const w = P.workoutFor(P.today()); if (w) start(w); return; }
    if (id === 'tt') { const d = P.day(P.today()); d.tt = !d.tt; commit(); render(); if (d.tt) toast('T marcado. Próxima dose: ' + fdate(P.addDays(P.today(), 15)) + '.'); return; }
    if (id === 'creatina') { const d = P.day(P.today()); d.creatina = !d.creatina; commit(); render(); if (d.creatina) toast('Creatina tomada. +1 na missão.'); return; }
    ui.logDay = P.today(); go('log');
  }

  // ---------- API global para onclick ----------
  window.A = {
    go, start, preview, quit, discard, finish, save: saveWorkout, tip, close, setv, check, addSet, delSet,
    timer: s => { audio(); startTimer(s); }, adj: adjTimer, skip: stopTimer,
    logDay: n => { const k = P.addDays(ui.logDay, n); if (k <= P.today()) { ui.logDay = k; render(); } },
    add, val, sleep, ready, tag, note, noteDraft, saveNote, diary, cardio, saveCardio, delCardio, potion, unpotion, measures, saveMeasures,
    calView: v => { ui.calView = v; render(); }, calMove: n => { const [y, m] = ui.calMonth.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); ui.calMonth = P.dk(d).slice(0, 7); render(); },
    calOpen: mk => { ui.calMonth = mk; ui.calView = 'mes'; render(); }, dayDetail,
    editDay: k => { close(); ui.logDay = k; go('log'); },
    deload, liftMedals, sleepHM, sysToggle: el => { ui.sysOpen = !ui.sysOpen; const w = el.parentNode; w.classList.toggle('open', ui.sysOpen); el.setAttribute('aria-expanded', ui.sysOpen); }, nutToggle: () => { ui.nutOpen = !ui.nutOpen; render(); }, season, collection, seasonReport, setFrame: id => { Z.ensure().frame = id || null; P.save(); render(); collection(); }, setEmblem: id => { Z.ensure().emblem = id || null; P.save(); render(); collection(); },
    phase, phaseSet, phaseAuto, phaseUndo, phaseDismiss, settings, saveSettings, setAvatar, delAvatar, loads, setLoad, reminders, addRem, delRem, bell, rules, backup, exportJSON, exportCSV, importJSON, reset, quest,
    toastInfo: t => toast(t, '', '[INFO]'),
    account, doAuth, signOut: () => { if (confirm('Sair da conta? Os dados continuam neste aparelho.')) { CL.signOut(); close(); render(); } }, syncNow: () => sync(true),
    shortcut, newToken, copy: (id) => { const el = $('#' + id); navigator.clipboard.writeText(el.value || el.textContent).then(() => toast('Copiado!')); },
    chat, sendChat, meal, mealPhoto, analyzeMeal, saveMeal, delMeal, mealEdit,
    medal, titles, auras, chests, openChest, exam, startExam, report,
    setTitle: id => { S().title = id; P.save(); close(); render(); },
    setAura: id => { S().aura = id; P.save(); applyAura(); auras(); render(); },
    weekMove: n => { ui.calWeek = P.addDays(ui.calWeek, n); render(); },
    evoEx: id => { ui.evoEx = id; render(); }
  };

  // ---------- v1.5: sistema ----------
  function titleName(c) { const t = Y.titles(c).find(x => x.id === S().title && x.ok); return t ? t.name : 'Caçador Desperto'; }
  function auraColor() { const a = Y.AURAS[S().aura] || Y.AURAS.azul; return a.c; }
  function applyAura() { document.documentElement.style.setProperty('--aura', auraColor()); }
  function activeExam(c) { for (const L of Y.LET) { const e = Y.examProgress(L, c.prs); if (e && e.active) return e; } return null; }
  function examBanner(c) {
    const e = activeExam(c); if (!e) return '';
    const left = Math.round((P.parse(e.end) - P.parse(P.today())) / 864e5) + 1;
    return '<div class="sys gold" onclick="A.exam(\'' + e.L + '\')"><b>[EXAME RANK ' + e.L + ' EM ANDAMENTO]</b>' + left + ' dia(s) restantes · ' + Object.keys(e.req).filter(f => e.req[f] && e.cur[f] >= e.req[f]).length + '/' + Object.keys(e.req).filter(f => e.req[f]).length + ' requisitos ›</div>';
  }
  function sideCard(c) {
    const ws = P.weekStart(P.today()), ms = Y.sideState(ws, c);
    return '<div class="sec">Missões secundárias <small>semana · +150 XP cada</small></div><div class="card" style="margin-top:0">' +
      ms.map(m => '<div class="q ' + (m.done ? 'ok' : '') + '"><div class="ck">' + (m.done ? '✓' : '') + '</div><span class="lbl" style="font-size:13px">' + esc(m.txt) + '</span><em>' + m.cur + '/' + m.need + '</em></div>').join('') + '</div>';
  }
  function medalGrid(c, lift, title, all) {
    let ms = c.medals.map((m, i) => Object.assign({ i }, m)).filter(m => !!m.lift === lift);
    const head = '<div class="sec">' + title + ' <small>' + ms.filter(m => m.tier >= 0).length + '/' + ms.length + '</small></div>';
    if (lift && !all) { // prévia: as 3 mais avançadas (nível, depois progresso pro próximo) + botão para ver todas
      const prog = m => m.tier + (m.next ? Math.min(1, m.cur / m.next) : 1);
      ms = [...ms].sort((a, b) => prog(b) - prog(a)).slice(0, 3);
      return head + '<div class="medals sm">' + ms.map(medalBtn(lift)).join('') + '<button class="medal more" onclick="A.liftMedals()"><span>+</span><small>Ver todas</small></button></div>';
    }
    return head + '<div class="medals">' + ms.map(medalBtn(lift)).join('') + '</div>';
  }
  const medalBtn = lift => m => '<button class="medal' + (m.tier < 0 ? ' off' : '') + '" style="--mc:' + (m.tier >= 0 ? Y.TCOL[m.tier] : 'var(--line)') + '" onclick="A.medal(' + m.i + ')"><span>' + icE(m.icon) + '</span><small>' + (lift ? esc(D.EX[m.ex].name.split(' ').slice(0, 2).join(' ')) : m.tier >= 0 ? Y.TIERS[m.tier] : '—') + '</small></button>';
  function liftMedals() { sheet('<h3>Medalhas de força</h3><p class="mut" style="font-size:12px;margin-top:4px">Uma por exercício, pelo 1RM estimado. Toque para ver as metas.</p>' + medalGrid(lastC || P.compute(), true, 'Todas', true)); }
  function medal(i) {
    const m = lastC.medals[i];
    sheet('<div class="center"><div class="medal big" style="--mc:' + (m.tier >= 0 ? Y.TCOL[m.tier] : 'var(--line)') + '"><span>' + icE(m.icon) + '</span></div><h3 style="margin-top:10px">' + esc(m.name) + '</h3><div class="hud ' + (m.tier >= 0 ? 'gold' : 'mut') + '">' + (m.tier >= 0 ? Y.TIERS[m.tier].toUpperCase() : 'BLOQUEADA') + '</div></div>' +
      '<div class="tipb"><b>PROGRESSO</b>' + fmtK(m.cur) + m.u + (m.next ? ' / ' + fmtK(m.next) + m.u + ' para ' + Y.TIERS[m.tier + 1] : ' — nível máximo!') + '</div>' +
      (m.next ? '<div class="bar" style="margin-top:6px"><i style="width:' + Math.min(100, m.cur / m.next * 100) + '%"></i></div>' : '') +
      m.th.map((t, j) => '<div class="xpl"><span style="color:' + Y.TCOL[j] + '">' + Y.TIERS[j] + ' · ' + fmtK(t) + m.u + '</span><span class="hud ' + (m.dates[j] ? 'ac' : 'mut') + '">' + (m.dates[j] ? '✓ ' + fdate(m.dates[j]) : '+' + (m.xp || Y.TXP)[j] + ' XP') + '</span></div>').join('') +
      (m.lift ? '<div class="tipb"><b>COMO FUNCIONA</b>As metas partem da sua carga inicial nesse exercício (1RM estimado ' + fmt(m.base) + ' kg): +10%, +25%, +50% e +75%.</div>' : '') +
      (m.title ? '<div class="tipb"><b>TÍTULO (OURO)</b>' + esc(m.title) + '</div>' : ''));
  }
  function titles() {
    const ts = Y.titles(lastC);
    sheet('<h3>Títulos</h3><p class="mut" style="font-size:12px;margin-top:4px">Aparece embaixo do seu nome.</p>' + ts.map(t => '<button class="menu-i" ' + (t.ok ? 'onclick="A.setTitle(\'' + t.id + '\')"' : 'style="opacity:.4"') + '><span>' + (S().title === t.id ? ic('checkc') : t.ok ? ic('tag') : ic('lock')) + '</span><span>' + esc(t.name) + '<br><small class="mut">' + esc(t.how) + '</small></span><span></span></button>').join(''));
  }
  function auras() {
    const as = Y.auraList(lastC);
    sheet('<h3>Auras do PB</h3><p class="mut" style="font-size:12px;margin-top:4px">Liberadas em baús de nível e promoções de rank.</p><div class="auras">' + as.map(a => '<button class="aura' + (a.ok ? '' : ' off') + (S().aura === a.id ? ' on' : '') + '" ' + (a.ok ? 'onclick="A.setAura(\'' + a.id + '\')"' : '') + '><i style="background:' + a.c + ';box-shadow:0 0 16px ' + a.c + '"></i><b>' + esc(a.name) + '</b><small>' + (a.ok ? 'liberada' : ic('lock') + ' ' + a.how) + '</small></button>').join('') + '</div><p class="mut center" style="font-size:11px;margin-top:12px">Skins (roupas novas pro PB) chegam numa próxima atualização.</p>');
  }
  function chests() {
    const pend = Y.pendingChests(), opened = Object.keys(S().chests).map(Number).sort((a, b) => b - a);
    sheet('<h3>Baús de nível</h3><p class="mut" style="font-size:12px;margin-top:4px">Cada nível novo libera um baú. A cada 5 níveis, um Baú Raro.</p>' +
      (pend.length ? '<div class="chests">' + pend.map(l => '<button class="chest' + (l % 5 === 0 ? ' rare' : '') + '" onclick="A.openChest(' + l + ')"><span>' + ic('gift') + '</span><b>Nível ' + l + '</b><small>' + (l % 5 === 0 ? 'RARO' : 'toque p/ abrir') + '</small></button>').join('') + '</div>' : '<div class="empty">Nenhum baú fechado. Suba de nível para ganhar mais.</div>') +
      (opened.length ? '<div class="sec">Abertos</div>' + opened.map(l => '<div class="xpl"><span>Nível ' + l + '</span><span class="hud">' + rewardTxt(S().chests[l]) + '</span></div>').join('') : ''));
  }
  const rewardTxt = r => r.type === 'xp' ? '+' + r.n + ' XP' : r.type === 'potion' ? '+' + r.n + ' Poção' + (r.n > 1 ? 'ões' : '') : 'Aura ' + Y.AURAS[r.id].name;
  function openChest(l) {
    const r = Y.openChest(l); if (!r) return;
    commit(true); render();
    sheet('<div class="center chestopen"><div class="burst">' + (r.type === 'aura' ? '<i style="background:' + Y.AURAS[r.id].c + ';box-shadow:0 0 40px ' + Y.AURAS[r.id].c + '"></i>' : r.type === 'potion' ? ic('flask') : ic('spark')) + '</div><div class="hud ac">[BAÚ DO NÍVEL ' + l + ']</div><h3 style="font-size:24px;margin:6px 0">' + rewardTxt(r) + '</h3><p class="mut" style="font-size:13px">' + (r.type === 'aura' ? 'Nova aura liberada! Equipe na aba PB.' : r.type === 'potion' ? 'Guardada no seu inventário de Poções.' : 'XP adicionado ao seu total.') + '</p>' +
      '<button class="btn w" style="margin-top:16px" onclick="' + (Y.pendingChests().length ? 'A.chests()' : 'A.close()') + '">' + (Y.pendingChests().length ? 'Próximo baú' : 'Continuar') + '</button></div>');
    audio(); beep();
  }
  function exam(L) {
    const c = lastC, e = Y.examProgress(L, c.prs), req = Y.EXAMS[L];
    const rows = f => '<div class="xpl"><span>' + Y.EXLBL[f] + '</span><span class="hud ' + (e && e.cur[f] >= req[f] ? 'ok' : '') + '">' + (e ? Math.min(e.cur[f], req[f]) : 0) + ' / ' + req[f] + '</span></div>';
    let st = '';
    if (!e) st = '<p class="mut" style="font-size:13px;margin:10px 0">Você tem 7 dias pra cumprir todos os requisitos. Comece quando estiver pronto — de preferência numa semana sem deload.</p><button class="btn w" onclick="A.startExam(\'' + L + '\')">Iniciar Exame</button>';
    else if (e.passed) st = '<div class="sys"><b>[APROVADO]</b>Exame concluído em ' + fdate(e.passed) + '. +500 XP.</div>';
    else if (e.failed) st = '<div class="sys red"><b>[REPROVADO]</b>O prazo acabou em ' + fdate(e.end) + '. Você pode tentar de novo.</div><button class="btn w" style="margin-top:10px" onclick="A.startExam(\'' + L + '\')">Tentar de novo</button>';
    else st = '<div class="sys gold"><b>[EM ANDAMENTO]</b>' + fdate(e.start) + ' → ' + fdate(e.end) + '</div>';
    sheet('<div class="hud gold">[EXAME DE RANK]</div><h3>Promoção ao Rank ' + L + '</h3><p class="mut" style="font-size:12px;margin-top:4px">Sem passar no exame você fica travado no rank atual (divisão I), mesmo subindo de nível. Aprovação: +500 XP e nova aura.</p>' +
      '<div class="card">' + Object.keys(req).filter(f => req[f]).map(rows).join('') + '</div>' + st);
  }
  function startExam(L) { S().exams[L] = { start: P.today() }; commit(true); render(); exam(L); toast('Exame de Rank ' + L + ' iniciado. 7 dias. Boa sorte, Caçador.', 'gold', '[EXAME]'); }

  // ---------- Agenda: semana ----------
  function calWeek() {
    ui.calWeek = ui.calWeek || P.weekStart(P.today());
    const ws = ui.calWeek, c = lastC;
    let out = '<div class="datebar" style="margin-top:12px"><button onclick="A.weekMove(-7)">‹</button><b>' + fdate(ws) + ' – ' + fdate(P.addDays(ws, 6)) + '</b><button onclick="A.weekMove(7)">›</button></div>';
    for (let i = 0; i < 7; i++) {
      const k = P.addDays(ws, i), w = P.workoutFor(k), st = P.dayStatus(k), m = P.mission(k), ss = P.sessionsOn(k);
      const xp = c.log.filter(x => x.k === k).reduce((a, x) => a + x.xp, 0);
      out += '<div class="card wkday ' + st + '" onclick="A.dayDetail(\'' + k + '\')"><div class="row"><div class="grow"><b>' + fdate(k) + '</b> <span class="mut" style="font-size:12px">' + (w ? D.WORKOUTS[w].name : 'Descanso') + '</span></div>' + (k <= P.today() && k >= S().profile.startDate ? '<span class="hud ' + (xp >= 0 ? 'ac' : 'bad') + '">' + (xp >= 0 ? '+' : '') + xp + ' XP</span>' : '') + '</div>' +
        (k <= P.today() && k >= S().profile.startDate ? '<div class="mini">' + m.items.map(it => '<span class="' + (it.ok ? 'ok' : '') + '">' + ({ treino: ic('swords'), cardio: ic('run'), agua: ic('drop'), proteina: ic('steak'), creatina: ic('pill'), tt: ic('syringe'), sono: ic('moon') })[it.id] + '</span>').join('') + (ss.length ? '<span class="mut" style="font-size:11px;margin-left:auto">' + fmtK(Math.round(ss.reduce((a, s) => a + Y.sessVol(s), 0))) + ' kg vol.</span>' : '') + '</div>' : '') + '</div>';
    }
    return out + '<button class="btn ghost w" style="margin-top:12px" onclick="A.report(\'' + ws + '\')">' + ic('chart') + ' Relatório desta semana</button>';
  }

  // ---------- Agenda: evolução (gráficos) ----------
  function lineChart(pts, unit, color, inv) {
    if (pts.length < 2) return '<div class="empty">' + (pts.length ? 'Registre mais um dia pra ver o gráfico.' : 'Sem dados ainda.') + '</div>';
    const W = 320, H = 120, pad = 6, ys = pts.map(p => p.y), mn = Math.min(...ys), mx = Math.max(...ys), rg = (mx - mn) || 1;
    const X = i => pad + i * (W - 2 * pad) / (pts.length - 1), Yv = y => H - pad - (y - mn) / rg * (H - 2 * pad - 14);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yv(p.y).toFixed(1)).join(' ');
    const diff = ys[ys.length - 1] - ys[0];
    return '<div class="row" style="justify-content:space-between;font-size:12px"><span class="mut">' + fdate(pts[0].k) + '</span><b class="hud ' + (diff >= 0 ? 'ok' : 'bad') + '">' + (diff >= 0 ? '+' : '') + fmt(diff) + unit + '</b><span class="mut">' + fdate(pts[pts.length - 1].k) + '</span></div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart"><defs><linearGradient id="g' + color.slice(1) + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".35"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + ' L' + X(pts.length - 1) + ' ' + H + ' L' + X(0) + ' ' + H + 'Z" fill="url(#g' + color.slice(1) + ')"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      pts.map((p, i) => i === pts.length - 1 ? '<circle cx="' + X(i) + '" cy="' + Yv(p.y) + '" r="4" fill="' + color + '"/><text x="' + Math.min(X(i), W - 30) + '" y="' + (Yv(p.y) - 8) + '" fill="#fff" font-size="11" text-anchor="middle">' + fmt(p.y) + '</text>' : '').join('') + '</svg>';
  }
  function barChart(vals, color) {
    const W = 320, H = 110, mx = Math.max(...vals.map(v => v.y), 1), bw = W / vals.length;
    return '<svg viewBox="0 0 ' + W + ' ' + (H + 14) + '" class="chart">' + vals.map((v, i) => { const h = Math.max(2, v.y / mx * (H - 16)); return '<rect x="' + (i * bw + 3) + '" y="' + (H - h) + '" width="' + (bw - 6) + '" height="' + h + '" rx="4" fill="' + (v.y < 0 ? 'var(--bad)' : color) + '" opacity="' + (i === vals.length - 1 ? 1 : .7) + '"/><text x="' + (i * bw + bw / 2) + '" y="' + (H + 12) + '" fill="#8d97b0" font-size="9" text-anchor="middle">' + v.l + '</text>'; }).join('') + '</svg>';
  }
  function evolution() {
    const days = Object.keys(S().days).sort();
    const peso = days.filter(k => S().days[k].weight).map(k => ({ k, y: S().days[k].weight }));
    const cint = days.filter(k => S().days[k].waist).map(k => ({ k, y: S().days[k].waist }));
    const exIds = [...new Set(S().sessions.flatMap(s => s.ex.map(e => e.id)))];
    ui.evoEx = ui.evoEx && exIds.includes(ui.evoEx) ? ui.evoEx : (exIds.includes('supino_reto') ? 'supino_reto' : exIds[0]);
    const e1 = ui.evoEx ? P.history(ui.evoEx).reverse().map(h => ({ k: h.date, y: Math.round(Math.max(...h.sets.map(s => P.e1rm(s.w, s.r))) * 10) / 10 })) : [];
    const weeks = []; let ws = P.weekStart(P.today());
    for (let i = 7; i >= 0; i--) weeks.push(P.addDays(ws, -7 * i));
    const wl = w => { const d = P.parse(w); return d.getDate() + '/' + (d.getMonth() + 1); };
    const vol = weeks.map(w => ({ l: wl(w), y: S().sessions.filter(s => s.date >= w && s.date <= P.addDays(w, 6)).reduce((a, s) => a + Y.sessVol(s), 0) }));
    const xp = weeks.map(w => ({ l: wl(w), y: lastC.log.filter(x => x.k >= w && x.k <= P.addDays(w, 6)).reduce((a, x) => a + x.xp, 0) }));
    return '<div class="sec">Força · 1RM estimado</div><div class="card" style="margin-top:0"><select class="in" style="padding:8px;font-size:14px;margin-bottom:8px" onchange="A.evoEx(this.value)">' + exIds.map(id => '<option value="' + id + '"' + (id === ui.evoEx ? ' selected' : '') + '>' + esc(D.EX[id] ? D.EX[id].name : id) + '</option>').join('') + '</select>' + lineChart(e1, ' kg', '#3d8bff') + '</div>' +
      '<div class="sec">Peso corporal</div><div class="card" style="margin-top:0">' + lineChart(peso, ' kg', '#35d07f') + '</div>' +
      '<div class="sec">Cintura</div><div class="card" style="margin-top:0">' + lineChart(cint, ' cm', '#ffb547', true) + '</div>' +
      '<div class="sec">Volume semanal <small>kg</small></div><div class="card" style="margin-top:0">' + barChart(vol, '#3d8bff') + '</div>' +
      '<div class="sec">XP semanal</div><div class="card" style="margin-top:0">' + barChart(xp, '#a98bff') + '</div>';
  }

  // ---------- relatório semanal ----------
  function report(ws) {
    ws = ws || P.addDays(P.weekStart(P.today()), -7);
    const c = lastC, a = Y.weekStats(ws, c), b = Y.weekStats(P.addDays(ws, -7), c);
    const cmp = (x, y, u, inv) => { if (!y) return ''; const d = x - y; if (!d) return ' <small class="mut">=</small>'; const good = inv ? d < 0 : d > 0; return ' <small class="' + (good ? 'ok' : 'bad') + '">' + (d > 0 ? '▲' : '▼') + fmtK(Math.abs(d)) + (u || '') + '</small>'; };
    const grade = a.prog ? (a.treinos / a.prog * 50 + Math.min(1, a.cardio / 150) * 15 + Math.min(1, a.sono / 8) * 15 + (a.agua + a.prot) / 14 * 20) : 0;
    const G = grade >= 90 ? 'S' : grade >= 75 ? 'A' : grade >= 60 ? 'B' : grade >= 45 ? 'C' : grade >= 30 ? 'D' : 'E';
    const msg = { S: 'Semana lendária. O PB está impressionado.', A: 'Semana forte! Pequenos ajustes e você chega no S.', B: 'Boa semana. Dá pra apertar mais no cardio/sono/dieta.', C: 'Semana mediana. Foque em não faltar e bater água e proteína.', D: 'Semana fraca. Bora reagir — uma dungeon de cada vez.', E: 'O Sistema detectou abandono. Volte, Caçador.' }[G];
    sheet('<div class="hud ac">[RELATÓRIO SEMANAL]</div><h3>' + fdate(ws) + ' – ' + fdate(P.addDays(ws, 6)) + '</h3>' +
      '<div class="grade g' + G + '"><b>' + G + '</b><span>' + msg + '</span></div>' +
      '<div class="xpl"><span>' + ic('swords') + ' Treinos</span><span class="hud">' + a.treinos + '/' + a.prog + cmp(a.treinos, b.treinos) + '</span></div>' +
      '<div class="xpl"><span>' + ic('checkc') + ' Dungeons completas</span><span class="hud">' + a.completos + '</span></div>' +
      '<div class="xpl"><span>' + ic('dumbbell') + ' Volume</span><span class="hud">' + fmtK(Math.round(a.vol)) + ' kg' + cmp(Math.round(a.vol), Math.round(b.vol), ' kg') + '</span></div>' +
      '<div class="xpl"><span>' + ic('trophy') + ' Recordes</span><span class="hud">' + a.prs.length + '</span></div>' +
      '<div class="xpl"><span>' + ic('run') + ' Cardio</span><span class="hud">' + a.cardio + ' min' + cmp(a.cardio, b.cardio) + '</span></div>' +
      '<div class="xpl"><span>' + ic('moon') + ' Sono médio</span><span class="hud">' + (a.sono ? P.fmtH(a.sono) : '—') + '</span></div>' +
      '<div class="xpl"><span>' + ic('drop') + ' Dias com meta de água</span><span class="hud">' + a.agua + '/7</span></div>' +
      '<div class="xpl"><span>' + ic('steak') + ' Dias com meta de proteína</span><span class="hud">' + a.prot + '/7</span></div>' +
      (a.peso ? '<div class="xpl"><span>' + ic('scale') + ' Peso</span><span class="hud">' + fmt(a.peso) + ' kg' + (b.peso ? cmp(a.peso, b.peso, 'kg') : '') + '</span></div>' : '') +
      (a.faltas ? '<div class="xpl"><span>' + ic('xc') + ' Treinos perdidos</span><span class="hud bad">' + a.faltas + '</span></div>' : '') +
      '<div class="xpl"><span><b>XP da semana</b></span><span class="hud ' + (a.xp >= 0 ? 'ac' : 'bad') + '">' + (a.xp >= 0 ? '+' : '') + a.xp + cmp(a.xp, b.xp) + '</span></div>' +
      (a.prs.length ? '<div class="tipb"><b>RECORDES</b>' + esc([...new Set(a.prs.map(p => p.name))].join(', ')) + '</div>' : '') +
      '<div class="row" style="margin-top:14px;gap:8px"><button class="btn ghost grow" onclick="A.report(\'' + P.addDays(ws, -7) + '\')">‹ Anterior</button>' + (P.addDays(ws, 7) <= P.today() ? '<button class="btn ghost grow" onclick="A.report(\'' + P.addDays(ws, 7) + '\')">Próxima ›</button>' : '') + '</div>');
  }

  // ---------- nuvem: conta e sincronização ----------
  let pushT = null, applying = false, syncing = false;
  const origSave = P.save;
  P.save = function () { origSave(); if (!applying && CL.user) { CL.markDirty(); clearTimeout(pushT); pushT = setTimeout(() => sync(), 4000); } };
  function adopt(data) { applying = true; P.S = P.migrate(Object.assign(P.defaults(), data)); Y.ensure(); F.ensure(); Z.ensure(); origSave(); applying = false; lastC = null; lastC = P.compute(); applyAura(); }
  async function sync(manual) {
    if (!CL.user || syncing || !navigator.onLine) { if (manual && !navigator.onLine) toast('Sem internet.', 'red'); return; }
    syncing = true;
    try {
      const r = await CL.getRemote(), m = CL.meta;
      if (!r) await CL.push(S());
      else if (!m.remoteAt) {           // primeiro login neste aparelho
        const local = S().sessions.length + Object.keys(S().days).length;
        if (!local || confirm('Encontrei seus dados na nuvem (salvos em ' + new Date(r.updated_at).toLocaleString('pt-BR') + ').\n\nOK = usar os dados da NUVEM\nCancelar = manter os dados DESTE aparelho')) { adopt(r.data); m.remoteAt = r.updated_at; m.dirty = false; m.lastSync = Date.now(); localStorage.setItem('pb-sync', JSON.stringify(m)); if (!S().active) render(); }
        else await CL.push(S());
      } else if (r.updated_at > m.remoteAt && (!m.dirty || r.updated_at > m.localAt)) { adopt(r.data); m.remoteAt = r.updated_at; m.dirty = false; m.lastSync = Date.now(); localStorage.setItem('pb-sync', JSON.stringify(m)); if (!S().active) render(); }
      else if (m.dirty) await CL.push(S());
      else { m.lastSync = Date.now(); localStorage.setItem('pb-sync', JSON.stringify(m)); }
      await pullInbox();
      if (manual) toast('Sincronizado ' + ic('cloud'));
    } catch (e) { if (manual || e.status === 401) toast('Sincronização: ' + CL.ptErr(e.message), 'red'); }
    syncing = false;
  }
  async function pullInbox() {
    const items = await CL.inbox(); if (!items.length) return;
    const got = [];
    items.forEach(it => {
      const p = it.payload, d = P.day(p.date);
      if (p.sleep_h) { d.sleep = Object.assign({ q: p.sleep_q || (d.sleep && d.sleep.q) || 3 }, d.sleep || {}, { h: Math.round(p.sleep_h * 100) / 100 }); got.push('sono ' + P.fmtH(p.sleep_h)); }
      if (p.steps) { d.steps = Math.round(p.steps); got.push(d.steps + ' passos'); }
      if (p.kcal) { d.kcalBurn = Math.round(p.kcal); got.push(d.kcalBurn + ' kcal gastas'); }
      if (p.hr_rest) d.hr = Math.round(p.hr_rest);
      if (p.weight) { d.weight = p.weight; got.push(fmt(p.weight) + ' kg'); }
      if (p.water_ml) { d.water = (d.water || 0) + Math.round(p.water_ml); got.push('+' + Math.round(p.water_ml) + ' ml de água'); }
      if (p.cardio_min) { (d.cardio = d.cardio || []).push({ type: p.cardio_type || 'Band', min: Math.round(p.cardio_min) }); got.push(Math.round(p.cardio_min) + ' min de cardio'); }
    });
    commit(); await CL.consume(items.map(i => i.id));
    if (!S().active) render();
    toast('Recebido: ' + [...new Set(got)].join(', '), '', '[BAND]');
  }
  function account() {
    if (CL.user) {
      const m = CL.meta;
      sheet('<h3>' + ic('cloud') + ' Conta</h3><div class="card"><div class="mut" style="font-size:12px">Conectado como</div><b>' + esc(CL.user.email) + '</b><div class="mut" style="font-size:12px;margin-top:8px">Última sincronização: ' + (m.lastSync ? new Date(m.lastSync).toLocaleString('pt-BR') : '—') + (m.dirty ? ' · <span class="gold">alterações pendentes</span>' : '') + '</div></div>' +
        '<p class="mut" style="font-size:12px;margin-top:10px">Seus dados sincronizam sozinhos quando você abre o app e alguns segundos depois de cada registro.</p>' +
        '<button class="btn w" style="margin-top:12px" onclick="A.syncNow()">Sincronizar agora</button><button class="btn ghost w" style="margin-top:8px" onclick="A.signOut()">Sair da conta</button>');
    } else {
      sheet('<h3>' + ic('cloud') + ' Conta e sincronização</h3><p class="mut" style="font-size:12px;margin-top:4px">Crie sua conta uma vez. Depois disso seus dados ficam salvos na nuvem (e voltam se você trocar de iPhone), e a IA do PB e o Atalho da band passam a funcionar.</p>' +
        '<label class="lb">E-mail</label><input class="in" id="au_e" type="email" autocomplete="username" placeholder="voce@email.com">' +
        '<label class="lb">Senha (mín. 8 caracteres)</label><input class="in" id="au_p" type="password" autocomplete="current-password">' +
        '<div id="au_msg" class="mut" style="font-size:12px;margin-top:8px"></div>' +
        '<button class="btn w" style="margin-top:12px" onclick="A.doAuth(\'up\')">Criar conta</button><button class="btn ghost w" style="margin-top:8px" onclick="A.doAuth(\'in\')">Já tenho conta · Entrar</button>');
    }
  }
  async function doAuth(kind) {
    const e = $('#au_e').value.trim(), pw = $('#au_p').value, msg = $('#au_msg');
    if (!e || pw.length < 8) { msg.innerHTML = '<span class="bad">Preencha o e-mail e uma senha de 8+ caracteres.</span>'; return; }
    msg.textContent = 'Conectando ao Sistema…';
    try { if (kind === 'up') await CL.signUp(e, pw); else await CL.signIn(e, pw); close(); toast('Conta conectada. Bem-vindo, Caçador.', 'gold', '[SISTEMA]'); await sync(true); render(); }
    catch (err) { msg.innerHTML = '<span class="bad">' + esc(CL.ptErr(err.message)) + '</span>'; }
  }
  function shortcut() {
    if (!CL.user) { toast('Crie sua conta primeiro (Conta e sincronização).', 'red'); return account(); }
    const tk = localStorage.getItem('pb-shortcut-token');
    sheet('<h3>' + ic('watch') + ' Atalho do iPhone</h3><p class="mut" style="font-size:12px;margin-top:4px">O Atalho lê sono, passos e calorias do app Saúde (que recebe os dados do Huawei Health) e manda pro PB SYSTEM. Também serve pra registrar água pela Siri.</p>' +
      (tk ? '<label class="lb">Endereço (URL)</label><div class="row"><input class="in" id="sc_url" readonly value="' + CL.ingestUrl + '"><button class="chip" onclick="A.copy(\'sc_url\')">Copiar</button></div>' +
        '<label class="lb">Seu código do Atalho (secreto)</label><div class="row"><input class="in" id="sc_tk" readonly value="' + esc(tk) + '"><button class="chip" onclick="A.copy(\'sc_tk\')">Copiar</button></div>' +
        '<p class="mut" style="font-size:11px;margin-top:8px">Esse código só permite ADICIONAR dados (não lê nada). Se vazar, gere outro.</p>' +
        '<button class="btn ghost w" style="margin-top:10px" onclick="A.newToken()">Gerar novo código</button>'
        : '<button class="btn w" style="margin-top:14px" onclick="A.newToken()">Gerar código do Atalho</button>') +
      '<p class="mut center" style="font-size:12px;margin-top:14px">O passo a passo pra montar o Atalho está na conversa com o Claude.</p>');
  }
  async function newToken() {
    try { const t = await CL.newShortcutToken(); localStorage.setItem('pb-shortcut-token', t); shortcut(); toast('Código gerado.'); }
    catch (e) { toast(CL.ptErr(e.message), 'red'); }
  }

  // ---------- IA do PB: chat ----------
  function aiContext() {
    const c = lastC, k = P.today(), st = S(), w = P.workoutFor(k), a = P.attrs();
    const last = [...st.sessions].slice(-6).map(s => s.date + ' ' + s.name + ': ' + s.ex.map(e => { const l = e.log.filter(x => x.done && !x.warm); return l.length ? e.name + ' ' + l.map(x => fmt(x.w) + 'x' + x.r).join('/') : ''; }).filter(Boolean).join('; ')).join('\n');
    let sl = []; for (let i = 0; i < 7; i++) { const d = P.peekDay(P.addDays(k, -i)); if (d.sleep && d.sleep.h) sl.push(+d.sleep.h); }
    const wts = Object.keys(st.days).sort().filter(x => st.days[x].weight).slice(-4).map(x => x.split('-').reverse().join('/') + ': ' + fmt(st.days[x].weight) + ' kg').join(', ');
    return ['Caçador: ' + st.profile.name + ' · homem · ' + st.profile.height + ' cm · ' + st.profile.weight + ' kg · treina há 2 anos, 5x/semana à noite, academia completa.',
      'Objetivos: ganhar massa (meta 85 kg), barriga definida. Prioridades: peito e braços. Fase atual: ' + F.label() + ' (há ' + F.weeksIn() + ' semanas), meta ' + st.settings.kcal + ' kcal.',
      'Metas diárias: água ' + st.settings.water + ' ml, proteína ' + st.settings.protein + ' g, ~' + st.settings.kcal + ' kcal, cardio ' + st.settings.cardio + ' min em dia de treino.',
      'Divisão: Seg PUSH, Ter PULL, Qua LEGS, Qui descanso, Sex UPPER, Sáb LOWER, Dom descanso. Progressão dupla; deload a cada 6–8 semanas.' + (P.isDeload(k) ? ' Semana atual: DELOAD.' : ''),
      'Hoje (' + k + '): ' + (w ? 'dia de ' + D.WORKOUTS[w].name + (P.trainedOn(k) ? ' (já treinou)' : ' (ainda não treinou)') : 'descanso') + '. Água ' + P.water(k) + ' ml, proteína ' + P.protein(k) + ' g, kcal registradas ' + P.kcal(k) + ', cardio ' + P.cardioMin(k) + ' min.',
      (Z.current() ? seasonCtx() : 'Temporada 1 começa em ' + Z.startOf(1) + '.') + '\n' +
      'Missão diária: ' + P.mission(k).items.map(i => i.label + (i.ok ? ' ✓' : ' ✗')).join(', '),
      'Nível ' + c.level + ' (' + c.rank.label + '), XP total ' + c.total + ', faltam ' + (c.need - c.into) + ' XP pro próximo nível. Sequência: ' + P.streak() + ' treinos. Recordes: ' + c.prs.length + '.',
      'Atributos (0–100): ' + Object.keys(a).map(x => x + ' ' + a[x]).join(', '),
      'Sono médio 7 dias: ' + (sl.length ? P.fmtH(sl.reduce((x, y) => x + y, 0) / sl.length) : 'sem registro') + '. Pesos recentes: ' + (wts || 'sem registro') + '.',
      'Últimos treinos:\n' + (last || 'nenhum ainda')].join('\n');
  }
  let chatBusy = false;
  const bubble = m => '<div class="msg ' + m.role + '">' + esc(m.text).replace(/\n/g, '<br>') + '</div>';
  function chat() {
    if (!CL.user) { toast('Pra conversar com o PB, conecte sua conta primeiro.', 'red'); return account(); }
    const ms = S().chat || [];
    sheet('<div class="row"><div class="av sm"></div><div class="grow"><h3>PB</h3><div class="mut" style="font-size:11px">Dragão Sombra · seu companheiro</div></div></div>' +
      '<div class="chatbox" id="chatbox">' + (ms.length ? ms.map(bubble).join('') : '<div class="msg model">E aí, Caçador! ' + ic('dragon') + ' Pergunta qualquer coisa: treino, dieta, como bater a meta da semana… eu vejo seus dados do Sistema pra responder.</div>') +
      (chatBusy ? '<div class="msg model typing" id="typing">PB está pensando…</div>' : '') + '</div>' +
      '<div class="row" style="margin-top:10px"><input class="in" id="chat_in" placeholder="Fale com o PB…" enterkeyhint="send" onkeydown="if(event.key===\'Enter\')A.sendChat()"><button class="btn" id="chat_go" onclick="A.sendChat()"' + (chatBusy ? ' disabled style="opacity:.5"' : '') + '>➤</button></div>');
    const b = $('#chatbox'); b.scrollTop = b.scrollHeight;
  }
  async function sendChat() {
    const inp = $('#chat_in'), t = inp.value.trim(); if (!t || chatBusy) return;
    chatBusy = true;
    const um = { role: 'user', text: t };
    S().chat = (S().chat || []).concat(um).slice(-40); inp.value = '';
    const go = $('#chat_go'); if (go) { go.disabled = true; go.style.opacity = .5; }
    const b = $('#chatbox'); b.insertAdjacentHTML('beforeend', bubble(um) + '<div class="msg model typing" id="typing">PB está pensando…</div>'); b.scrollTop = b.scrollHeight;
    let reply = null, err = null;
    try {
      const r = await CL.ai({ mode: 'chat', messages: S().chat.slice(-16), context: aiContext() });
      if (r && r.text && r.text.trim()) reply = { role: 'model', text: r.text.trim() }; else err = 'resposta vazia';
    } catch (e) { err = e.message; }
    chatBusy = false;
    // o estado pode ter sido trocado pela sincronização enquanto esperava: garante a mensagem do usuário
    const ch = S().chat = S().chat || [];
    if (reply) { if (!ch.some(m => m.role === 'user' && m.text === t)) ch.push(um); ch.push(reply); S().chat = ch.slice(-40); P.save(); }
    else { const i = ch.lastIndexOf(um); if (i >= 0) ch.splice(i, 1); P.save(); toast(err === 'no_key' ? 'A chave do Gemini ainda não foi configurada.' : 'PB não respondeu: ' + CL.ptErr(err), 'red'); }
    const box = $('#chatbox'); if (!box) return;
    const ty = $('#typing'); if (ty) ty.remove();
    if (reply) box.insertAdjacentHTML('beforeend', bubble(reply));
    else { const last = box.lastElementChild; if (last && last.classList.contains('user')) last.remove(); const ci = $('#chat_in'); if (ci && !ci.value) ci.value = t; }
    box.scrollTop = box.scrollHeight;
    const g2 = $('#chat_go'); if (g2) { g2.disabled = false; g2.style.opacity = ''; }
  }

  // ---------- IA do PB: refeições ----------
  let mealDraft = null;
  function mealsCard(k) {
    const ms = P.meals(k), kc = P.kcal(k);
    return '<div class="card"><div class="row"><span style="font-size:22px">' + ic('plate') + '</span><div class="grow"><div class="mut" style="font-size:12px">Refeições</div><div class="big">' + kc + '<small class="mut" style="font-size:18px"> / ' + S().settings.kcal + ' kcal</small></div></div><button class="btn" onclick="A.meal()">+ Refeição</button></div>' +
      '<div class="bar" style="margin-top:8px"><i style="width:' + Math.min(100, kc / S().settings.kcal * 100) + '%"></i></div>' +
      ms.map((m, i) => '<div class="list-i"><span class="grow"><b>' + esc(m.name) + '</b><br><span class="mut" style="font-size:11px">' + (m.time || '') + ' · ' + Math.round(m.kcal) + ' kcal · P ' + Math.round(m.p) + 'g · C ' + Math.round(m.c || 0) + 'g · G ' + Math.round(m.f || 0) + 'g</span></span><button class="x" onclick="A.delMeal(' + i + ')">✕</button></div>').join('') +
      (P.peekDay(k).kcalBurn ? '<p class="mut" style="font-size:11px;margin-top:6px">' + ic('watch') + ' Gasto da band: ' + P.peekDay(k).kcalBurn + ' kcal</p>' : '') + '</div>';
  }
  function meal() {
    mealDraft = { img: null, text: '', res: null };
    sheet('<h3>' + ic('plate') + ' Nova refeição</h3><p class="mut" style="font-size:12px;margin-top:4px">Tire uma foto e/ou descreva. O PB estima calorias e macros com base na tabela TACO (é uma aproximação).</p>' +
      '<label class="btn ghost w" style="margin-top:12px">' + ic('cam') + ' Foto da refeição<input type="file" accept="image/*" capture="environment" style="display:none" onchange="A.mealPhoto(this)"></label><img id="ml_prev" class="mealprev" style="display:none">' +
      '<label class="lb">Descrição (ajuda muito: quantidades, preparo)</label><textarea class="in" id="ml_txt" rows="3" placeholder="Ex.: 4 colheres de arroz, 1 concha de feijão, 150 g de frango grelhado, salada"></textarea>' +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="btn grow" id="ml_go" onclick="A.analyzeMeal()">' + ic('dragon') + ' Analisar com o PB</button><button class="btn ghost" onclick="A.mealEdit()">Manual</button></div><div id="ml_res"></div>');
  }
  function mealPhoto(inp) {
    const f = inp.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const s = Math.min(1, 1024 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const du = cv.toDataURL('image/jpeg', 0.8); mealDraft.img = du.split(',')[1];
      const pv = $('#ml_prev'); pv.src = du; pv.style.display = 'block'; URL.revokeObjectURL(url);
    };
    img.src = url;
  }
  async function analyzeMeal() {
    if (!CL.user) { toast('Pra usar a IA, conecte sua conta primeiro.', 'red'); return; }
    const t = $('#ml_txt').value.trim();
    if (!mealDraft.img && !t) { toast('Mande uma foto ou uma descrição.', 'red'); return; }
    const go = $('#ml_go'); go.disabled = true; go.textContent = 'PB analisando…';
    try { const r = await CL.ai({ mode: 'meal', image: mealDraft.img, text: t }); mealDraft.res = r.result; mealDraft.text = t; mealEdit(r.result); }
    catch (e) { toast(e.message === 'no_key' ? 'A chave do Gemini ainda não foi configurada.' : 'PB não conseguiu analisar: ' + CL.ptErr(e.message), 'red'); go.disabled = false; go.innerHTML = ic('dragon') + ' Analisar com o PB'; }
  }
  function mealEdit(r) {
    const t = r && r.total || {}, items = r && r.itens || [];
    const name = items.length ? items.slice(0, 3).map(i => i.nome).join(', ') + (items.length > 3 ? '…' : '') : ($('#ml_txt') ? $('#ml_txt').value.trim().slice(0, 40) : '');
    const hh = new Date(); const time = String(hh.getHours()).padStart(2, '0') + ':' + String(hh.getMinutes()).padStart(2, '0');
    const f = (id, lb, v) => '<div class="grow"><label class="lb">' + lb + '</label><input class="in" id="' + id + '" inputmode="decimal" value="' + (v == null ? '' : Math.round(v)) + '"></div>';
    sheet('<h3>' + ic('plate') + ' Confirmar refeição</h3>' +
      (r ? '<div class="pbsay" style="margin-top:10px"><div class="av sm"></div><div><b>PB · confiança ' + esc(r.confianca || '—') + '</b>' + esc(r.comentario || '') + '</div></div>' +
        '<div class="card">' + items.map(i => '<div class="xpl"><span>' + esc(i.nome) + ' <small class="mut">' + Math.round(i.porcao_g || 0) + ' g</small></span><span class="hud" style="font-size:12px">' + Math.round(i.kcal || 0) + ' kcal · P' + Math.round(i.proteina_g || 0) + '</span></div>').join('') + '</div>' : '') +
      '<label class="lb">Nome</label><input class="in" id="ml_name" value="' + esc(name) + '" placeholder="Almoço">' +
      '<div class="row">' + f('ml_kcal', 'kcal', t.kcal) + f('ml_p', 'Proteína (g)', t.proteina_g) + '</div><div class="row">' + f('ml_c', 'Carbo (g)', t.carbo_g) + f('ml_f', 'Gordura (g)', t.gordura_g) + '</div>' +
      '<label class="lb">Horário</label><input class="in" id="ml_time" type="time" value="' + time + '">' +
      '<p class="mut" style="font-size:11px;margin-top:8px">Pode ajustar os números antes de salvar.</p><button class="btn w" style="margin-top:10px" onclick="A.saveMeal()">Salvar refeição</button>');
  }
  function saveMeal() {
    const v = id => num($('#' + id).value) || 0;
    const m = { name: $('#ml_name').value.trim() || 'Refeição', kcal: v('ml_kcal'), p: v('ml_p'), c: v('ml_c'), f: v('ml_f'), time: $('#ml_time').value, ai: !!(mealDraft && mealDraft.res) };
    const d = P.day(ui.logDay); (d.meals = d.meals || []).push(m);
    close(); commit(); render(); toast('Refeição salva: ' + Math.round(m.kcal) + ' kcal · ' + Math.round(m.p) + ' g de proteína');
  }
  function delMeal(i) { P.day(ui.logDay).meals.splice(i, 1); commit(); render(); }

  // ---------- boot ----------
  Z.tick();
  lastC = P.compute();
  if (Z.update(lastC).some(r => r.type === 'xp')) lastC = P.compute();
  if (lastC.level > S().seen.level) { S().seen.level = lastC.level; P.save(); }
  if ((lastC.rankIdx || 0) > (S().seen.rankBest || 0)) { S().seen.rankBest = lastC.rankIdx; P.save(); }
  if (lastC.level > (S().seen.levelMax || 1)) { S().seen.levelMax = lastC.level; P.save(); }
  document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => go(b.dataset.t)));
  render();
  if (S().active) wake();
  applyAura();
  Promise.resolve(sync()).catch(() => {}).then(phaseTick);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  (function autoReport() {
    const ws = P.weekStart(P.today()), prev = P.addDays(ws, -7);
    if (S().active || S().seen.report === ws || P.addDays(prev, 6) < S().profile.startDate) { if (!S().seen.report) { S().seen.report = ws; P.save(); } return; }
    S().seen.report = ws; P.save(); setTimeout(() => report(prev), 600);
  })();
  (function autoSeasonReport() {
    const m = Z.pendingReport(); if (m == null || S().active) return;
    Z.markReported(m); setTimeout(() => seasonReport(m), 900);
  })();
  // virada do dia com o app aberto
  let curDay = P.today();
  setInterval(() => { if (P.today() !== curDay) { curDay = P.today(); ui.logDay = curDay; Z.tick(); phaseTick(); commit(true); if (!S().active) render(); } }, 60000);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update(); }); }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !window.__pbReloaded) { window.__pbReloaded = true; location.reload(); } });
  }
})();
