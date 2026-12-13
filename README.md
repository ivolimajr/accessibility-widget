# Accessibility Widget

Widget de preferências de acessibilidade para páginas HTML e SPAs, incluindo Angular. A versão `0.1.0-beta` deriva do Accessify e oferece um painel em português brasileiro. Os efeitos são ativados pelo usuário e complementam os recursos de acessibilidade da aplicação.

## Funcionalidades

- Aumentar e diminuir o texto de 80% a 200%, em passos de 10%.
- Ativar ou desativar alto contraste, destaque de links e redução de animações.
- Restaurar as configurações originais da aplicação e limpar a preferência gravada pelo widget.

O painel abre pelo botão flutuante, aceita navegação por Tab e Shift+Tab e fecha pelo botão de fechar ou por Escape enquanto o foco estiver no widget. Ao abrir, o foco vai para o botão de fechar. Ao fechar, retorna ao botão flutuante. O painel é não modal e permite retornar ao restante da página por teclado.

## Desenvolvimento e atualização

Requer Node.js 20 ou superior e npm.

```bash
npm ci
npm run build
```

O esbuild gera `dist/accessibility.min.js` com JavaScript, CSS, SVGs e a licença MIT no cabeçalho. A versão vem de `package.json` e fica disponível em `AccessibilityWidget.version`. O arquivo é autossuficiente e o widget não faz requisições, não envia telemetria e não usa dependências em execução.

Para atualizar, faça as alterações em `src/`, atualize a versão em `package.json` e sincronize o lockfile com `npm install --package-lock-only`. Atualize o changelog, execute o build e os testes, e substitua a cópia de `accessibility.min.js` em cada aplicação. Use o versionamento de cache da aplicação se o navegador puder reutilizar uma cópia antiga.

## Integração

**HTML.** Copie `dist/accessibility.min.js` para a pasta pública `assets/` e inclua a tag no HTML da página.

```html
<script
  src="assets/accessibility.min.js"
  data-color="#1456BC"
  data-position="center-right"
  data-language="pt-BR"
  defer>
</script>
```

**Angular.** Coloque o arquivo em `public/assets/` quando o projeto copiar `public/` para a saída do build. Em projetos que declaram `src/assets` em `angular.json`, copie o arquivo para `src/assets/`. Use a mesma tag em `src/index.html`, antes do fechamento de `body`. O caminho é resolvido a partir do `<base href>` da aplicação. O widget inicializa uma vez e acompanha o conteúdo em DOM normal conforme as rotas mudam.

| Atributo opcional | Valores | Padrão |
| --- | --- | --- |
| `data-color` | Hexadecimal de seis dígitos | `#1456BC` |
| `data-position` | `center-right` (meio da lateral direita), `bottom-right` (canto inferior direito) ou `bottom-left` (canto inferior esquerdo) | `center-right` |
| `data-language` | `pt-BR` | `pt-BR` |

Valores ausentes ou inválidos usam o padrão. As preferências ficam no navegador e são compartilhadas por páginas da mesma origem. Se o `localStorage` estiver indisponível, funcionam em memória durante a visita.

### Política de segurança de conteúdo (CSP)

Autorize o JS pela política de scripts aplicável à página. O arquivo cria dois elementos `<style>`, um para o Shadow DOM e outro para os efeitos da página. Se a política exigir nonce, gere um nonce no servidor por resposta, autorize-o em `style-src-elem` (ou `style-src`, quando a primeira estiver ausente) e coloque o mesmo valor no atributo `nonce` da tag do script. Quando a tag já usa um nonce para `script-src`, autorize o mesmo valor também para estilos. O widget repassa o nonce às duas folhas. Um hash fixo de estilo não cobre as regras geradas pelas preferências. Em uma política que só permita folhas externas, a integração de arquivo único requer que a aplicação autorize esse nonce. A construção da interface usa APIs do DOM sem `innerHTML`.

## Demonstração e validação

Após o build, abra `examples/index.html` ou sirva o repositório com `python -m http.server 8000` e acesse `http://localhost:8000/examples/`. Use um servidor local para validar a persistência, pois o comportamento de armazenamento em URLs `file:` varia entre navegadores.

```bash
npx playwright install chromium
npm test
```

O comando de teste recompila o artefato e usa Chromium em modo headless. É possível usar um executável Chromium existente com a variável de ambiente `WIDGET_CHROMIUM_PATH`. Os testes cobrem inicialização e duplicidade, efeitos e restauração, preferências persistentes e armazenamento indisponível, teclado e foco, painel com rolagem em viewport de 320 × 320 CSS px, conteúdo dinâmico, ausência de requisições externas e erros de console, e CSP com nonce e Trusted Types.

## Limitações da beta

- O tamanho de texto ajusta a fonte raiz e afeta tamanhos que dependem dela, como `rem` e tamanhos herdados que partem da raiz. Fontes explicitamente fixadas em `px` podem permanecer iguais. Medidas de layout em `rem` também acompanham a alteração. O valor base é medido quando o widget aplica as preferências.
- Os efeitos de página atuam no DOM normal. Iframes, Shadow DOM de terceiros, imagens e conteúdo desenhado em canvas têm alcance limitado ou mantêm sua própria aparência. Regras de maior precedência no site podem prevalecer.
- Alto contraste prioriza texto claro sobre fundo escuro e remove imagens de fundo CSS no conteúdo abrangido. A redução encurta animações e transições CSS e desativa rolagem suave por CSS. Animação dirigida por JavaScript, vídeo e GIF seguem suas próprias regras.
- A WCAG 2.2 AA orientou a implementação do painel. A cobertura automatizada verifica comportamento e semântica em Chromium. Ainda faltam validação com leitores de tela, revisão manual completa da WCAG, checagem em Firefox e Safari e homologação nas três aplicações consumidoras.

## Origem, licença e créditos

Fork do [Accessify](https://github.com/VladiKonovalov/Accessify), de VladiKonovalov e colaboradores. A versão original inclui uma barra modular, ícones SVG, persistência em `localStorage`, efeitos em CSS e várias saídas de build. O manifesto anterior declarava Rollup, Jest, uma dependência `accessify` e jQuery opcional. A beta reaproveita as formas SVG, a estratégia de preferências locais, o destaque por sublinhado e os limites de texto. A interface foi reduzida para o escopo da beta e isolada em Shadow DOM. A licença MIT e os créditos originais estão em [LICENSE](LICENSE). O histórico original permanece no fork.
