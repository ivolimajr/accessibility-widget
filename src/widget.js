import { applyFeatures } from './features.js';
import { iconElement } from './icons.js';
import { defaults, loadSettings, saveSettings, MIN, MAX, STEP } from './preferences.js';
import css from './styles.css';

const script = document.currentScript;
const data = script?.dataset ?? {};
const hostName = 'accessibility-widget';

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function button(label, icon, onClick, iconOnly = false) {
  const attributes = { type: 'button' };
  if (iconOnly) attributes['aria-label'] = label;
  const btn = element('button', attributes, iconElement(icon));
  if (!iconOnly) btn.append(label);
  btn.addEventListener('click', onClick);
  return btn;
}

function foreground(hex) {
  const channels = hex.slice(1).match(/../g).map(pair => Number.parseInt(pair, 16) / 255);
  const [r, g, b] = channels.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
}

function mount() {
  if (document.querySelector(hostName)) return;

  let state = loadSettings();
  const language = data.language?.toLowerCase() === 'pt-br' ? data.language : 'pt-BR';
  const host = element(hostName, { lang: language });
  const shadow = host.attachShadow({ mode: 'open' });
  const uiStyle = element('style');
  const pageStyle = element('style');
  if (script?.nonce) {
    uiStyle.nonce = script.nonce;
    pageStyle.nonce = script.nonce;
  }

  const color = /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#1456BC';
  uiStyle.textContent = css + `:host{--aw-accent:${color};--aw-icon:${foreground(color)}}`;
  const positions = ['center-right', 'bottom-right', 'bottom-left'];
  const position = positions.includes(data.position) ? data.position : 'center-right';

  const title = element('h2', { id: 'aw-title' }, 'Acessibilidade');
  const panel = element('section', {
    id: 'aw-panel', role: 'dialog', 'aria-labelledby': 'aw-title', hidden: '',
  });
  const trigger = button('Preferências de acessibilidade', 'accessibility', () => setOpen(panel.hidden), true);
  trigger.className = 'trigger';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-haspopup', 'dialog');

  const close = button('Fechar painel', 'x', () => setOpen(false), true);
  close.className = 'close';
  const status = element('p', { role: 'status', class: 'status' });
  const decrease = button('Diminuir texto', 'typeSmall', () => resize(-STEP));
  const increase = button('Aumentar texto', 'typeLarge', () => resize(STEP));
  const toggles = [
    ['contrast', 'Alto contraste', 'contrast'],
    ['links', 'Destacar links', 'link'],
    ['motion', 'Reduzir animações', 'motion'],
  ].map(([key, label, icon]) => [key, button(label, icon, () => {
    state[key] = !state[key];
    update();
  })]);
  const reset = button('Restaurar configurações', 'rotateCcw', () => {
    state = { ...defaults };
    update('Configurações restauradas.');
  });
  reset.className = 'reset';

  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    (open ? close : trigger).focus();
  }

  function resize(delta) {
    const next = state.textSize + delta;
    if (next < MIN || next > MAX) return;
    state.textSize = next;
    update();
  }

  function update(message = '') {
    decrease.setAttribute('aria-disabled', String(state.textSize === MIN));
    increase.setAttribute('aria-disabled', String(state.textSize === MAX));
    for (const [key, control] of toggles) control.setAttribute('aria-pressed', String(state[key]));
    const text = `Tamanho do texto: ${state.textSize}%`;
    status.textContent = message ? `${message} ${text}` : text;
    applyFeatures(pageStyle, state);
    saveSettings(state);
  }

  const controls = element('div', { class: 'controls' }, ...toggles.map(([, control]) => control));
  panel.append(element('header', {}, title, close), status,
    element('div', { class: 'size' }, decrease, increase), controls, reset);
  shadow.append(uiStyle, element('div', { class: `widget ${position}` }, trigger, panel));
  shadow.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden && !event.defaultPrevented) {
      event.stopPropagation();
      setOpen(false);
    }
  });

  document.head.append(pageStyle);
  document.body.append(host);
  update();
}

if (!window.AccessibilityWidget) {
  window.AccessibilityWidget = Object.freeze({ version: __WIDGET_VERSION__ });
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
}
