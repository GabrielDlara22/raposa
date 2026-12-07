// O "Firefox de mentira": desenha a janela com a configuração atual.
import { FONT_STACK } from '../core/options.js';
import { isLight, luminance } from '../core/generate.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const TABS = [
  { icon: '🦊', title: 'Nova aba', url: '', page: 'newtab' },
  { icon: '📰', title: 'Notícias de hoje — Jornal da Cidade', url: 'jornaldacidade.com.br/noticias', page: 'site' },
  { icon: '🎵', title: 'Playlist para trabalhar', url: 'musica.exemplo.com/playlist', page: 'music' },
];

const ICON = {
  back: '<path d="M10 3 5 8l5 5" />', fwd: '<path d="m6 3 5 5-5 5" />', reload: '<path d="M13 8a5 5 0 1 1-1.5-3.5M13 2v3h-3" />',
  home: '<path d="M2.5 7.5 8 3l5.5 4.5V13h-3.5V9.5h-4V13H2.5z" />', star: '<path d="m8 2 1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.3l-3.7 2 .8-4.1L2 6.3l4.2-.5z" />',
  reader: '<path d="M3 3h10v10H3zM5.5 6h5M5.5 8h5M5.5 10h3" />', ext: '<path d="M6 2.5h2.5v2a1.5 1.5 0 1 0 3 0v-2H13v4h-2a1.5 1.5 0 1 0 0 3h2v4H9.5v-2a1.5 1.5 0 1 0-3 0v2H3V9.5h2a1.5 1.5 0 1 0 0-3H3v-4z" />',
  menu: '<path d="M3 4.5h10M3 8h10M3 11.5h10" />', view: '<path d="M2.5 3.5h11v9h-11zM2.5 6.5h11M6 6.5v6" />', lock: '<path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z" />',
  plus: '<path d="M8 3v10M3 8h10" />', down: '<path d="m4 6 4 4 4-4" />', close: '<path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />', search: '<path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM10.6 10.6 14 14" />',
  sidebar: '<path d="M2.5 3h11v10h-11zM6 3v10" />', ai: '<path d="M8 2l1.3 3.7L13 7l-3.7 1.3L8 12l-1.3-3.7L3 7l3.7-1.3z" />', bookmark: '<path d="M4 2.5h8v11L8 10.5l-4 3z" />', hist: '<path d="M8 3.5a4.5 4.5 0 1 1-4.5 4.5M8 5.5V8l2 1.5M3.5 4v4h4" />',
};
const svg = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true">${ICON[n]}</svg>`;
const btn = (n, title, extra = '') => `<span class="tb" title="${esc(title)}" ${extra}>${svg(n)}</span>`;

export function renderPreview(el, cfg, ui) {
  const v = cfg.tabsPosition === 'vertical';
  const tab = TABS[ui.tab] ?? TABS[0];
  const showBm = cfg.bookmarks === 'always' || (cfg.bookmarks === 'newtab' && tab.page === 'newtab');
  const font = FONT_STACK[cfg.font] ?? 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const ntBg = cfg.ntBg === 'color' ? cfg.ntColor
    : cfg.ntBg === 'gradient' ? `linear-gradient(135deg, ${cfg.ntColor}, ${cfg.ntColor2})`
    : cfg.ntBg === 'image' && cfg.ntImage ? `linear-gradient(rgba(0,0,0,${cfg.ntDim / 100}), rgba(0,0,0,${cfg.ntDim / 100})), url("${cfg.ntImage}") center / cover no-repeat`
    : cfg.frame;
  const style = [
    `--frame:${cfg.frame}`, `--toolbar:${cfg.toolbar}`, `--tabsel:${cfg.tabSelected}`, `--field:${cfg.field}`, `--popup:${cfg.popup}`, `--text:${cfg.text}`, `--accent:${cfg.accent}`,
    `--on-accent:${luminance(cfg.accent) > 0.45 ? '#000' : '#fff'}`, `--tab-r:${cfg.tabRadius}px`, `--url-r:${cfg.urlRadius}px`, `--btn-r:${cfg.buttonRadius}px`, `--menu-r:${cfg.menuRadius}px`,
    `--tab-minw:${cfg.tabMinWidth}px`, `--font:${font}`, `--fs:${cfg.fontSize}px`, `--nt-bg:${ntBg}`, `--nt-text:${cfg.ntText}`, `--tile-r:${cfg.ntTileRadius}px`,
  ].join(';');
  const tabHtml = (t, i) => `<div class="ff-tab ${i === ui.tab ? 'sel' : ''}" data-tab="${i}"><span class="fav">${t.icon}</span><span class="tt">${esc(t.title)}</span><span class="tclose" title="Fechar aba">${svg('close')}</span></div>`;
  const urlText = tab.page === 'newtab' ? '' : tab.url;
  const rows = cfg.ntShortcutRows;
  const sites = [['G', 'google'], ['Y', 'youtube'], ['W', 'wikipedia'], ['N', 'notícias'], ['M', 'mapas'], ['E', 'e-mail'], ['B', 'banco'], ['T', 'tradutor']];

  const newtab = `<div class="nt" style="background:var(--nt-bg)">
    ${cfg.ntWeather ? '<div class="nt-weather">☀️ 27° <small>São Paulo</small></div>' : ''}
    <div class="nt-inner">
      ${cfg.ntHideLogo ? '' : '<div class="nt-logo"><span class="nt-logo-ic">🦊</span><span>Firefox</span></div>'}
      ${cfg.ntGreeting.trim() ? `<div class="nt-greet">${esc(cfg.ntGreeting.trim())}</div>` : ''}
      ${cfg.ntSearch ? `<div class="nt-search">${svg('search')}<span>Pesquise ou digite um endereço</span></div>` : ''}
      ${rows > 0 ? `<div class="nt-tiles">${Array.from({ length: rows * 8 }, (_, i) => { const s = sites[i % 8]; return `<div class="nt-tile"><div class="nt-ti">${s[0]}</div><small>${s[1]}</small></div>`; }).join('')}</div>` : ''}
      ${cfg.ntStories ? `<div class="nt-stories">${['Como organizar a rotina', '10 receitas rápidas', 'O que é DNS, afinal?'].map((t, i) => `<div class="nt-story"><div class="nt-img n${i}"></div><b>${t}</b><small>exemplo.com</small></div>`).join('')}</div>` : ''}
    </div></div>`;
  const site = tab.page === 'site' ? `<div class="site"><div class="site-head"><b>Jornal da Cidade</b><span>Início · Cidade · Esportes · Cultura</span></div><div class="site-body"><h2>Feira de tecnologia reúne 20 mil pessoas no fim de semana</h2><p class="lead">Evento teve oficinas gratuitas de programação, robótica e segurança digital para estudantes.</p><div class="site-img"></div><p>Selecione este texto para ver a cor de seleção do seu tema. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p><p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p></div></div>`
    : `<div class="site music"><div class="m-cover">🎧</div><div><h2>Playlist para trabalhar</h2><p>32 músicas · 2 h 10 min</p>${['Chuva na janela', 'Café das três', 'Foco total', 'Ônibus noturno'].map((m, i) => `<div class="m-row"><span>${i + 1}</span>${m}<small>3:${20 + i * 7}</small></div>`).join('')}</div></div>`;

  const menu = ui.menu ? `<div class="ff-menu"><div class="mi">Nova aba <kbd>Ctrl+T</kbd></div><div class="mi">Nova janela <kbd>Ctrl+N</kbd></div><div class="mi hl">Nova janela privativa <kbd>Ctrl+Shift+P</kbd></div><hr><div class="mi">Favoritos</div><div class="mi">Histórico</div><div class="mi">Downloads <kbd>Ctrl+J</kbd></div><hr><div class="mi">Extensões e temas</div><div class="mi">Configurações</div></div>` : '';
  const urlbar = `<div class="ff-url ${ui.focus ? 'focus' : ''} ${cfg.urlCenter ? 'center' : ''}">
      ${tab.page === 'newtab' ? svg('search', 'muted') : svg('lock', 'muted')}
      <span class="ut">${urlText ? esc(urlText) : '<span class="ph">Pesquise ou digite um endereço</span>'}</span>
      ${tab.page !== 'newtab' && !cfg.hideReader ? btn('reader', 'Modo leitura') : ''}
      ${tab.page !== 'newtab' && !cfg.hideStar ? btn('star', 'Favoritar') : ''}
    </div>`;
  const sideIcons = v ? `<div class="side-ic">${btn('ai', 'Chatbot de IA', cfg.noAI ? 'hidden' : '')}${btn('sidebar', 'Abas sincronizadas')}${btn('hist', 'Histórico')}${btn('bookmark', 'Favoritos')}</div>` : '';

  el.innerHTML = `<div class="ff d-${cfg.density} ts-${cfg.tabStyle} cb-${cfg.closeButtons} ${v ? 'vertical' : ''} ${isLight(cfg.toolbar) ? 'light' : 'dark'}" style="${esc(style)}">
    <div class="ff-titlebar">
      ${v ? '<span class="ff-appname">🦊</span><span class="spacer"></span>' : `${cfg.hideFirefoxView ? '' : btn('view', 'Firefox View')}
      <div class="ff-tabs">${TABS.map(tabHtml).join('')}${btn('plus', 'Nova aba', 'data-newtab')}</div>
      <span class="spacer"></span>${cfg.hideListAll ? '' : btn('down', 'Listar todas as abas')}`}
      <span class="win"><span>—</span><span>☐</span><span class="x">✕</span></span>
    </div>
    <div class="ff-nav">
      ${btn('back', 'Voltar')}${btn('fwd', 'Avançar')}${btn('reload', 'Recarregar')}${cfg.hideHome ? '' : btn('home', 'Início')}
      <span class="flex"></span>${urlbar}<span class="flex"></span>
      ${btn('ext', 'Extensões')}${btn('menu', 'Menu')}
    </div>
    ${showBm ? '<div class="ff-bm"><span>📁 Trabalho</span><span>📁 Estudos</span><span>📰 Notícias</span><span>▶️ Vídeos</span><span>🛒 Mercado</span></div>' : ''}
    <div class="ff-main">
      ${v ? `<aside class="ff-side">${sideIcons}<div class="vt">${TABS.map(tabHtml).join('')}<div class="ff-tab add" data-newtab>${svg('plus')}<span class="tt">Nova aba</span></div></div></aside>` : ''}
      <div class="ff-page">${tab.page === 'newtab' ? newtab : site}</div>
    </div>
    ${menu}
  </div>`;
}
