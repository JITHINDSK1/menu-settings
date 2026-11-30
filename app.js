const $ = id => document.getElementById(id);
const names = Object.keys(categories);
const allRows = Object.values(categories).flatMap(groups => Object.values(groups).flat());
const definitions = new Map(allRows.map(row => [row.label, row]));
const storageKey = 'leonida-menu.settings.v1';
let saved;
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { saved = {}; }
let category = 'Controller', selected = 'Horizontal Aim Sensitivity', scene = 'intro', galleryIndex = 0;
let audio;
const list = $('list');

// Button centers in the supplied 1400 × 788 front view. The shoulder
// triggers share the top edge because they sit behind the bumpers.
const buttonCenters = {
  '▭': [700, 270], '☰': [832, 251],
  L1: [548, 219], L2: [515, 218], R1: [852, 219], R2: [885, 218],
  '↑': [524, 274], '←': [494, 305], '↓': [524, 337], '→': [553, 305],
  L: [601, 367], L3: [601, 367], R: [797, 367], R3: [797, 367],
  '△': [876, 260], '□': [835, 304], '○': [917, 304], '×': [875, 345]
};

function getValue(label) {
  const row = definitions.get(label);
  const value = saved[label];
  if (row.type === 'toggle') return typeof value === 'boolean' ? value : row.initial;
  const low = row.min ?? 0, high = row.max ?? row.options.length - 1;
  return Number.isInteger(value) && value >= low && value <= high ? value : row.initial;
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
  document.documentElement.style.setProperty('--text-scale', [0.87, 0.94, 1, 1.12][getValue('UI Text Size')]);
  document.body.classList.toggle('contrast', getValue('High Contrast Selection'));
  document.querySelectorAll('.scene').forEach(el => { el.style.filter = 'brightness(' + (0.45 + getValue('Brightness') / 100) + ')'; });
}
function tick() {
  if (!getValue('Menu Sounds') || !getValue('Master Volume')) return;
  try {
    audio ??= new AudioContext();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = 535;
    gain.gain.setValueAtTime(getValue('Master Volume') * .00025, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.00001, audio.currentTime + .045);
    osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + .05);
  } catch {}
}
function rows() { return Object.values(categories[category]).flat(); }
function openScene(next) {
  if (scene === 'intro' || scene === 'completion') intro.stop();
  scene = next;
  document.body.classList.toggle('video-lock', next === 'intro' || next === 'completion');
  document.querySelectorAll('main > section').forEach(el => { el.hidden = el.id !== next; });
  if (next === 'intro') return intro.show('first');
  if (next === 'completion') return intro.show('completion');
  if (next === 'settings') { renderCategory(); focusRow(); }
  else if (next === 'setup') { updateSetup(); $('larger').focus(); }
  else if (next === 'gallery') { updateGallery(); $('nextImage').focus(); }
  else $(next).querySelector('button')?.focus();
}
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function arrow(symbol, label, step) {
  const btn = el('button', 'arrow', symbol);
  btn.type = 'button'; btn.tabIndex = -1; btn.ariaLabel = label;
  btn.dataset.step = step;
  return btn;
}
function labelValue(row) {
  const value = getValue(row.label);
  return row.type === 'range' ? String(value) : row.type === 'toggle' ? (value ? 'On' : 'Off') : row.options[value];
}
function paintValue(node, row) {
  const value = getValue(row.label);
  const box = node.querySelector('.value');
  node.setAttribute('aria-label', row.label + ', ' + labelValue(row));
  if (row.type === 'toggle') {
    box.replaceChildren(el('span', '', labelValue(row)), el('span', 'switch' + (value ? ' on' : '')));
  } else if (row.label === 'Control preview') {
    box.replaceChildren(...row.options.map((name, index) => {
      const button = el('button', 'mode');
      button.dataset.mode = index;
      button.tabIndex = -1;
      button.setAttribute('aria-pressed', String(index === value));
      button.append(el('span', '', name), el('span', 'radio-dot'));
      return button;
    }));
  } else if (row.type === 'choice') {
    box.replaceChildren(el('span', '', row.options[value]), el('small', '', (value + 1) + ' / ' + row.options.length),
      arrow('‹', 'Previous ' + row.label, -1), arrow('›', 'Next ' + row.label, 1));
  } else {
    let slider = box.querySelector('input');
    if (!slider) {
      slider = el('input'); slider.type = 'range'; slider.min = row.min; slider.max = row.max;
      slider.ariaLabel = row.label; slider.tabIndex = -1;
      box.append(slider, el('span', 'number'));
    }
    slider.value = value;
    slider.style.setProperty('--fill', (value - row.min) / (row.max - row.min) * 100 + '%');
    box.lastChild.textContent = value;
  }
}
function renderCategory() {
  $('settings').classList.toggle('scheme', category === 'Control Scheme');
  for (const tab of $('tabs').children) tab.setAttribute('aria-pressed', String(tab.textContent === category));
  list.replaceChildren();
  for (const [group, items] of Object.entries(categories[category])) {
    list.append(el('h3', '', group));
    for (const row of items) {
      const node = el('div', 'row');
      node.dataset.label = row.label; node.tabIndex = -1;
      node.setAttribute('role', row.type === 'toggle' ? 'switch' : 'group');
      if (row.type === 'toggle') node.setAttribute('aria-checked', String(getValue(row.label)));
      node.append(el('span', '', row.label), el('span', 'value'));
      paintValue(node, row); list.append(node);
    }
  }
  select(selected);
}
function selectedNode() { return list.querySelector('.selected'); }
function select(label) {
  selected = label;
  list.querySelectorAll('.row').forEach(node => {
    const active = node.dataset.label === label;
    node.classList.toggle('selected', active); node.tabIndex = active ? 0 : -1;
  });
  const row = definitions.get(label);
  $('detailTitle').textContent = label;
  $('detailText').textContent = row.help;
  if (label === 'Targeting') $('detailText').textContent += '\n\n' + ['Free Aim: Aim manually.', 'Partial: Aiming will move towards a nearby target but will not lock on.', 'Full: Aiming will lock on to a nearby target.'][getValue(label)];
  $('count').replaceChildren(document.createTextNode(String(rows().findIndex(item => item.label === label) + 1)), el('span', '', ' /  ' + rows().length));
  const preview = $('preview'); preview.replaceChildren();
  if (category === 'Control Scheme') {
    const mode = getValue('Control preview');
    $('detailTitle').textContent = labelValue(definitions.get('Control preview'));
    const art = $('controller-art').content.firstElementChild.cloneNode(true);
    const marker = art.querySelector('.button-marker');
    let pinnedBinding;
    function highlight(button) {
      preview.querySelector('.binding.highlighted')?.classList.remove('highlighted');
      marker.setAttribute('visibility', button ? 'visible' : 'hidden');
      if (!button) return;
      button.classList.add('highlighted');
      const [x, y] = buttonCenters[button.dataset.key];
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
    }
    const run = ['L3', '×', 'R1'][getValue('Layout')];
    const bindings = [
      [['▭','Map'],['L1','Loadout'],['L2','Aim / Interact'],['↑','Phone'],['←','Radio Menu'],['↓','Quick Navigation'],['→','Partner Menu'],['L','Move'],
        ['☰','Pause'],['R1','Cover'],['R2','Shoot'],['△','Interact'],['□','Jump / Climb'],['○','Melee'],[run,'Run'],['R3','Look Behind'],['R','Look']],
      [['L','Move'],['L2','Aim'],['R','Look'],['R2','Shoot']],
      [['L','Move'],['L2','Target'],['○','Melee'],['□','Dodge']],
      [['L','Steer'],['L2','Brake'],['R2','Accelerate'],['R','Look']],
      [['L','Pitch / Roll'],['L2','Brake'],['R2','Throttle'],['R','Look']]
    ][mode];
    const legend = entries => {
      const column = el('div', 'bindings');
      for (const [key, action] of entries) {
        const button = el('button', 'binding');
        button.dataset.key = key;
        button.setAttribute('aria-pressed', 'false');
        button.append(el('kbd', '', key), el('span', '', action));
        button.onpointerenter = button.onfocus = () => highlight(button);
        button.onpointerleave = button.onblur = () => highlight(pinnedBinding);
        button.onclick = () => {
          pinnedBinding?.setAttribute('aria-pressed', 'false');
          pinnedBinding = pinnedBinding === button ? null : button;
          button.setAttribute('aria-pressed', String(pinnedBinding === button));
          highlight(pinnedBinding);
        };
        column.append(button);
      }
      return column;
    };
    const split = mode === 0 ? 8 : 2;
    preview.append(legend(bindings.slice(0, split)), art, legend(bindings.slice(split)));
  } else if (category === 'UI' && categories.UI['Subtitles & Captions'].some(item => item.label === label) && getValue('Subtitles')) {
    const caption = el('span', 'subtitle', (getValue('Speaker Names') ? 'Lucia: ' : '') + 'This is a subtitle.');
    caption.style.fontSize = [0.9, 1.05, 1.2][getValue('Size')] + 'em';
    caption.style.backgroundColor = ['transparent', '#19131a88', '#19131a'][getValue('Background')];
    preview.append(caption);
  }
}
function focusRow() {
  const node = selectedNode();
  node?.focus({ preventScroll: true }); node?.scrollIntoView({ block: 'nearest' });
}
function chooseTab(name) {
  category = name; selected = rows()[0].label;
  list.scrollTop = 0; renderCategory(); focusRow();
  $('tabs').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function tabStep(step) { chooseTab(names[(names.indexOf(category) + step + names.length) % names.length]); }
function change(row, step, exact) {
  const value = getValue(row.label);
  if (exact !== undefined) saved[row.label] = exact;
  else if (row.type === 'toggle') saved[row.label] = !value;
  else if (row.type === 'range') saved[row.label] = Math.min(row.max, Math.max(row.min, value + step));
  else saved[row.label] = (value + step + row.options.length) % row.options.length;
  persist(); tick();
  if (scene === 'setup') return updateSetup();
  const node = selectedNode();
  paintValue(node, row);
  if (row.type === 'toggle') node.setAttribute('aria-checked', String(getValue(row.label)));
  select(row.label);
}
function updateSetup() {
  const n = getValue('UI Text Size');
  $('size').textContent = textSizes[n];
  $('dots').replaceChildren(...textSizes.map((_, i) => el('b', i === n ? 'active' : '')));
}
function updateGallery() {
  const [src, desc] = referenceImages[galleryIndex];
  $('galleryImage').src = src; $('galleryImage').alt = desc;
  $('caption').textContent = desc + '  ·  ' + (galleryIndex + 1) + ' / ' + referenceImages.length;
}
function moveImage(step) { galleryIndex = (galleryIndex + step + referenceImages.length) % referenceImages.length; updateGallery(); }
for (const name of names) {
  const tab = el('button', 'tab'); tab.append(el('span', '', name)); tab.onclick = () => chooseTab(name); $('tabs').append(tab);
}
document.querySelectorAll('[data-open]').forEach(btn => btn.onclick = () => openScene(btn.dataset.open));
$('prevTab').onclick = () => tabStep(-1); $('nextTab').onclick = () => tabStep(1);
$('previousImage').onclick = () => moveImage(-1); $('nextImage').onclick = () => moveImage(1);
$('larger').onclick = () => change(definitions.get('UI Text Size'), 1);
$('smaller').onclick = () => change(definitions.get('UI Text Size'), -1);
$('resetOne').onclick = () => { const row = definitions.get(selected); change(row, 0, row.initial); focusRow(); };
$('resetAll').onclick = () => { $('confirm').returnValue = ''; $('confirm').showModal(); };
$('confirm').onclose = () => { if ($('confirm').returnValue === 'restore') { saved = {}; persist(); renderCategory(); } focusRow(); };
list.addEventListener('focusin', event => { const node = event.target.closest('.row'); if (node && selected !== node.dataset.label) select(node.dataset.label); });
list.addEventListener('click', event => {
  const node = event.target.closest('.row'); if (!node) return;
  select(node.dataset.label);
  const row = definitions.get(selected);
  const mode = event.target.closest('[data-mode]');
  if (mode) change(row, 0, Number(mode.dataset.mode));
  else if (row.type !== 'range') change(row, Number(event.target.closest('[data-step]')?.dataset.step || 1));
  node.focus({preventScroll:true});
});
list.addEventListener('input', event => {
  if (event.target.type === 'range') {
    select(event.target.closest('.row').dataset.label);
    change(definitions.get(selected), 0, Number(event.target.value));
  }
});
document.addEventListener('keydown', event => {
  if ($('confirm').open || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (key === 'Escape') {
    event.preventDefault();
    return openScene(({intro:'settings', completion:'home', settings:'home', home:'settings', setup:'home', finish:'setup', gallery:'home'})[scene]);
  }
  if (scene === 'settings') {
    if (['q','e','PageUp','PageDown'].includes(key)) { event.preventDefault(); return tabStep(key === 'q' || key === 'PageUp' ? -1 : 1); }
    if (!event.target.closest('#list')) return;
    const items = rows(), index = items.findIndex(row => row.label === selected);
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault(); select(items[(index + (key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].label); focusRow();
    } else if (['ArrowLeft','ArrowRight','Enter',' '].includes(key)) {
      event.preventDefault(); change(definitions.get(selected), key === 'ArrowLeft' ? -1 : 1);
    }
  } else if (scene === 'gallery' && ['ArrowLeft','ArrowRight'].includes(key)) moveImage(key === 'ArrowLeft' ? -1 : 1);
  else if (scene === 'setup' && ['ArrowLeft','ArrowRight'].includes(key)) change(definitions.get('UI Text Size'), key === 'ArrowLeft' ? -1 : 1);
  else if (scene === 'home' && ['ArrowUp','ArrowDown'].includes(key)) {
    const buttons = [...$('home').querySelectorAll('button')];
    event.preventDefault(); buttons[(buttons.indexOf(document.activeElement) + (key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
  }
});
persist();
intro.show('first');
