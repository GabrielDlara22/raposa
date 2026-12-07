# Como contribuir

Obrigado pelo interesse! 🦊

1. Faça um fork e crie uma branch: `git checkout -b feat/minha-opcao`
2. Rode `npm test` antes de mandar o PR.
3. **Opção nova?** Declare em `src/core/options.js` (seção, tipo, padrão, rótulo em português), gere o CSS/preferência em `src/core/generate.js`, mostre na prévia em `src/ui/preview.js` e escreva um teste em `tests/generate.test.js`.
4. **Tema novo?** Adicione em `src/core/presets.js` usando só opções que existem (o teste confere).
5. Mexeu nos scripts do Windows? Eles precisam continuar compatíveis com o **Windows PowerShell 5.1** (sem `??`, sem operador ternário, sem crase) e só podem mexer no trecho entre as marcas `RAPOSA`.
6. Use [Conventional Commits](https://www.conventionalcommits.org/pt-br/).

## Ideias

- Instalador para Linux e Mac (`.sh`)
- Mais temas prontos
- Barra de ferramentas que se esconde sozinha
- Ícones personalizados nos botões
