<div align="center">

<img src="icon.svg" width="84" alt="Raposa" />

# Raposa

**Personalize o Firefox do seu jeito, veja o resultado na hora e instale com dois cliques.**

Um editor visual para o Firefox: cores, abas, barra de endereço, menus, página de nova aba, desempenho e privacidade, com **pré-visualização ao vivo** num Firefox simulado. No final ele gera um **instalador para Windows** (e o **removedor**, para voltar tudo ao normal).

[![CI](https://github.com/GabrielDlara22/raposa/actions/workflows/deploy.yml/badge.svg)](https://github.com/GabrielDlara22/raposa/actions)
![zero dependências](https://img.shields.io/badge/depend%C3%AAncias-0-ff8a3d)
![licença](https://img.shields.io/badge/licen%C3%A7a-MIT-5aa9ff)

### [▶ Abrir o Raposa](https://gabrieldlara22.github.io/raposa)

<img src="docs/cafe.jpg" alt="Raposa com o tema Café" width="900" />

</div>

---

## Por que existe

O Firefox é o navegador mais personalizável que existe. Dá para mudar praticamente tudo com os arquivos `userChrome.css`, `userContent.css` e `user.js`, mas isso exige escrever CSS, descobrir os seletores certos, achar a pasta do perfil e ligar uma opção escondida no `about:config`. Quase ninguém faz.

O Raposa transforma isso em **botões, cores e controles deslizantes**:

1. você escolhe um tema pronto (ou começa do zero) e ajusta o que quiser;
2. a prévia mostra o resultado na hora, com abas que dá para clicar, nova aba, página de exemplo e menu;
3. você baixa um `.zip` com os arquivos e um **instalador** que faz o resto.

## O que dá para mudar

| | |
|---|---|
| 🎨 **Cores** | fundo da janela, barra de ferramentas, aba ativa, barra de endereço, menus, texto e cor de destaque |
| 🗂️ **Abas** | em cima ou **na lateral** (abas verticais nativas), estilo (pílula, linha de destaque, caixa), arredondamento, densidade compacta, largura mínima, botão de fechar só ao passar o mouse |
| 🧭 **Barra de ferramentas** | arredondamento da barra de endereço e dos botões, texto centralizado, esconder botões (Firefox View, Início, estrela, modo leitura), barra de favoritos, fonte e tamanho, cantos dos menus |
| 🆕 **Nova aba** | fundo em cor, degradê ou **imagem do seu computador**, mensagem de boas-vindas, pesquisa, linhas de atalhos, cantos dos atalhos, matérias, clima e logotipo |
| ⚡ **Desempenho** | rolagem suave mais macia, descarregar abas paradas, menos gravação no disco, reabrir a sessão, abrir links ao lado, Ctrl+Tab por uso recente, desligar o chatbot de IA |
| 🔒 **Privacidade** | sem telemetria e estudos, sem patrocinados, sem recomendações, proteção rigorosa, modo só HTTPS, GPC e **DNS seguro** (Cloudflare, Quad9, Google ou AdGuard) |

São **9 temas prontos** para começar: Meia-noite, Café, Floresta, Preto OLED, Sakura, Terminal, Papel e Modo foco (abas laterais e zero distração).

<table>
<tr>
<td><img src="docs/temas.jpg" alt="Temas prontos" /><br><sub>Galeria de temas prontos</sub></td>
<td><img src="docs/foco.jpg" alt="Modo foco" /><br><sub>Modo foco: abas na lateral e nova aba limpa</sub></td>
</tr>
<tr>
<td><img src="docs/nova-aba.jpg" alt="Nova aba" /><br><sub>Nova aba com imagem de fundo e mensagem de boas-vindas</sub></td>
<td><img src="docs/arquivos.jpg" alt="Arquivos gerados" /><br><sub>Tudo que vai para o seu Firefox é texto, e dá para conferir antes</sub></td>
</tr>
</table>

## Instalar e remover

1. Clique em **⬇️ Baixar instalador** e extraia o `raposa-firefox.zip`.
2. Dê dois cliques em **`instalar.bat`**.
3. Abra o Firefox. 🦊

O instalador:
- acha o seu perfil do Firefox lendo o `profiles.ini` (e pergunta qual, se houver mais de um);
- espera o Firefox fechar (ou fecha para você, se pedir);
- faz **cópia de segurança** de `user.js`, `prefs.js`, `userChrome.css` e `userContent.css`;
- grava **só o trecho entre as marcas `RAPOSA`**. O que você já tinha nesses arquivos continua lá;
- reinstalar troca o trecho antigo pelo novo, sem duplicar.

Para desfazer, dois cliques em **`remover.bat`** (ele também fica guardado na pasta do perfil, em `raposa\`). O removedor apaga os trechos do Raposa e tira do `prefs.js` as preferências que ele tinha colocado, então o Firefox volta ao que era.

> O Windows pode mostrar "O Windows protegeu o computador" na primeira vez: clique em **Mais informações › Executar assim mesmo**. Os scripts são texto puro e dá para lê-los antes no Bloco de Notas (ou no botão **Ver arquivos** do site).

Outras ferramentas: **🔗 Copiar link** (manda a sua configuração para alguém), **📂 Importar** (o `raposa-config.json` que vem no .zip) e o progresso salvo automaticamente no navegador.

## Por que não uma extensão ou um tema `.xpi`?

Extensões e temas só podem ser instalados de forma permanente no Firefox se forem **assinados pela Mozilla**. Um arquivo gerado na hora não teria assinatura. Os arquivos do perfil (`userChrome.css`, `userContent.css` e `user.js`) são o caminho oficial para personalização avançada: não precisam de assinatura, não rodam nada em segundo plano e vão além do que um tema consegue (formato das abas, botões escondidos, configurações do `about:config`).

## Rodando o projeto

HTML, CSS e JavaScript puro, sem dependências:

```bash
git clone https://github.com/GabrielDlara22/raposa.git
cd raposa
npm start      # http://localhost:5173
npm test       # testes do gerador, do .zip e da lógica de instalar/remover
```

```
src/
├─ core/
│  ├─ options.js    todas as opções (tipo, padrão, validação)
│  ├─ presets.js    os temas prontos
│  ├─ generate.js   gera userChrome.css, userContent.css, user.js e os scripts .ps1/.bat
│  └─ zip.js        cria o .zip no navegador (com CRC32), sem biblioteca
└─ ui/
   ├─ app.js        painel, temas, importar/exportar, download
   └─ preview.js    o Firefox simulado da pré-visualização
```

## Limitações

- O instalador é **só para Windows** por enquanto. No Linux e no Mac dá para copiar os arquivos do `.zip` para a pasta do perfil manualmente (veja em `about:support` › *Pasta do perfil*).
- O Firefox muda a interface de tempos em tempos. Se algum detalhe do visual parar de funcionar depois de uma atualização, gere de novo e reinstale.
- A prévia é uma simulação fiel, mas não é o Firefox de verdade: pequenas diferenças são normais.

## Aviso

Projeto independente, sem ligação com a Mozilla. Firefox é marca registrada da Mozilla Foundation. O Raposa não usa o logotipo nem arquivos do Firefox.

## Licença

[MIT](LICENSE)
