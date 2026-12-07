// Raposa — painel de opções, prévia ao vivo, temas prontos, arquivos e download do instalador.
import { SECTIONS, OPTIONS, OPTION, DEFAULTS, normalize, diff } from '../core/options.js';
import { PRESETS } from '../core/presets.js';
import { buildPackage, userChrome, userContent, userJs, INSTALL_PS1, REMOVE_PS1 } from '../core/generate.js';
import { makeZip } from '../core/zip.js';
import { renderPreview } from './preview.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'raposa:v1';

const state = { cfg: { ...DEFAULTS }, ui: { tab: 0, menu: false, focus: false }, open: new Set(['cores']), preset: 'personalizado' };

// ---------------------------------------------------------------- persistência e link
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ cfg: state.cfg, open: [...state.open], preset: state.preset })); } catch {
    try { localStorage.setItem(KEY, JSON.stringify({ cfg: { ...state.cfg, ntImage: '' }, open: [...state.open], preset: state.preset })); } catch { /* sem armazenamento */ }
  }
}
function load() {
  const hash = location.hash.match(/^#c=(.+)$/);
  if (hash) {
    try { state.cfg = normalize(JSON.parse(decodeURIComponent(escape(atob(hash[1].replace(/-/g, '+').replace(/_/g, '/')))))); history.replaceState(null, '', location.pathname); toast('🔗 Configuração carregada do link.'); return; } catch { toast('Esse link de configuração está quebrado.'); }
  }
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (d?.cfg) { state.cfg = normalize(d.cfg); state.open = new Set(d.open ?? ['cores']); state.preset = d.preset ?? 'personalizado'; }
  } catch { /* começa do padrão */ }
}
function shareLink() {
  const json = JSON.stringify(diff(state.cfg));
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${location.origin}${location.pathname}#c=${b64}`;
}

// ---------------------------------------------------------------- painel
function control(o) {
  const v = state.cfg[o.id];
  const help = o.help ? `<div class="h">${esc(o.help)}</div>` : '';
  if (o.type === 'color') return `<div class="ctl"><label class="l"><span>${esc(o.label)}</span><span class="color"><input type="color" data-id="${o.id}" value="${v}" aria-label="${esc(o.label)}" /><input type="text" data-hex="${o.id}" value="${v}" maxlength="7" spellcheck="false" aria-label="${esc(o.label)} (hexadecimal)" /></span></label>${help}</div>`;
  if (o.type === 'range') return `<div class="ctl"><label class="l"><span>${esc(o.label)}</span><span class="val" data-val="${o.id}">${v}${o.unit ?? ''}</span></label><input type="range" data-id="${o.id}" min="${o.min}" max="${o.max}" step="${o.step ?? 1}" value="${v}" aria-label="${esc(o.label)}" />${help}</div>`;
  if (o.type === 'toggle') return `<div class="ctl"><label class="l"><span>${esc(o.label)}</span><span class="switch"><input type="checkbox" data-id="${o.id}" ${v ? 'checked' : ''} /><span></span></span></label>${help}</div>`;
  if (o.type === 'select') return `<div class="ctl"><label class="l" for="sel-${o.id}"><span>${esc(o.label)}</span></label><select id="sel-${o.id}" data-id="${o.id}">${o.options.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${help}</div>`;
  if (o.type === 'text') return `<div class="ctl"><label class="l" for="txt-${o.id}"><span>${esc(o.label)}</span></label><input type="text" id="txt-${o.id}" data-id="${o.id}" value="${esc(v)}" maxlength="${o.max ?? 80}" placeholder="${esc(o.placeholder ?? '')}" />${help}</div>`;
  if (o.type === 'image') return `<div class="ctl"><label class="l"><span>${esc(o.label)}</span></label><div class="img-ctl"><div class="thumb" style="${v ? `background-image:url('${v}')` : ''}"></div><button class="btn sm" data-pick="${o.id}">Escolher imagem…</button>${v ? `<button class="btn sm ghost" data-clear="${o.id}">Remover</button>` : ''}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-file="${o.id}" hidden /></div>${help}</div>`;
  return '';
}

function renderPanel() {
  const panel = $('#panel');
  const top = panel.scrollTop;
  panel.innerHTML = `<p class="muted" style="margin:2px 4px 10px;font-size:.85rem">Tema atual: <b style="color:var(--tx)">${esc(PRESETS.find((p) => p.id === state.preset)?.name ?? 'Personalizado')}</b> · mexa em qualquer opção e veja o resultado ao lado.</p>${SECTIONS.map((s) => `
    <details class="sec" data-sec="${s.id}" ${state.open.has(s.id) ? 'open' : ''}>
      <summary>${s.emoji} ${esc(s.title)}</summary>
      <div class="sec-help">${esc(s.help)}</div>
      ${OPTIONS.filter((o) => o.section === s.id && (!o.when || o.when(state.cfg))).map(control).join('')}
    </details>`).join('')}`;
  panel.scrollTop = top;
}

function set(id, value, { rerender = false } = {}) {
  state.cfg = normalize({ ...state.cfg, [id]: value });
  state.preset = 'personalizado';
  // mostra na prévia a parte que você está mexendo
  if (OPTION[id].section === 'novaaba' && state.ui.tab !== 0) state.ui.tab = 0;
  if ((id === 'popup' || id === 'menuRadius') && !state.ui.menu) { state.ui.menu = true; $('#show-menu').checked = true; }
  save();
  draw();
  if (rerender) renderPanel();
}

function draw() { renderPreview($('#preview'), state.cfg, state.ui); }

const panel = $('#panel');
panel.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.hex) { if (/^#[0-9a-f]{6}$/i.test(t.value)) { set(t.dataset.hex, t.value); const c = panel.querySelector(`input[type=color][data-id="${t.dataset.hex}"]`); if (c) c.value = t.value.toLowerCase(); } return; }
  const id = t.dataset.id;
  if (!id) return;
  const o = OPTION[id];
  if (o.type === 'range') { set(id, Number(t.value)); const lab = panel.querySelector(`[data-val="${id}"]`); if (lab) lab.textContent = `${t.value}${o.unit ?? ''}`; return; }
  if (o.type === 'color') { set(id, t.value); const h = panel.querySelector(`[data-hex="${id}"]`); if (h) h.value = t.value; return; }
  if (o.type === 'text') { set(id, t.value); }
});
panel.addEventListener('change', (e) => {
  const t = e.target;
  const id = t.dataset.id;
  if (t.dataset.file) { readImage(t); return; }
  if (!id) return;
  const o = OPTION[id];
  if (o.type === 'toggle') set(id, t.checked, { rerender: true });
  if (o.type === 'select') set(id, t.value, { rerender: true });
  // ao soltar o controle deslizante: mostra/esconde opções que dependem dele
  if (o.type === 'range' && OPTIONS.some((x) => x.when && String(x.when).includes(id))) renderPanel();
});
panel.addEventListener('click', (e) => {
  const p = e.target.closest('[data-pick]');
  if (p) { panel.querySelector(`[data-file="${p.dataset.pick}"]`).click(); return; }
  const c = e.target.closest('[data-clear]');
  if (c) set(c.dataset.clear, '', { rerender: true });
});
panel.addEventListener('toggle', (e) => {
  const s = e.target.closest?.('[data-sec]');
  if (!s) return;
  if (s.open) state.open.add(s.dataset.sec); else state.open.delete(s.dataset.sec);
  save();
}, true);

function readImage(input) {
  const f = input.files?.[0];
  if (!f) return;
  if (f.size > 6 * 1024 * 1024) { toast('Essa imagem tem mais de 6 MB. Escolha uma menor (ou reduza o tamanho antes).'); return; }
  const r = new FileReader();
  r.onload = () => { set(input.dataset.file, String(r.result), { rerender: true }); toast('🖼️ Imagem aplicada na nova aba.'); };
  r.readAsDataURL(f);
}

// ---------------------------------------------------------------- prévia
$('#preview').addEventListener('click', (e) => {
  if (e.target.closest('.tclose')) { toast('Na prévia as abas não fecham 😉'); return; }
  const t = e.target.closest('[data-tab]');
  if (t) { state.ui.tab = Number(t.dataset.tab); draw(); return; }
  if (e.target.closest('[data-newtab]')) { state.ui.tab = 0; draw(); return; }
  if (e.target.closest('.ff-url')) { state.ui.focus = !state.ui.focus; $('#show-focus').checked = state.ui.focus; draw(); }
});
$('#show-menu').addEventListener('change', (e) => { state.ui.menu = e.target.checked; draw(); });
$('#show-focus').addEventListener('change', (e) => { state.ui.focus = e.target.checked; draw(); });

// ---------------------------------------------------------------- modais
function modal(title, html, { narrow = false } = {}) {
  closeModal();
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="modal-box ${narrow ? 'narrow' : ''}" role="dialog" aria-label="${esc(title)}"><div class="modal-head"><h2>${title}</h2><button class="x" data-close aria-label="Fechar">✕</button></div><div class="modal-body">${html}</div></div>`;
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
  document.body.appendChild(m);
  return m;
}
function closeModal() { document.querySelector('.modal')?.remove(); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

function presetsModal() {
  const m = modal('🎨 Temas prontos', `<p class="muted">Escolha um ponto de partida. Depois dá para mudar qualquer detalhe no painel.</p><div class="presets">${PRESETS.map((p) => { const c = normalize(p.cfg); return `<button class="pcard" data-preset="${p.id}"><div class="mini-ff" style="background:${c.frame}"><div class="r1"><i style="background:${c.tabSelected};border-radius:${Math.min(c.tabRadius, 7)}px ${Math.min(c.tabRadius, 7)}px 0 0"></i><i style="background:transparent;border:1px solid ${c.text}33;border-bottom:0"></i></div><div class="r2" style="background:${c.toolbar}"><i style="background:${c.field};border-radius:${Math.min(c.urlRadius, 7)}px;border:1px solid ${c.accent}"></i></div><div style="background:${c.ntBg === 'gradient' ? `linear-gradient(135deg,${c.ntColor},${c.ntColor2})` : c.ntBg === 'color' ? c.ntColor : c.frame}"></div></div><div class="pinfo"><b>${p.emoji} ${esc(p.name)}</b><small>${esc(p.desc)}</small></div></button>`; }).join('')}</div>`);
  m.addEventListener('click', (e) => {
    const b = e.target.closest('[data-preset]');
    if (!b) return;
    const p = PRESETS.find((x) => x.id === b.dataset.preset);
    const keepImage = state.cfg.ntImage;
    state.cfg = normalize({ ...p.cfg, ntImage: keepImage });
    state.preset = p.id;
    save(); renderPanel(); draw(); closeModal();
    toast(`${p.emoji} Tema "${p.name}" aplicado.`);
  });
}

function filesModal() {
  const files = [['chrome/userChrome.css', userChrome(state.cfg)], ['chrome/userContent.css', userContent(state.cfg)], ['user.js', userJs(state.cfg)], ['instalar.ps1', INSTALL_PS1], ['remover.ps1', REMOVE_PS1]];
  let cur = 0;
  const m = modal('&lt;/&gt; Os arquivos que vão para o seu Firefox', `<p class="muted">É isso que o instalador grava no seu perfil. Nada de executável escondido: tudo é texto e você pode conferir.</p><div class="files-tabs">${files.map(([n], i) => `<button data-f="${i}" class="${i === 0 ? 'on' : ''}">${n}</button>`).join('')}<button class="btn sm" data-copy style="margin-left:auto">📋 Copiar</button></div><pre class="code" id="code"></pre>`);
  const show = () => { $('#code', m).textContent = files[cur][1]; m.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', Number(b.dataset.f) === cur)); };
  m.addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (b) { cur = Number(b.dataset.f); show(); }
    if (e.target.closest('[data-copy]')) navigator.clipboard?.writeText(files[cur][1]).then(() => toast('📋 Copiado.'), () => toast('Não deu para copiar: selecione o texto e use Ctrl+C.'));
  });
  show();
}

function downloadModal() {
  const n = Object.keys(diff(state.cfg)).length;
  const m = modal('⬇️ Baixar o instalador', `
    <div class="note ok">✅ Sua personalização tem <b>${n}</b> opção(ões) diferentes do padrão. Vai num arquivo <b>.zip</b> com instalador e removedor para <b>Windows</b>.</div>
    <button class="btn primary" data-dl style="font-size:1.05rem;padding:10px 18px">⬇️ Baixar raposa-firefox.zip</button>
    <h3>Como instalar</h3>
    <ol>
      <li>Extraia o <b>.zip</b> inteiro numa pasta (botão direito › <i>Extrair tudo</i>).</li>
      <li>Dê dois cliques em <b>instalar.bat</b>. Se o Windows mostrar "O Windows protegeu o computador", clique em <i>Mais informações › Executar assim mesmo</i>.</li>
      <li>Se o Firefox estiver aberto, o instalador pede para fechar.</li>
      <li>Abra o Firefox. Pronto! 🦊</li>
    </ol>
    <h3>Como remover</h3>
    <p>Dois cliques em <b>remover.bat</b>. Ele tira só o que o Raposa colocou e desfaz as configurações. Uma cópia do removedor fica guardada no seu perfil do Firefox, na pasta <code>raposa</code>.</p>
    <h3>O que tem no .zip</h3>
    <div class="dl-list"><code>chrome/userChrome.css</code><span>visual da interface</span><code>chrome/userContent.css</code><span>visual da nova aba</span><code>user.js</code><span>configurações (about:config)</span><code>instalar.bat / .ps1</code><span>instalador (faz cópia de segurança antes)</span><code>remover.bat / .ps1</code><span>removedor</span><code>raposa-config.json</code><span>sua configuração (dá para importar de volta aqui)</span></div>`, { narrow: true });
  m.querySelector('[data-dl]').addEventListener('click', () => {
    const bytes = makeZip(buildPackage(state.cfg).map((f) => ({ path: `raposa-firefox/${f.path}`, data: f.data })));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'raposa-firefox.zip';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('⬇️ Download iniciado: raposa-firefox.zip');
  });
}

function helpModal() {
  modal('❓ Como o Raposa funciona', `
    <p>O Firefox permite personalizar a interface com arquivos que ficam na <b>pasta do seu perfil</b>. Sem extensão, sem programa rodando em segundo plano:</p>
    <ul>
      <li><code>userChrome.css</code>: o visual da janela (abas, barras, botões, menus);</li>
      <li><code>userContent.css</code>: o visual das páginas internas, como a nova aba;</li>
      <li><code>user.js</code>: as configurações avançadas do <code>about:config</code> (desempenho e privacidade).</li>
    </ul>
    <p>O Raposa monta esses arquivos a partir do que você escolhe aqui e gera um instalador que:</p>
    <ol>
      <li>acha o seu perfil do Firefox (e pergunta qual, se você tiver mais de um);</li>
      <li>faz uma <b>cópia de segurança</b> do que já existia;</li>
      <li>grava só o trecho marcado como <code>RAPOSA</code>. Se você já tinha um <code>userChrome.css</code>, ele continua lá;</li>
      <li>liga a opção <code>toolkit.legacyUserProfileCustomizations.stylesheets</code>, que permite ao Firefox ler esses arquivos.</li>
    </ol>
    <p>O <b>removedor</b> apaga esses trechos e tira do <code>prefs.js</code> as configurações que o Raposa colocou, então o Firefox volta exatamente ao que era.</p>
    <div class="note">⚠️ O Firefox muda a interface de tempos em tempos. Se depois de uma atualização algum detalhe do visual parar de funcionar, gere de novo aqui e reinstale.</div>
    <p class="muted">Tudo acontece no seu navegador: nada é enviado para servidor nenhum, nem a imagem de fundo.</p>`, { narrow: true });
}

// ---------------------------------------------------------------- ações do topo
document.querySelector('.actions').addEventListener('click', async (e) => {
  const a = e.target.closest('[data-act]')?.dataset.act;
  if (a === 'presets') presetsModal();
  if (a === 'files') filesModal();
  if (a === 'download') downloadModal();
  if (a === 'help') helpModal();
  if (a === 'import') $('#import-file').click();
  if (a === 'reset') { if (confirm('Voltar todas as opções ao padrão?')) { state.cfg = { ...DEFAULTS }; state.preset = 'padrao'; save(); renderPanel(); draw(); toast('↺ Tudo no padrão.'); } }
  if (a === 'link') {
    const link = shareLink();
    try { await navigator.clipboard.writeText(link); toast('🔗 Link copiado! Quem abrir vê a mesma personalização (sem a imagem de fundo).'); } catch { prompt('Copie o link:', link); }
  }
});
$('#import-file').addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  f.text().then((t) => {
    const d = JSON.parse(t);
    const cfg = d.config ?? d;
    state.cfg = normalize(cfg);
    state.preset = 'personalizado';
    save(); renderPanel(); draw();
    toast('📂 Configuração importada.');
  }).catch(() => toast('Esse arquivo não é um raposa-config.json válido.'));
  e.target.value = '';
});

let tt;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => { t.hidden = true; }, 3800);
}

// ---------------------------------------------------------------- início
load();
renderPanel();
draw();
window.raposa = state;
