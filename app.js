const VIDEO_ID = 'OEuYdv4-yqI';
const splash = document.querySelector('#splash');
const trailer = document.querySelector('#trailer');
const menu = document.querySelector('#menu');

let player;
let playerReady = false;
let trailerRequested = false;
let endWatcher;
let introTimer = window.setTimeout(requestTrailer, 6000);

// The YouTube API initializes the player while the cover art stays above it.
// The player is only made visible after playback has actually started.
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('trailerPlayer', {
    videoId: VIDEO_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
};

function onPlayerReady() {
  playerReady = true;
  player.mute(); // Required for reliable autoplay in modern browsers.
  player.cueVideoById({ videoId: VIDEO_ID, startSeconds: 0, suggestedQuality: 'hd1080' });
  if (trailerRequested) startTrailer();
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.PLAYING) {
    trailer.classList.remove('preloading');
    splash.classList.add('hidden');
    window.clearInterval(endWatcher);
    endWatcher = window.setInterval(() => {
      const duration = player.getDuration();
      if (duration && player.getCurrentTime() >= duration - 0.25) showMenu();
    }, 150);
  }
  if (event.data === YT.PlayerState.ENDED) showMenu();
}

function requestTrailer() {
  window.clearTimeout(introTimer);
  trailerRequested = true;
  menu.classList.add('hidden');
  if (playerReady) startTrailer();
}

function startTrailer() {
  player.seekTo(0, true);
  player.setPlaybackQuality('hd1080');
  player.playVideo();
}

function showMenu() {
  trailerRequested = false;
  window.clearInterval(endWatcher);
  if (playerReady) player.pauseVideo();
  trailer.classList.add('preloading');
  splash.classList.add('hidden');
  menu.classList.remove('hidden');
  openPage('settings');
}

function openPage(page) {
  document.querySelectorAll('[data-view]').forEach(view => view.classList.toggle('active', view.dataset.view === page));
  document.querySelectorAll('.site-button').forEach(button => button.classList.toggle('active', button.dataset.page === page));
}

document.querySelector('#watchAgain').addEventListener('click', requestTrailer);
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.page)));

document.querySelectorAll('.category-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.category-tab').forEach(item => item.classList.toggle('active', item === tab));
  document.querySelectorAll('.settings-pane').forEach(pane => pane.classList.toggle('active', pane.dataset.settingsPane === tab.dataset.settings));
  document.querySelector('.settings-window').scrollTop = 0;
}));

function cycleOption(row, direction = 1) {
  const options = row.dataset.options.split('|');
  const value = row.querySelector('strong');
  value.textContent = options[(options.indexOf(value.textContent) + direction + options.length) % options.length];
}

function toggleRow(row) {
  const toggle = row.querySelector('.switch');
  const value = row.querySelector('strong');
  const enabled = toggle.classList.toggle('on');
  if (value) value.textContent = enabled ? 'On' : 'Off';
}

function selectRow(row, focus = false) {
  document.querySelectorAll('.option-row.is-selected').forEach(item => item.classList.remove('is-selected'));
  row.classList.add('is-selected');
  if (focus) row.focus({ preventScroll: true });
  row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

document.querySelectorAll('.selectable').forEach(row => row.addEventListener('click', () => {
  selectRow(row);
  cycleOption(row);
}));
document.querySelectorAll('.toggle-row').forEach(row => row.addEventListener('click', () => {
  selectRow(row);
  toggleRow(row);
}));
document.querySelectorAll('.option-row').forEach(row => row.addEventListener('focus', () => selectRow(row)));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && trailerRequested && !trailer.classList.contains('preloading')) {
    showMenu();
    return;
  }
  if (event.key === 'Escape' && !menu.classList.contains('hidden')) {
    openPage('settings');
    return;
  }
  if (menu.classList.contains('hidden') || !document.querySelector('[data-view="settings"]').classList.contains('active') || event.target.matches('input[type="range"]')) return;

  const rows = [...document.querySelector('.settings-pane.active').querySelectorAll('.option-row')];
  const current = document.querySelector('.settings-pane.active .option-row.is-selected') || rows[0];
  const index = rows.indexOf(current);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    selectRow(rows[(index + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length], true);
  }
  if (event.key === 'ArrowRight' && current.classList.contains('selectable')) { event.preventDefault(); cycleOption(current); }
  if (event.key === 'ArrowLeft' && current.classList.contains('selectable')) { event.preventDefault(); cycleOption(current, -1); }
  if ((event.key === 'Enter' || event.key === ' ') && current.classList.contains('toggle-row')) { event.preventDefault(); toggleRow(current); }
});
