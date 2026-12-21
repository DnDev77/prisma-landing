# Prisma Shell, site

Landing page do [Prisma Shell](https://github.com/DnDev77/prisma-shell), um shell novo para o Windows 10 feito para quem programa e joga.

Site: https://dndev77.github.io/prisma-landing/

A página é o próprio shell: o desktop do topo funciona (Dock que toca, Ilha, busca, Home com calculadora e comandos), os agentes rodam no terminal e pedem permissão pela Ilha, a cor de destaque muda a página inteira, os widgets são de verdade e o modo jogo tira tudo da frente. Os sons são sintetizados na hora com Web Audio, sem nenhum arquivo de áudio.

HTML, CSS e JavaScript puros, sem build e sem dependências. Para ver localmente, sirva a pasta:

```
npx serve .
```

| Arquivo | O que tem |
| --- | --- |
| `index.html` | A página e os ícones (sprite SVG) |
| `style.css` | Layout, tipografia, animações e a cor de destaque (`--accent`) |
| `app.js` | O desktop interativo, a Ilha, a busca, os agentes, o cubo, os widgets e o modo jogo |
| `sound.js` | Os sons, gerados com Web Audio |
| `screens/` | Capturas feitas pelo próprio shell, com dados de exemplo |
| `fonts/` | Inter, sob a SIL Open Font License 1.1 |

Atalhos: `/` abre a busca, `M` liga ou desliga o som, `Esc` fecha o que estiver aberto. Quem prefere menos movimento no sistema recebe a página sem animações.

## Licença

[MIT](LICENSE). A fonte Inter vem do projeto [rsms/inter](https://github.com/rsms/inter) sob a [SIL Open Font License 1.1](fonts/OFL.txt).
