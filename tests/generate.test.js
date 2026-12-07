import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OPTIONS, DEFAULTS, normalize, diff } from '../src/core/options.js';
import { PRESETS } from '../src/core/presets.js';
import { userChrome, userContent, userJs, prefs, buildPackage, BEGIN, END, INSTALL_PS1, REMOVE_PS1 } from '../src/core/generate.js';
import { makeZip, readZip, crc32 } from '../src/core/zip.js';

const pref = (cfg, name) => prefs(cfg).find(([n]) => n === name)?.[1];
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test('opções têm id único, seção e padrão válido', () => {
  const ids = new Set();
  for (const o of OPTIONS) {
    assert.ok(!ids.has(o.id), o.id); ids.add(o.id);
    assert.deepEqual(normalize({ [o.id]: o.default })[o.id], o.default, o.id);
  }
});

test('normalize rejeita valores inválidos e limita faixas', () => {
  const c = normalize({ frame: 'vermelho', tabRadius: 999, tabStyle: 'xyz', ntImage: 'javascript:alert(1)', naoExiste: 1 });
  assert.equal(c.frame, DEFAULTS.frame);
  assert.equal(c.tabRadius, 16);
  assert.equal(c.tabStyle, DEFAULTS.tabStyle);
  assert.equal(c.ntImage, '');
  assert.equal('naoExiste' in c, false);
});

test('temas prontos só usam opções que existem', () => {
  for (const p of PRESETS) for (const k of Object.keys(p.cfg)) assert.ok(OPTIONS.some((o) => o.id === k), `${p.id}.${k}`);
});

test('user.js liga a leitura do userChrome.css e só mexe no necessário', () => {
  assert.equal(pref({}, 'toolkit.legacyUserProfileCustomizations.stylesheets'), true);
  assert.equal(pref({}, 'sidebar.verticalTabs'), undefined);
  assert.equal(pref({ tabsPosition: 'vertical' }, 'sidebar.verticalTabs'), true);
  assert.equal(pref({ density: 'compact' }, 'browser.uidensity'), 1);
  assert.equal(pref({ restoreSession: true }, 'browser.startup.page'), 3);
  assert.equal(pref({ doh: 'quad9' }, 'network.trr.mode'), 2);
  assert.match(pref({ doh: 'quad9' }, 'network.trr.uri'), /quad9/);
  assert.equal(pref({ ntShortcutRows: 0 }, 'browser.newtabpage.activity-stream.feeds.topsites'), false);
  assert.equal(pref({ ntShortcutRows: 3 }, 'browser.newtabpage.activity-stream.topSitesRows'), 3);
  assert.equal(pref({ noTelemetry: false }, 'toolkit.telemetry.enabled'), undefined);
  const js = userJs({ strictTracking: true });
  assert.match(js, /user_pref\("browser\.contentblocking\.category", "strict"\);/);
  assert.ok(js.startsWith(`// ${BEGIN}`) && js.trimEnd().endsWith(END));
});

test('userChrome.css reflete as opções', () => {
  const css = userChrome({ frame: '#112233', tabRadius: 9, closeButtons: 'hover', hideHome: true, hideStar: true, urlCenter: true, tabStyle: 'underline', accent: '#ff0000', font: 'mono' });
  assert.match(css, /--toolbox-bgcolor: #112233 !important/);
  assert.match(css, /border-radius: 9px !important/);
  assert.match(css, /:not\(:hover, \[pinned\]\) \.tab-close-button \{ display: none/);
  assert.match(css, /#home-button,\n#star-button-box \{ display: none/);
  assert.match(css, /text-align: center/);
  assert.match(css, /inset 0 -2px 0 0 #ff0000/);
  assert.match(css, /Cascadia/);
  assert.doesNotMatch(userChrome({}), /#home-button/);
  assert.match(userChrome({ tabsPosition: 'vertical', tabStyle: 'underline' }), /inset 3px 0 0 0/);
  // chaves balanceadas
  for (const c of [{}, ...PRESETS.map((p) => p.cfg)]) for (const f of [userChrome, userContent]) { const s = f(c); assert.equal((s.match(/\{/g) ?? []).length, (s.match(/\}/g) ?? []).length); }
});

test('nova aba: fundo, saudação com escape e imagem dentro do pacote', () => {
  assert.match(userContent({ ntBg: 'gradient', ntColor: '#000000', ntColor2: '#ffffff' }), /linear-gradient\(135deg, #000000, #ffffff\)/);
  assert.match(userContent({ ntGreeting: 'Oi "mundo" \\o/' }), /content: "Oi \\"mundo\\" \\\\o\/"/);
  assert.match(userContent({ ntBg: 'image', ntImage: PNG }), /url\("raposa-fundo\.png"\)/);
  const files = buildPackage({ ntBg: 'image', ntImage: PNG });
  const img = files.find((f) => f.path === 'chrome/raposa-fundo.png');
  assert.ok(img && img.data[1] === 0x50 && img.data[2] === 0x4e, 'PNG gravado como binário');
  assert.equal(buildPackage({ ntImage: PNG }).some((f) => f.path.includes('raposa-fundo')), false, 'sem imagem se o fundo não for imagem');
});

test('pacote: scripts para Windows com BOM e CRLF, marcas e config para importar', () => {
  const files = Object.fromEntries(buildPackage(PRESETS[2].cfg).map((f) => [f.path, f.data]));
  for (const k of ['LEIA-ME.txt', 'instalar.bat', 'remover.bat', 'instalar.ps1', 'remover.ps1', 'user.js', 'chrome/userChrome.css', 'chrome/userContent.css', 'raposa-config.json']) assert.ok(k in files, k);
  for (const k of ['instalar.ps1', 'remover.ps1']) { assert.equal(files[k][0], '\ufeff'); assert.doesNotMatch(files[k].replace(/\r\n/g, ''), /\n/); }
  assert.match(files['instalar.bat'], /\r\n/);
  assert.match(files['instalar.bat'], /-ExecutionPolicy Bypass -File "%~dp0instalar\.ps1"/);
  assert.doesNotMatch(files['instalar.bat'], /[^\x00-\x7f]/, '.bat só ASCII');
  for (const k of ['user.js', 'chrome/userChrome.css', 'chrome/userContent.css']) { assert.ok(files[k].includes(BEGIN) && files[k].includes(END), k); }
  assert.deepEqual(JSON.parse(files['raposa-config.json']).config, diff(normalize(PRESETS[2].cfg)));
  // os scripts usam as mesmas marcas e fazem backup/limpeza
  for (const s of [INSTALL_PS1, REMOVE_PS1]) { assert.ok(s.includes(`'${BEGIN}'`) && s.includes(`'${END}'`)); assert.match(s, /Clear-Prefs/); assert.match(s, /Wait-FirefoxClosed/); }
  assert.match(INSTALL_PS1, /backup-/);
  assert.doesNotMatch(INSTALL_PS1 + REMOVE_PS1, /`/, 'sem crase (escape do PowerShell)');
});

// Mesma lógica do Remove-Block do PowerShell, para conferir que o merge preserva o arquivo do usuário
const removeBlock = (t) => t.replace(new RegExp(`[^\\r\\n]*${BEGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\r\\n]*(\\r?\\n)?`, 'g'), '');
test('instalar duas vezes não duplica e mantém o CSS que já existia', () => {
  const mine = '/* meu css */\n#nav-bar { opacity: .9 }\n';
  const merge = (old, block) => { const rest = removeBlock(old).trimEnd(); return `${rest ? `${rest}\n\n` : ''}${block.trim()}\n`; };
  let file = merge(mine, userChrome({}));
  file = merge(file, userChrome({ tabRadius: 12 }));
  assert.equal(file.split(BEGIN).length - 1, 1);
  assert.ok(file.startsWith('/* meu css */'));
  assert.match(file, /border-radius: 12px/);
  assert.equal(removeBlock(file).trim(), mine.trim());
});

test('zip gerado é válido (CRC e nomes)', () => {
  const files = buildPackage({});
  const z = makeZip(files.map((f) => ({ path: `raposa-firefox/${f.path}`, data: f.data })));
  const back = readZip(z);
  assert.equal(back.length, files.length);
  assert.ok(back.every((f) => f.crcOk));
  assert.ok(back.some((f) => f.path === 'raposa-firefox/chrome/userChrome.css'));
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});
