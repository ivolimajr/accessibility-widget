// Realce por sublinhado adaptado de stylesPageEffects.js do Accessify.
const page = 'body :not(accessibility-widget, svg, svg *, img, video, canvas, iframe)';
const links = 'body a:any-link';

export function applyFeatures(style, settings) {
  // Desative a folha durante a leitura para medir a fonte original, inclusive após trocas de tema.
  style.textContent = '';
  const rules = [];

  if (settings.textSize !== 100) {
    const baseSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    rules.push(`html:root { font-size: ${baseSize * (settings.textSize / 100)}px !important; }`);
  }

  if (settings.contrast) {
    rules.push(`
      html:root, body, ${page}, ${page}::before, ${page}::after {
        color: #fff !important;
        background-image: none !important;
        background-color: #111 !important;
        border-color: #fff !important;
        text-shadow: none !important;
      }
      ${links}, ${links} * { color: #ffeb68 !important; }
      :focus-visible { outline: 2px solid #ffeb68 !important; }
    `);
  }

  if (settings.links) {
    rules.push(`
      ${links} {
        text-decoration: underline solid 2px !important;
        text-underline-offset: 3px !important;
        outline: 2px solid currentColor !important;
        outline-offset: 2px !important;
      }
      ${links}:focus-visible { outline-style: dashed !important; }
    `);
  }

  if (settings.motion) {
    const elements = ':is(html, body, body :not(accessibility-widget))';
    rules.push(`
      ${elements}, ${elements}::before, ${elements}::after {
        animation-duration: .001ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .001ms !important;
        transition-delay: 0s !important;
        animation-delay: 0s !important;
        scroll-behavior: auto !important;
      }
    `);
  }

  style.textContent = rules.join('\n');
}
