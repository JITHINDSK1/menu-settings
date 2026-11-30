const intro = (() => {
  const scene = document.getElementById('intro');
  const cover = document.getElementById('cover');
  const film = document.getElementById('film');
  const sound = document.getElementById('intro-sound');
  let video, coverTimer, actionsTimer, suspended = false;

  function showActions() {
    clearTimeout(actionsTimer);
    scene.classList.add('show-actions');
    if (video && !video.paused) {
      actionsTimer = setTimeout(() => scene.classList.remove('show-actions'), 2200);
    }
  }

  function stop() {
    clearTimeout(coverTimer);
    clearTimeout(actionsTimer);
    suspended = false;
    if (video) {
      video.onended = video.onplaying = video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = null;
    }
    scene.classList.remove('playing', 'show-actions');
  }

  function play() {
    clearTimeout(coverTimer);
    const current = video;
    current.volume = getValue('Master Volume') / 100;
    sound.textContent = current.muted ? 'Enable sound' : 'Mute sound';
    current.play().catch(error => {
      if (video !== current || suspended || error.name === 'AbortError') return;
      sound.textContent = 'Play intro';
      showActions();
    });
  }

  async function show() {
    stop();
    cover.hidden = false;
    const current = document.createElement('video');
    video = current;
    current.playsInline = true;
    current.disablePictureInPicture = true;
    current.preload = 'auto';
    current.muted = true;
    current.src = 'assets/opening-titles.webm';
    sound.textContent = 'Enable sound';
    current.onplaying = () => {
      if (video !== current || suspended) return;
      cover.hidden = true;
      scene.classList.add('playing');
      scene.classList.remove('show-actions');
    };
    current.onended = () => openScene('home');
    current.onerror = () => {
      sound.textContent = 'Retry intro';
      showActions();
    };
    film.replaceChildren(current);
    await cover.querySelector('img').decode().catch(() => {});
    if (video === current && !suspended && current.paused && !current.error) {
      coverTimer = setTimeout(play, 2200);
    }
  }

  function pause() {
    clearTimeout(coverTimer);
    clearTimeout(actionsTimer);
    suspended = true;
    video?.pause();
  }

  function resume() {
    suspended = false;
    play();
  }

  cover.onclick = () => { video.muted = false; play(); };
  sound.onclick = () => {
    if (video.error) video.load();
    video.muted = video.paused ? false : !video.muted;
    play();
  };
  scene.addEventListener('pointermove', showActions);
  scene.addEventListener('pointerdown', showActions);
  return { show, stop, pause, resume, get suspended() { return suspended; } };
})();
