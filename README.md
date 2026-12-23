# Prisma Shell, site

Landing page do [Prisma Shell](https://github.com/DnDev77/prisma-shell), um shell para o Windows 10.

Site: https://dndev77.github.io/prisma-landing/

Uma página estática, com uma seção por recurso e capturas reais do app. HTML e CSS puros, sem build e sem dependências. Para ver localmente, sirva a pasta:

```
npx serve .
```

| Arquivo | O que tem |
| --- | --- |
| `index.html` | A página |
| `style.css` | Layout e tipografia |
| `app.js` | Só o botão de copiar o comando de teste do instalador |
| `screens/` | Capturas feitas pelo próprio shell com `PrismaShell.exe --render-ui`, com dados de exemplo, em WebP. `home.jpg` é a imagem de prévia para redes sociais |
| `fonts/` | Inter, sob a SIL Open Font License 1.1 |

## Licença

[MIT](LICENSE). A fonte Inter vem do projeto [rsms/inter](https://github.com/rsms/inter) sob a [SIL Open Font License 1.1](fonts/OFL.txt).
