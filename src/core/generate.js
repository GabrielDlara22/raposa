// Transforma a configuração nos arquivos que vão para o perfil do Firefox:
// chrome/userChrome.css (interface), chrome/userContent.css (nova aba), user.js (about:config)
// e os scripts de instalar/remover para Windows.
import { normalize, FONT_STACK, DOH, DEFAULTS, diff } from './options.js';

export const BEGIN = '=== RAPOSA INICIO ===';
export const END = '=== RAPOSA FIM ===';
export const VERSION = '1.0.0';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function luminance(h) {
  const [r, g, b] = hex(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const isLight = (h) => luminance(h) > 0.4;
const onColor = (h) => (luminance(h) > 0.45 ? '#000000' : '#ffffff');
const mix = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const cssString = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ')}"`;

export function imageExt(dataUrl) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,/.exec(dataUrl ?? '');
  return m ? (m[1] === 'jpeg' ? 'jpg' : m[1]) : null;
}

// ------------------------------------------------------------------ userChrome.css
export function userChrome(input) {
  const c = normalize(input);
  const L = [];
  const add = (title, css) => { L.push(`/* ${title} */`, css.trim(), ''); };
  const light = isLight(c.toolbar);

  add('Cores', `
:root {
  color-scheme: ${light ? 'light' : 'dark'} !important;
  --toolbox-bgcolor: ${c.frame} !important;
  --toolbox-bgcolor-inactive: ${c.frame} !important;
  --toolbox-textcolor: ${c.text} !important;
  --toolbox-textcolor-inactive: ${c.text} !important;
  --lwt-accent-color: ${c.frame} !important;
  --lwt-text-color: ${c.text} !important;
  --toolbar-bgcolor: ${c.toolbar} !important;
  --toolbar-color: ${c.text} !important;
  --toolbarbutton-icon-fill: ${c.text} !important;
  --tab-selected-bgcolor: ${c.tabSelected} !important;
  --tab-selected-textcolor: ${c.text} !important;
  --toolbar-field-background-color: ${c.field} !important;
  --toolbar-field-color: ${c.text} !important;
  --toolbar-field-focus-background-color: ${c.field} !important;
  --toolbar-field-focus-color: ${c.text} !important;
  --toolbar-field-focus-border-color: ${c.accent} !important;
  --focus-outline-color: ${c.accent} !important;
  --arrowpanel-background: ${c.popup} !important;
  --arrowpanel-color: ${c.text} !important;
  --panel-background: ${c.popup} !important;
  --panel-color: ${c.text} !important;
  --urlbarView-highlight-background: ${c.accent} !important;
  --urlbarView-highlight-color: ${onColor(c.accent)} !important;
  --sidebar-background-color: ${c.frame} !important;
  --sidebar-text-color: ${c.text} !important;
}
#navigator-toolbox, #titlebar, #TabsToolbar, #sidebar-main, sidebar-main {
  background-color: ${c.frame} !important;
  color: ${c.text} !important;
}
#nav-bar, #PersonalToolbar, #sidebar-box, #sidebar-header {
  background-color: ${c.toolbar} !important;
  color: ${c.text} !important;
}
.tabbrowser-tab { color: ${c.text} !important; }
.tabbrowser-tab:is([selected], [visuallyselected], [multiselected]) .tab-background {
  background: ${c.tabSelected} !important;
}
.tabbrowser-tab:not([selected], [visuallyselected]):hover .tab-background {
  background: ${mix(c.text, 10)} !important;
}
menupopup, panel {
  --panel-background: ${c.popup} !important;
  --panel-color: ${c.text} !important;
  --menu-background-color: ${c.popup} !important;
  --menu-color: ${c.text} !important;
  --menuitem-hover-background-color: ${mix(c.accent, 25)} !important;
}
::selection { background-color: ${c.accent} !important; color: ${onColor(c.accent)} !important; }`);

  const v = c.tabsPosition === 'vertical';
  const r = `${c.tabRadius}px`;
  add('Abas: formato', `
:root { --tab-border-radius: ${r} !important; }
.tabbrowser-tab .tab-background { border-radius: ${r} !important; box-shadow: none !important; outline: none !important; }`);
  if (c.tabStyle === 'pill') {
    add('Abas: estilo pílula', `
.tabbrowser-tab .tab-background { margin-block: ${v ? '2px' : '5px'} !important; }
.tabbrowser-tab:is([selected], [visuallyselected]) .tab-background { box-shadow: 0 1px 4px ${mix('#000000', 35)} !important; }`);
  } else if (c.tabStyle === 'underline') {
    add('Abas: linha de destaque', `
.tabbrowser-tab:is([selected], [visuallyselected]) .tab-background {
  box-shadow: inset ${v ? `3px 0 0 0 ${c.accent}` : `0 -2px 0 0 ${c.accent}`} !important;
}`);
  } else if (c.tabStyle === 'boxed') {
    add('Abas: caixa com borda', `
.tabbrowser-tab .tab-background { border: 1px solid ${mix(c.text, 18)} !important; }
.tabbrowser-tab:is([selected], [visuallyselected]) .tab-background { border-color: ${c.accent} !important; }`);
  }
  if (!v && c.tabMinWidth !== DEFAULTS.tabMinWidth) add('Abas: largura mínima', `.tabbrowser-tab:not([pinned]) { min-width: ${c.tabMinWidth}px !important; }`);
  if (c.closeButtons === 'hover') add('Abas: botão de fechar só com o mouse em cima', `.tabbrowser-tab:not(:hover, [pinned]) .tab-close-button { display: none !important; }`);
  if (c.closeButtons === 'never') add('Abas: sem botão de fechar', `.tabbrowser-tab .tab-close-button { display: none !important; }`);
  if (!v && c.hideListAll) add('Abas: sem o botão "listar todas"', `#alltabs-button { display: none !important; }`);

  add('Barra de endereço e botões', `
#urlbar-background, #searchbar { border-radius: ${c.urlRadius}px !important; }
#urlbar[focused] #urlbar-background { outline-color: ${c.accent} !important; }
:root { --toolbarbutton-border-radius: ${c.buttonRadius}px !important; }${c.urlCenter ? `
#urlbar:not([focused]) :is(#urlbar-input, .urlbar-input) { text-align: center !important; }` : ''}`);
  const hide = [c.hideFirefoxView && '#firefox-view-button', c.hideHome && '#home-button', c.hideStar && '#star-button-box', c.hideReader && '#reader-mode-button'].filter(Boolean);
  if (hide.length) add('Botões escondidos', `${hide.join(',\n')} { display: none !important; }`);

  const font = FONT_STACK[c.font];
  if (font || c.fontSize !== DEFAULTS.fontSize) {
    add('Fonte da interface', `
#navigator-toolbox, #sidebar-main, sidebar-main, menupopup, panel, #urlbar-input, .urlbar-input {
${font ? `  font-family: ${font} !important;\n` : ''}${c.fontSize !== DEFAULTS.fontSize ? `  font-size: ${c.fontSize}px !important;\n` : ''}}`);
  }
  add('Menus', `
menupopup, panel { --panel-border-radius: ${c.menuRadius}px !important; --arrowpanel-border-radius: ${c.menuRadius}px !important; }
menupopup > :is(menuitem, menu) { border-radius: ${Math.max(0, c.menuRadius - 4)}px !important; }`);

  return wrap('css', L.join('\n').trim());
}

// ------------------------------------------------------------------ userContent.css (nova aba)
export function userContent(input) {
  const c = normalize(input);
  const bg = c.ntBg === 'color' ? c.ntColor
    : c.ntBg === 'gradient' ? `linear-gradient(135deg, ${c.ntColor}, ${c.ntColor2})`
    : c.ntBg === 'image' && imageExt(c.ntImage) ? `linear-gradient(rgba(0, 0, 0, ${(c.ntDim / 100).toFixed(2)}), rgba(0, 0, 0, ${(c.ntDim / 100).toFixed(2)})), url("raposa-fundo.${imageExt(c.ntImage)}") center / cover no-repeat fixed`
    : c.frame;
  const solid = c.ntBg === 'color' || c.ntBg === 'gradient' ? c.ntColor : c.frame;
  const rules = [`
  :root, body {
    --newtab-background-color: ${solid} !important;
    --newtab-background-color-secondary: ${c.toolbar} !important;
    --newtab-text-primary-color: ${c.ntText} !important;
    --newtab-primary-action-background: ${c.accent} !important;
  }
  body { background: ${bg} !important; color: ${c.ntText} !important; }`];
  if (c.ntHideLogo) rules.push('  .logo-and-wordmark-wrapper, .logo-and-wordmark { display: none !important; }');
  if (c.ntShortcutRows > 0 && c.ntTileRadius !== DEFAULTS.ntTileRadius) rules.push(`  .top-site-outer :is(.tile, .top-site-icon, .tile .icon-wrapper) { border-radius: ${c.ntTileRadius}px !important; }`);
  if (c.ntGreeting.trim()) {
    rules.push(`  .outer-wrapper main::before {
    content: ${cssString(c.ntGreeting.trim())};
    display: block;
    text-align: center;
    font-size: 2.4rem;
    font-weight: 300;
    margin: 0 0 28px;
    color: ${c.ntText};
  }`);
  }
  const css = `/* Nova aba (about:newtab e about:home) */\n@-moz-document url("about:newtab"), url("about:home") {\n${rules.join('\n')}\n}`;
  return wrap('css', css);
}

// ------------------------------------------------------------------ user.js (about:config)
/** Lista de [preferência, valor, comentário] */
export function prefs(input) {
  const c = normalize(input);
  const P = [];
  const p = (name, value, why = '') => P.push([name, value, why]);
  p('toolkit.legacyUserProfileCustomizations.stylesheets', true, 'deixa o Firefox ler o userChrome.css e o userContent.css');
  if (c.tabsPosition === 'vertical') { p('sidebar.revamp', true, 'barra lateral nova'); p('sidebar.verticalTabs', true, 'abas na lateral'); }
  if (c.density === 'compact') { p('browser.compactmode.show', true, 'libera a densidade compacta'); p('browser.uidensity', 1, 'densidade compacta'); }
  if (c.density === 'touch') p('browser.uidensity', 2, 'densidade para toque');
  if (c.bookmarks !== 'newtab') p('browser.toolbars.bookmarks.visibility', c.bookmarks, 'barra de favoritos');

  if (!c.ntSearch) p('browser.newtabpage.activity-stream.showSearch', false, 'nova aba sem pesquisa');
  if (c.ntShortcutRows === 0) p('browser.newtabpage.activity-stream.feeds.topsites', false, 'nova aba sem atalhos');
  else if (c.ntShortcutRows !== 1) p('browser.newtabpage.activity-stream.topSitesRows', c.ntShortcutRows, 'linhas de atalhos');
  p('browser.newtabpage.activity-stream.feeds.section.topstories', c.ntStories, 'matérias recomendadas');
  p('browser.newtabpage.activity-stream.showWeather', c.ntWeather, 'clima na nova aba');

  if (c.smoothScroll) { p('general.smoothScroll', true); p('general.smoothScroll.msdPhysics.enabled', true, 'rolagem com física suave'); }
  if (c.unloadTabs) p('browser.tabs.unloadOnLowMemory', true, 'descarrega abas paradas quando falta memória');
  if (c.sessionLess) p('browser.sessionstore.interval', 60000, 'salva a sessão a cada 60 s');
  if (c.restoreSession) p('browser.startup.page', 3, 'reabre as abas da última vez');
  if (c.insertAfter) p('browser.tabs.insertAfterCurrent', true, 'links novos ao lado da aba atual');
  if (c.noCloseWarn) { p('browser.tabs.warnOnClose', false); p('browser.warnOnQuitShortcut', false); }
  if (c.keepWindow) p('browser.tabs.closeWindowWithLastTab', false);
  if (c.ctrlTabRecent) p('browser.ctrlTab.sortByRecentlyUsed', true);
  if (c.noAI) { p('browser.ml.chat.enabled', false, 'sem chatbot de IA'); p('browser.ml.chat.sidebar', false); }

  if (c.noTelemetry) {
    for (const n of ['datareporting.healthreport.uploadEnabled', 'datareporting.policy.dataSubmissionEnabled', 'toolkit.telemetry.enabled', 'toolkit.telemetry.unified', 'toolkit.telemetry.archive.enabled', 'app.shield.optoutstudies.enabled', 'app.normandy.enabled', 'browser.discovery.enabled', 'browser.crashReports.unsubmittedCheck.autoSubmit2']) p(n, false, n.startsWith('datareporting.health') ? 'sem telemetria e estudos' : '');
  }
  if (c.noSponsored) {
    for (const n of ['browser.newtabpage.activity-stream.showSponsored', 'browser.newtabpage.activity-stream.showSponsoredTopSites', 'browser.newtabpage.activity-stream.system.showSponsored', 'browser.urlbar.suggest.quicksuggest.sponsored']) p(n, false, n.endsWith('.showSponsored') && n.includes('activity-stream.showSponsored') ? 'sem patrocinados' : '');
  }
  if (c.noRecommend) {
    for (const n of ['browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons', 'browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features', 'extensions.htmlaboutaddons.recommendations.enabled']) p(n, false, n.endsWith('cfr.addons') ? 'sem recomendações' : '');
  }
  if (c.strictTracking) p('browser.contentblocking.category', 'strict', 'proteção rigorosa contra rastreamento');
  if (c.httpsOnly) p('dom.security.https_only_mode', true, 'modo só HTTPS');
  if (c.gpc) p('privacy.globalprivacycontrol.enabled', true, 'Global Privacy Control');
  if (DOH[c.doh]) { p('network.trr.mode', 2, 'DNS seguro (usa o normal se o seguro falhar)'); p('network.trr.uri', DOH[c.doh]); p('network.trr.custom_uri', DOH[c.doh]); }
  return P;
}

const prefValue = (v) => (typeof v === 'string' ? JSON.stringify(v) : String(v));

export function userJs(input) {
  const lines = prefs(input).map(([n, v, why]) => `user_pref(${JSON.stringify(n)}, ${prefValue(v)});${why ? ` // ${why}` : ''}`);
  return wrap('js', lines.join('\n'));
}

function wrap(kind, body) {
  const open = kind === 'css' ? '/* ' : '// ';
  const close = kind === 'css' ? ' */' : '';
  return `${open}${BEGIN} (Raposa ${VERSION}: não edite entre estas marcas; o instalador substitui este trecho)${close}\n${body}\n${open}${END}${close}\n`;
}

// ------------------------------------------------------------------ scripts para Windows
const PS_COMMON = String.raw`$ErrorActionPreference = 'Stop'
try { $Host.UI.RawUI.WindowTitle = 'Raposa' } catch { }
$BEGIN = '=== RAPOSA INICIO ==='
$END = '=== RAPOSA FIM ==='
$NL = [Environment]::NewLine
$UTF8 = New-Object System.Text.UTF8Encoding($false)

function Say([string]$t, [string]$c = 'Gray') { Write-Host $t -ForegroundColor $c }
function Fail([string]$t) { Say ''; Say $t 'Red'; Say ''; exit 1 }
function Read-Text([string]$f) { if (Test-Path -LiteralPath $f) { return [IO.File]::ReadAllText($f) }; return '' }
function Write-Text([string]$f, [string]$t) { [IO.File]::WriteAllText($f, $t, $UTF8) }

# Tira o trecho do Raposa (entre as marcas) e deixa o resto do arquivo como estava
function Remove-Block([string]$text) {
  $p = '(?s)[^\r\n]*' + [regex]::Escape($BEGIN) + '.*?' + [regex]::Escape($END) + '[^\r\n]*(\r?\n)?'
  return [regex]::Replace($text, $p, '')
}
function Get-BlockPrefs([string]$text) {
  $names = @()
  $m = [regex]::Match($text, '(?s)' + [regex]::Escape($BEGIN) + '.*?' + [regex]::Escape($END))
  if ($m.Success) { foreach ($x in [regex]::Matches($m.Value, 'user_pref\("([^"]+)"')) { $names += $x.Groups[1].Value } }
  return ,$names
}
# Apaga do prefs.js as preferencias que o Raposa tinha colocado (assim elas voltam ao padrao)
function Clear-Prefs([string]$prof, $names) {
  $pj = Join-Path $prof 'prefs.js'
  if ($names.Count -eq 0 -or -not (Test-Path -LiteralPath $pj)) { return 0 }
  $keep = New-Object System.Collections.Generic.List[string]
  $removed = 0
  foreach ($l in [IO.File]::ReadAllLines($pj)) {
    if (($l -match '^\s*user_pref\("([^"]+)"') -and ($names -contains $Matches[1])) { $removed++ } else { $keep.Add($l) }
  }
  [IO.File]::WriteAllLines($pj, $keep.ToArray(), $UTF8)
  return $removed
}
function Wait-FirefoxClosed {
  while (Get-Process -Name firefox -ErrorAction SilentlyContinue) {
    Say 'O Firefox está aberto. Feche todas as janelas dele antes de continuar.' 'Yellow'
    $r = Read-Host 'Aperte Enter depois de fechar (ou digite F para fechar o Firefox agora)'
    if ($r -match '^[fF]') { Get-Process -Name firefox -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep -Seconds 2 }
  }
}
# Lê o profiles.ini e devolve os perfis do Firefox deste usuário do Windows
function Get-Profiles {
  $root = Join-Path $env:APPDATA 'Mozilla\Firefox'
  $ini = Join-Path $root 'profiles.ini'
  if (-not (Test-Path -LiteralPath $ini)) { Fail 'Não encontrei o Firefox neste usuário do Windows. Abra o Firefox pelo menos uma vez e rode de novo.' }
  $sections = @()
  $cur = $null
  foreach ($line in [IO.File]::ReadAllLines($ini)) {
    $l = $line.Trim()
    if ($l -match '^\[(.+)\]$') { $cur = @{ Section = $Matches[1] }; $sections += $cur; continue }
    if (($cur -ne $null) -and ($l -match '^([^=]+)=(.*)$')) { $cur[$Matches[1]] = $Matches[2] }
  }
  $inst = $sections | Where-Object { $_.Section -like 'Install*' -and $_['Default'] } | Select-Object -First 1
  $list = @()
  foreach ($s in $sections) {
    if (($s.Section -notlike 'Profile*') -or (-not $s['Path'])) { continue }
    if ($s['IsRelative'] -eq '1') { $full = Join-Path $root ($s['Path'] -replace '/', '\') } else { $full = $s['Path'] }
    $isDef = $false
    if ($inst) { $isDef = ($s['Path'] -eq $inst['Default']) } elseif ($s['Default'] -eq '1') { $isDef = $true }
    $name = $s['Name']; if (-not $name) { $name = $s.Section }
    $list += New-Object PSObject -Property @{ Name = $name; Path = $full; Default = $isDef }
  }
  return ,$list
}
function Select-FirefoxProfile($list, [string]$question) {
  if ($list.Count -eq 0) { Fail 'Nenhum perfil do Firefox encontrado.' }
  $def = 0
  for ($i = 0; $i -lt $list.Count; $i++) { if ($list[$i].Default) { $def = $i } }
  if ($list.Count -eq 1) { return $list[0] }
  Say $question 'Cyan'
  for ($i = 0; $i -lt $list.Count; $i++) {
    $mark = ''
    if ($i -eq $def) { $mark = '   (o que o Firefox abre normalmente)' }
    Say ('  ' + ($i + 1) + ') ' + $list[$i].Name + $mark)
  }
  $r = Read-Host ('Número do perfil [Enter = ' + ($def + 1) + ']')
  if (($r -match '^\d+$') -and ([int]$r -ge 1) -and ([int]$r -le $list.Count)) { return $list[[int]$r - 1] }
  return $list[$def]
}
`;

export const INSTALL_PS1 = String.raw`# Raposa: instala a sua personalização no Firefox (Windows)
# Seguro: faz cópia de segurança e só mexe no trecho marcado como RAPOSA.
` + PS_COMMON + String.raw`
trap { Say ''; Say ('Erro: ' + $_.Exception.Message) 'Red'; exit 1 }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Say ''
Say '  Raposa - instalando a sua personalização no Firefox' 'Cyan'
Say ''
if (-not (Test-Path -LiteralPath (Join-Path $here 'user.js'))) { Fail 'Arquivos do Raposa não encontrados. Extraia o .zip inteiro numa pasta antes de rodar o instalar.bat.' }
Wait-FirefoxClosed
$p = Select-FirefoxProfile (Get-Profiles) 'Em qual perfil do Firefox instalar?'
$prof = $p.Path
if (-not (Test-Path -LiteralPath $prof)) { Fail ('A pasta do perfil não existe: ' + $prof) }
Say ('Perfil: ' + $p.Name) 'DarkGray'

# 1) cópia de segurança do que já existia
$chrome = Join-Path $prof 'chrome'
$backup = Join-Path $prof ('raposa\backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Force -Path $backup | Out-Null
foreach ($rel in @('user.js', 'prefs.js', 'chrome\userChrome.css', 'chrome\userContent.css')) {
  $src = Join-Path $prof $rel
  if (Test-Path -LiteralPath $src) { Copy-Item -LiteralPath $src -Destination (Join-Path $backup ($rel -replace '\\', '_')) -Force }
}

# 2) desfaz as preferências de uma instalação anterior do Raposa
$userJs = Join-Path $prof 'user.js'
$undone = Clear-Prefs $prof (Get-BlockPrefs (Read-Text $userJs))

# 3) grava os trechos novos (o resto dos arquivos fica como estava)
New-Item -ItemType Directory -Force -Path $chrome | Out-Null
$pairs = @(
  @('user.js', $userJs),
  @('chrome\userChrome.css', (Join-Path $chrome 'userChrome.css')),
  @('chrome\userContent.css', (Join-Path $chrome 'userContent.css'))
)
foreach ($pair in $pairs) {
  $block = (Read-Text (Join-Path $here $pair[0])).Trim()
  $target = $pair[1]
  $rest = (Remove-Block (Read-Text $target)).TrimEnd()
  if ($block) {
    if ($rest) { $rest = $rest + $NL + $NL }
    Write-Text $target ($rest + $block + $NL)
  } elseif ($rest) {
    Write-Text $target ($rest + $NL)
  } elseif (Test-Path -LiteralPath $target) {
    Remove-Item -LiteralPath $target -Force
  }
}

# 4) imagem de fundo da nova aba
Get-ChildItem -LiteralPath $chrome -Filter 'raposa-fundo.*' -ErrorAction SilentlyContinue | Remove-Item -Force
$pkgChrome = Join-Path $here 'chrome'
if (Test-Path -LiteralPath $pkgChrome) { Get-ChildItem -LiteralPath $pkgChrome -Filter 'raposa-fundo.*' | Copy-Item -Destination $chrome -Force }

# 5) guarda o removedor dentro do perfil (caso você apague o .zip)
$keep = Join-Path $prof 'raposa'
Copy-Item -LiteralPath (Join-Path $here 'remover.ps1') -Destination $keep -Force
Copy-Item -LiteralPath (Join-Path $here 'remover.bat') -Destination $keep -Force

Say ''
Say 'Pronto! A personalização foi instalada.' 'Green'
Say ('Cópia de segurança dos arquivos antigos: ' + $backup) 'DarkGray'
Say ('Para desfazer: rode o remover.bat (no .zip ou em ' + $keep + ')') 'DarkGray'
Say ''
$r = Read-Host 'Abrir o Firefox agora? (S/n)'
if ($r -notmatch '^[nN]') { try { Start-Process 'firefox' } catch { Say 'Abra o Firefox pelo menu Iniciar.' 'Yellow' } }
`;

export const REMOVE_PS1 = String.raw`# Raposa: remove a personalização e volta o Firefox ao normal (Windows)
` + PS_COMMON + String.raw`
trap { Say ''; Say ('Erro: ' + $_.Exception.Message) 'Red'; exit 1 }
Say ''
Say '  Raposa - removendo a personalização do Firefox' 'Cyan'
Say ''
Wait-FirefoxClosed
$found = @()
foreach ($pr in (Get-Profiles)) {
  $txt = (Read-Text (Join-Path $pr.Path 'user.js')) + (Read-Text (Join-Path $pr.Path 'chrome\userChrome.css')) + (Read-Text (Join-Path $pr.Path 'chrome\userContent.css'))
  if ($txt.Contains($BEGIN)) { $found += $pr }
}
if ($found.Count -eq 0) { Say 'Não encontrei o Raposa em nenhum perfil. Nada para remover.' 'Green'; exit 0 }
$p = Select-FirefoxProfile $found 'O Raposa está instalado em mais de um perfil. Remover de qual?'
$prof = $p.Path
$userJs = Join-Path $prof 'user.js'
$undone = Clear-Prefs $prof (Get-BlockPrefs (Read-Text $userJs))
foreach ($f in @($userJs, (Join-Path $prof 'chrome\userChrome.css'), (Join-Path $prof 'chrome\userContent.css'))) {
  if (-not (Test-Path -LiteralPath $f)) { continue }
  $rest = (Remove-Block (Read-Text $f)).Trim()
  if ($rest) { Write-Text $f ($rest + $NL) } else { Remove-Item -LiteralPath $f -Force }
}
$chrome = Join-Path $prof 'chrome'
if (Test-Path -LiteralPath $chrome) {
  Get-ChildItem -LiteralPath $chrome -Filter 'raposa-fundo.*' | Remove-Item -Force
  if (-not (Get-ChildItem -LiteralPath $chrome -Force)) { Remove-Item -LiteralPath $chrome -Force }
}
Say ''
Say ('Pronto! O Firefox voltou ao normal (' + $undone + ' preferência(s) desfeitas).') 'Green'
Say 'As cópias de segurança continuam em: raposa\backup-* dentro da pasta do perfil.' 'DarkGray'
Say ''
`;

const bat = (ps1) => ['@echo off', 'title Raposa', 'cd /d "%~dp0"', `powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0${ps1}"`, 'echo.', 'pause', ''].join('\r\n');
const crlf = (s) => s.replace(/\r?\n/g, '\r\n');

export function readme(cfg) {
  return crlf(`RAPOSA - sua personalização do Firefox
======================================

COMO INSTALAR
1. Extraia este .zip inteiro numa pasta (botão direito > Extrair tudo).
2. Dê dois cliques em instalar.bat.
   - Se o Windows avisar "O Windows protegeu o computador", clique em
     "Mais informações" > "Executar assim mesmo". O script é só texto:
     dá para abrir no Bloco de Notas e ler tudo o que ele faz.
3. Se o Firefox estiver aberto, o instalador pede para fechar.
4. Abra o Firefox. Pronto!

COMO REMOVER
Dê dois cliques em remover.bat (está aqui e também na pasta do perfil,
em "raposa"). Ele tira só o que o Raposa colocou e desfaz as
configurações. O resto do seu Firefox fica como estava.

O QUE TEM AQUI
- chrome\\userChrome.css   aparência da interface (abas, barras, menus)
- chrome\\userContent.css  aparência da nova aba
- user.js                 configurações (about:config)
- raposa-config.json      sua configuração: dá para importar de volta no site
- instalar.ps1 / .bat     instalador
- remover.ps1 / .bat      removedor

SEGURANÇA
O instalador faz uma cópia de segurança dos seus arquivos em
<perfil>\\raposa\\backup-<data> e só mexe no trecho entre as marcas
"${BEGIN}" e "${END}". Se você já tinha um userChrome.css,
ele continua lá.

OBSERVAÇÃO
O Firefox muda a interface de tempos em tempos. Se alguma parte do
visual parar de funcionar depois de uma atualização, gere de novo no
site e reinstale.

Gerado em ${new Date().toLocaleString('pt-BR')} - ${Object.keys(diff(normalize(cfg))).length} opção(ões) personalizadas.
`);
}

const BOM = '\ufeff';

/** Todos os arquivos do pacote. Devolve [{ path, data }] (data: string ou Uint8Array). */
export function buildPackage(input) {
  const cfg = normalize(input);
  const files = [
    { path: 'LEIA-ME.txt', data: readme(cfg) },
    { path: 'instalar.bat', data: bat('instalar.ps1') },
    { path: 'remover.bat', data: bat('remover.ps1') },
    { path: 'instalar.ps1', data: BOM + crlf(INSTALL_PS1) },
    { path: 'remover.ps1', data: BOM + crlf(REMOVE_PS1) },
    { path: 'user.js', data: userJs(cfg) },
    { path: 'chrome/userChrome.css', data: userChrome(cfg) },
    { path: 'chrome/userContent.css', data: userContent(cfg) },
    { path: 'raposa-config.json', data: `${JSON.stringify({ raposa: VERSION, config: { ...diff(cfg), ...(cfg.ntImage ? { ntImage: cfg.ntImage } : {}) } }, null, 2)}\n` },
  ];
  const ext = cfg.ntBg === 'image' ? imageExt(cfg.ntImage) : null;
  if (ext) {
    const b64 = cfg.ntImage.split(',')[1];
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    files.push({ path: `chrome/raposa-fundo.${ext}`, data: bytes });
  }
  return files;
}
