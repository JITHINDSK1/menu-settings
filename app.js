const splash = document.querySelector('#splash');
const trailer = document.querySelector('#trailer');
const menu = document.querySelector('#menu');
const frame = document.querySelector('#trailerFrame');
const trailerURL = 'https://www.youtube-nocookie.com/embed/OEuYdv4-yqI?autoplay=1&mute=1&playsinline=1&rel=0&vq=hd1080';
let introTimer;

function showTrailer() {
  clearTimeout(introTimer);
  splash.classList.add('hidden');
  trailer.classList.remove('hidden');
  frame.src = trailerURL;
  // YouTube controls ending and related playback. "Enter menu" is always available.
}
function showMenu() {
  trailer.classList.add('hidden');
  splash.classList.add('hidden');
  frame.src = '';
  menu.classList.remove('hidden');
}
function replayTrailer() { menu.classList.add('hidden'); trailer.classList.remove('hidden'); frame.src = trailerURL; }
function openPage(name) {
  document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === name));
  document.querySelectorAll('.nav-button').forEach(el => el.classList.toggle('active', el.dataset.page === name));
  window.scrollTo({top:0, behavior:'smooth'});
}

introTimer = setTimeout(showTrailer, 6200);
document.querySelector('#skipIntro').addEventListener('click', showTrailer);
document.querySelector('#skipTrailer').addEventListener('click', showMenu);
document.querySelector('#playTrailer').addEventListener('click', () => { frame.src = trailerURL.replace('&mute=1',''); });
document.querySelector('#watchAgain').addEventListener('click', replayTrailer);
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.page)));

document.querySelectorAll('.settings-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.settings-tab').forEach(item => item.classList.toggle('active', item === tab));
  document.querySelectorAll('.settings-pane').forEach(pane => pane.classList.toggle('active', pane.dataset.settingsPane === tab.dataset.settings));
}));
document.querySelectorAll('.toggle').forEach(toggle => toggle.addEventListener('click', () => {
  const isOn = toggle.classList.toggle('on'); toggle.setAttribute('aria-pressed', isOn);
}));
document.querySelectorAll('.choice').forEach(choice => choice.addEventListener('click', () => {
  const options = { Hold:['Hold','Toggle'], Classic:['Classic','Alternate'], Large:['Small','Medium','Large'] };
  const next = options[choice.dataset.choice] || [];
  const current = choice.dataset.choice; const value = next[(next.indexOf(current) + 1) % next.length];
  choice.dataset.choice = value; choice.firstChild.nodeValue = value + ' ';
}));
document.querySelector('#soundButton').addEventListener('click', event => event.currentTarget.classList.toggle('muted'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') openPage('home');
  if (event.key === 'Enter' && !menu.classList.contains('hidden')) { const active = document.querySelector('.nav-button.active'); if (active) openPage(active.dataset.page); }
});
