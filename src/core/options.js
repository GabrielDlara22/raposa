// Tudo que dá para personalizar. Cada opção vira controle na tela e, no gerador,
// CSS (userChrome.css / userContent.css) e/ou preferências (user.js).

export const SECTIONS = [
  { id: 'cores', emoji: '🎨', title: 'Cores', help: 'As cores da janela. Vale para a barra de abas, a barra de endereço e os menus.' },
  { id: 'abas', emoji: '🗂️', title: 'Abas', help: 'Formato, tamanho e posição das abas.' },
  { id: 'barra', emoji: '🧭', title: 'Barra de ferramentas', help: 'Barra de endereço, botões, favoritos, fonte e menus.' },
  { id: 'novaaba', emoji: '🆕', title: 'Nova aba', help: 'A página que aparece quando você abre uma aba nova.' },
  { id: 'desempenho', emoji: '⚡', title: 'Desempenho e comportamento', help: 'Configurações do about:config que deixam o navegador mais leve e prático.' },
  { id: 'privacidade', emoji: '🔒', title: 'Privacidade', help: 'Menos rastreamento, menos anúncios e nada de dados enviados sem você pedir.' },
];

const FONTS = [
  ['system', 'Padrão do sistema'],
  ['segoe', 'Segoe UI'],
  ['rounded', 'Arredondada (Nunito / Segoe UI)'],
  ['mono', 'Monoespaçada (Cascadia / Consolas)'],
  ['serif', 'Serifada (Georgia)'],
];
export const FONT_STACK = {
  system: null,
  segoe: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
  rounded: 'Nunito, "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif',
  mono: '"Cascadia Code", "Cascadia Mono", Consolas, monospace',
  serif: 'Georgia, "Times New Roman", serif',
};

export const DOH = {
  off: null,
  cloudflare: 'https://mozilla.cloudflare-dns.com/dns-query',
  quad9: 'https://dns.quad9.net/dns-query',
  google: 'https://dns.google/dns-query',
  adguard: 'https://dns.adguard-dns.com/dns-query',
};

export const OPTIONS = [
  // ------------------------------------------------------------ cores
  { id: 'frame', section: 'cores', type: 'color', label: 'Fundo da janela (barra de abas)', default: '#1c1b22' },
  { id: 'toolbar', section: 'cores', type: 'color', label: 'Barra de ferramentas', default: '#2b2a33' },
  { id: 'tabSelected', section: 'cores', type: 'color', label: 'Aba ativa', default: '#42414d' },
  { id: 'field', section: 'cores', type: 'color', label: 'Barra de endereço', default: '#1c1b22' },
  { id: 'popup', section: 'cores', type: 'color', label: 'Menus e painéis', default: '#2b2a33' },
  { id: 'text', section: 'cores', type: 'color', label: 'Texto e ícones', default: '#fbfbfe' },
  { id: 'accent', section: 'cores', type: 'color', label: 'Cor de destaque', default: '#00ddff', help: 'Borda da barra de endereço com foco, indicador da aba ativa e seleção.' },

  // ------------------------------------------------------------ abas
  { id: 'tabsPosition', section: 'abas', type: 'select', label: 'Posição das abas', default: 'top', options: [['top', 'Em cima (padrão)'], ['vertical', 'Na lateral (abas verticais)']], help: 'Abas verticais usam o recurso nativo do Firefox (barra lateral nova).' },
  { id: 'tabStyle', section: 'abas', type: 'select', label: 'Estilo das abas', default: 'flat', options: [['flat', 'Padrão'], ['pill', 'Pílula (flutuante e arredondada)'], ['underline', 'Linha de destaque na aba ativa'], ['boxed', 'Caixa com borda']] },
  { id: 'tabRadius', section: 'abas', type: 'range', label: 'Arredondamento das abas', default: 4, min: 0, max: 16, unit: 'px' },
  { id: 'density', section: 'abas', type: 'select', label: 'Densidade', default: 'normal', options: [['compact', 'Compacta'], ['normal', 'Normal'], ['touch', 'Toque (maior)']], help: 'Altura das abas e dos botões. A compacta mostra mais conteúdo da página.' },
  { id: 'tabMinWidth', section: 'abas', type: 'range', label: 'Largura mínima da aba', default: 76, min: 40, max: 240, unit: 'px', when: (c) => c.tabsPosition === 'top' },
  { id: 'closeButtons', section: 'abas', type: 'select', label: 'Botão de fechar (✕)', default: 'always', options: [['always', 'Sempre visível'], ['hover', 'Só ao passar o mouse'], ['never', 'Nunca (feche com Ctrl+W ou botão do meio)']] },
  { id: 'hideListAll', section: 'abas', type: 'toggle', label: 'Esconder o botão "listar todas as abas" (˅)', default: false, when: (c) => c.tabsPosition === 'top' },

  // ------------------------------------------------------------ barra
  { id: 'urlRadius', section: 'barra', type: 'range', label: 'Arredondamento da barra de endereço', default: 4, min: 0, max: 22, unit: 'px' },
  { id: 'urlCenter', section: 'barra', type: 'toggle', label: 'Texto da barra de endereço centralizado', default: false },
  { id: 'buttonRadius', section: 'barra', type: 'range', label: 'Arredondamento dos botões', default: 4, min: 0, max: 20, unit: 'px' },
  { id: 'bookmarks', section: 'barra', type: 'select', label: 'Barra de favoritos', default: 'newtab', options: [['always', 'Sempre'], ['newtab', 'Só na nova aba (padrão)'], ['never', 'Nunca']] },
  { id: 'hideFirefoxView', section: 'barra', type: 'toggle', label: 'Esconder o botão Firefox View', default: false },
  { id: 'hideHome', section: 'barra', type: 'toggle', label: 'Esconder o botão Início (🏠)', default: false },
  { id: 'hideStar', section: 'barra', type: 'toggle', label: 'Esconder a estrela de favoritar (☆)', default: false, help: 'Ainda dá para favoritar com Ctrl+D.' },
  { id: 'hideReader', section: 'barra', type: 'toggle', label: 'Esconder o ícone do modo leitura', default: false },
  { id: 'font', section: 'barra', type: 'select', label: 'Fonte da interface', default: 'system', options: FONTS },
  { id: 'fontSize', section: 'barra', type: 'range', label: 'Tamanho da fonte da interface', default: 13, min: 11, max: 17, unit: 'px' },
  { id: 'menuRadius', section: 'barra', type: 'range', label: 'Arredondamento dos menus', default: 8, min: 0, max: 18, unit: 'px' },

  // ------------------------------------------------------------ nova aba
  { id: 'ntBg', section: 'novaaba', type: 'select', label: 'Fundo da nova aba', default: 'theme', options: [['theme', 'Igual ao tema'], ['color', 'Cor sólida'], ['gradient', 'Degradê'], ['image', 'Imagem do seu computador']] },
  { id: 'ntColor', section: 'novaaba', type: 'color', label: 'Cor do fundo', default: '#1c1b22', when: (c) => c.ntBg === 'color' || c.ntBg === 'gradient' },
  { id: 'ntColor2', section: 'novaaba', type: 'color', label: 'Segunda cor do degradê', default: '#3a1c71', when: (c) => c.ntBg === 'gradient' },
  { id: 'ntImage', section: 'novaaba', type: 'image', label: 'Imagem de fundo', default: '', when: (c) => c.ntBg === 'image', help: 'A imagem vai junto no instalador (fica na pasta do perfil, nada é enviado para a internet).' },
  { id: 'ntDim', section: 'novaaba', type: 'range', label: 'Escurecer a imagem', default: 30, min: 0, max: 80, unit: '%', when: (c) => c.ntBg === 'image' },
  { id: 'ntText', section: 'novaaba', type: 'color', label: 'Cor do texto da nova aba', default: '#fbfbfe' },
  { id: 'ntGreeting', section: 'novaaba', type: 'text', label: 'Mensagem de boas-vindas', default: '', placeholder: 'ex.: Bom trabalho, Gabriel! ☕', max: 60 },
  { id: 'ntSearch', section: 'novaaba', type: 'toggle', label: 'Mostrar a caixa de pesquisa', default: true },
  { id: 'ntShortcutRows', section: 'novaaba', type: 'range', label: 'Linhas de atalhos', default: 1, min: 0, max: 4, unit: '', help: '0 esconde os atalhos.' },
  { id: 'ntTileRadius', section: 'novaaba', type: 'range', label: 'Arredondamento dos atalhos', default: 8, min: 0, max: 40, unit: 'px', when: (c) => c.ntShortcutRows > 0 },
  { id: 'ntStories', section: 'novaaba', type: 'toggle', label: 'Mostrar matérias recomendadas', default: false },
  { id: 'ntWeather', section: 'novaaba', type: 'toggle', label: 'Mostrar o clima', default: false },
  { id: 'ntHideLogo', section: 'novaaba', type: 'toggle', label: 'Esconder o logotipo', default: true },

  // ------------------------------------------------------------ desempenho e comportamento
  { id: 'smoothScroll', section: 'desempenho', type: 'toggle', label: 'Rolagem suave mais "macia"', default: true, help: 'Física de rolagem parecida com a do celular (general.smoothScroll.msdPhysics).' },
  { id: 'unloadTabs', section: 'desempenho', type: 'toggle', label: 'Descarregar abas paradas quando faltar memória', default: true },
  { id: 'sessionLess', section: 'desempenho', type: 'toggle', label: 'Salvar a sessão a cada 60 s (em vez de 15 s)', default: true, help: 'Menos gravação no disco. Bom para SSD e notebook.' },
  { id: 'restoreSession', section: 'desempenho', type: 'toggle', label: 'Reabrir as abas da última vez ao iniciar', default: false },
  { id: 'insertAfter', section: 'desempenho', type: 'toggle', label: 'Abrir links novos ao lado da aba atual', default: true },
  { id: 'noCloseWarn', section: 'desempenho', type: 'toggle', label: 'Não perguntar ao fechar várias abas', default: false },
  { id: 'keepWindow', section: 'desempenho', type: 'toggle', label: 'Fechar a última aba não fecha a janela', default: false },
  { id: 'ctrlTabRecent', section: 'desempenho', type: 'toggle', label: 'Ctrl+Tab na ordem das usadas por último', default: false },
  { id: 'noAI', section: 'desempenho', type: 'toggle', label: 'Desligar o chatbot de IA da barra lateral', default: false },

  // ------------------------------------------------------------ privacidade
  { id: 'noTelemetry', section: 'privacidade', type: 'toggle', label: 'Desligar telemetria e estudos', default: true, help: 'O Firefox para de enviar dados de uso e não participa de estudos.' },
  { id: 'noSponsored', section: 'privacidade', type: 'toggle', label: 'Sem atalhos e sugestões patrocinadas', default: true },
  { id: 'noRecommend', section: 'privacidade', type: 'toggle', label: 'Sem recomendações de extensões e recursos', default: true },
  { id: 'strictTracking', section: 'privacidade', type: 'toggle', label: 'Proteção contra rastreamento: Rigorosa', default: false, help: 'Bloqueia mais rastreadores. Raramente algum site quebra; dá para liberar no escudo da barra de endereço.' },
  { id: 'httpsOnly', section: 'privacidade', type: 'toggle', label: 'Modo só HTTPS', default: false },
  { id: 'gpc', section: 'privacidade', type: 'toggle', label: 'Avisar os sites para não venderem seus dados (GPC)', default: true },
  { id: 'doh', section: 'privacidade', type: 'select', label: 'DNS seguro (DNS over HTTPS)', default: 'off', options: [['off', 'Padrão do Firefox'], ['cloudflare', 'Cloudflare'], ['quad9', 'Quad9 (bloqueia sites maliciosos)'], ['google', 'Google'], ['adguard', 'AdGuard (bloqueia anúncios)']] },
];

export const OPTION = Object.fromEntries(OPTIONS.map((o) => [o.id, o]));
export const DEFAULTS = Object.fromEntries(OPTIONS.map((o) => [o.id, o.default]));

/** Junta uma configuração parcial com os padrões e valida cada valor. */
export function normalize(cfg = {}) {
  const out = { ...DEFAULTS };
  for (const o of OPTIONS) {
    if (!(o.id in cfg)) continue;
    const v = cfg[o.id];
    if (o.type === 'color' && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) out[o.id] = v.toLowerCase();
    else if (o.type === 'range' && Number.isFinite(Number(v))) out[o.id] = Math.min(o.max, Math.max(o.min, Math.round(Number(v))));
    else if (o.type === 'toggle') out[o.id] = v === true || v === 'true';
    else if (o.type === 'select' && o.options.some(([k]) => k === v)) out[o.id] = v;
    else if (o.type === 'text' && typeof v === 'string') out[o.id] = v.slice(0, o.max ?? 80);
    else if (o.type === 'image' && typeof v === 'string' && (v === '' || /^data:image\/(png|jpe?g|webp|gif);base64,/.test(v))) out[o.id] = v;
  }
  return out;
}

/** Só o que é diferente do padrão (para link e para salvar). */
export function diff(cfg) {
  return Object.fromEntries(Object.entries(cfg).filter(([k, v]) => OPTION[k] && v !== DEFAULTS[k] && OPTION[k].type !== 'image'));
}
