// Temas prontos: um ponto de partida. Depois de escolher, dá para mexer em tudo.

export const PRESETS = [
  {
    id: 'padrao', name: 'Firefox padrão (escuro)', emoji: '🦊', desc: 'As cores originais do tema escuro, para começar do zero.',
    cfg: {},
  },
  {
    id: 'meianoite', name: 'Meia-noite', emoji: '🌌', desc: 'Azul profundo com destaque ciano e abas em pílula.',
    cfg: { frame: '#0b1020', toolbar: '#121a33', tabSelected: '#1f2b52', field: '#0b1020', popup: '#121a33', text: '#e6ecff', accent: '#4cc2ff', tabStyle: 'pill', tabRadius: 10, urlRadius: 10, buttonRadius: 8, menuRadius: 10, ntBg: 'gradient', ntColor: '#0b1020', ntColor2: '#1d2f6f', ntText: '#e6ecff', ntGreeting: 'Boa noite ✨' },
  },
  {
    id: 'cafe', name: 'Café', emoji: '☕', desc: 'Tons quentes de café com leite. Aconchegante para o dia todo.',
    cfg: { frame: '#2b1d14', toolbar: '#3a281c', tabSelected: '#5a3d2a', field: '#2b1d14', popup: '#3a281c', text: '#f3e6d8', accent: '#e0a060', tabStyle: 'boxed', tabRadius: 6, urlRadius: 14, buttonRadius: 6, menuRadius: 10, font: 'rounded', ntBg: 'gradient', ntColor: '#2b1d14', ntColor2: '#6b4226', ntText: '#f3e6d8', ntGreeting: 'Bom dia! ☕', ntTileRadius: 16 },
  },
  {
    id: 'floresta', name: 'Floresta', emoji: '🌲', desc: 'Verde musgo, calmo e discreto.',
    cfg: { frame: '#14201a', toolbar: '#1c2b23', tabSelected: '#2c4535', field: '#14201a', popup: '#1c2b23', text: '#e3f1e8', accent: '#7bd88f', tabStyle: 'underline', tabRadius: 4, urlRadius: 6, ntBg: 'color', ntColor: '#14201a', ntText: '#e3f1e8' },
  },
  {
    id: 'oled', name: 'Preto OLED', emoji: '⚫', desc: 'Preto absoluto, economiza bateria em telas OLED. Compacto e minimalista.',
    cfg: { frame: '#000000', toolbar: '#000000', tabSelected: '#1a1a1a', field: '#111111', popup: '#0a0a0a', text: '#e8e8e8', accent: '#ffffff', tabStyle: 'underline', tabRadius: 0, urlRadius: 0, buttonRadius: 0, menuRadius: 0, density: 'compact', closeButtons: 'hover', hideFirefoxView: true, hideListAll: true, ntBg: 'color', ntColor: '#000000', ntText: '#e8e8e8', ntShortcutRows: 0, ntHideLogo: true },
  },
  {
    id: 'sakura', name: 'Sakura (claro)', emoji: '🌸', desc: 'Claro e rosado, com cantos bem arredondados.',
    cfg: { frame: '#f6e6ec', toolbar: '#fff5f8', tabSelected: '#ffffff', field: '#ffffff', popup: '#fff5f8', text: '#3d2430', accent: '#e05d8c', tabStyle: 'pill', tabRadius: 14, urlRadius: 18, buttonRadius: 14, menuRadius: 14, font: 'rounded', ntBg: 'gradient', ntColor: '#ffe3ec', ntColor2: '#fff7e6', ntText: '#3d2430', ntTileRadius: 30, ntGreeting: 'Olá! 🌸' },
  },
  {
    id: 'terminal', name: 'Terminal', emoji: '💻', desc: 'Visual de terminal antigo: fonte monoespaçada e verde fósforo.',
    cfg: { frame: '#050805', toolbar: '#0a120a', tabSelected: '#0f2a0f', field: '#050805', popup: '#0a120a', text: '#5dff7a', accent: '#5dff7a', tabStyle: 'boxed', tabRadius: 0, urlRadius: 0, buttonRadius: 0, menuRadius: 0, font: 'mono', density: 'compact', ntBg: 'color', ntColor: '#050805', ntText: '#5dff7a', ntGreeting: '> bem-vindo_', ntTileRadius: 0 },
  },
  {
    id: 'papel', name: 'Papel (claro)', emoji: '📄', desc: 'Claro, neutro e com cara de livro. Ótimo de dia.',
    cfg: { frame: '#ebe7df', toolbar: '#f7f4ee', tabSelected: '#fffdf8', field: '#fffdf8', popup: '#f7f4ee', text: '#2a2722', accent: '#b5651d', tabStyle: 'flat', tabRadius: 6, urlRadius: 8, font: 'serif', fontSize: 14, ntBg: 'color', ntColor: '#f7f4ee', ntText: '#2a2722' },
  },
  {
    id: 'foco', name: 'Modo foco', emoji: '🎯', desc: 'Abas na lateral, barra limpa e nova aba sem distrações.',
    cfg: { frame: '#18181b', toolbar: '#18181b', tabSelected: '#2e2e33', field: '#232327', popup: '#202024', text: '#f4f4f5', accent: '#a78bfa', tabsPosition: 'vertical', tabRadius: 8, urlRadius: 10, urlCenter: true, buttonRadius: 8, closeButtons: 'hover', bookmarks: 'never', hideFirefoxView: true, hideHome: true, hideStar: true, hideReader: true, ntBg: 'color', ntColor: '#18181b', ntText: '#f4f4f5', ntShortcutRows: 0, ntStories: false, ntGreeting: 'Uma coisa de cada vez.', noCloseWarn: true },
  },
];
