const intro = (() => {
  const scene = document.getElementById('intro');
  const cover = document.getElementById('cover');
  const film = document.getElementById('film');
  let video, timer, attempt = 0, running = false;

  function stop() {
    attempt++;
    running = false;
    clearTimeout(timer);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = null;
    }
    film.replaceChildren();
  }

  // The local 1920 × 1080 copy preloads behind the cover, so it never exposes
  // a YouTube control, hover overlay, logo, recommendation, or end screen.
  function prepare(id) {
    const element = document.createElement('video');
    video = element;
    element.playsInline = true;
    element.disablePictureInPicture = true;
    element.controls = false;
    element.preload = 'auto';
    element.muted = true;
    element.src = 'assets/intro-1080p.mp4';
    element.onplaying = () => {
      if (id !== attempt) return;
      cover.hidden = true;
      scene.classList.add('playing');
    };
    element.onended = () => { if (id === attempt) openScene('settings'); };
    element.onerror = () => { if (id === attempt) running = false; };
    film.replaceChildren(element);
    element.load();
  }

  function start(withSound) {
    if (!video) prepare(attempt);
    running = true;
    video.muted = !withSound;
    video.volume = getValue('Master Volume') / 100;
    video.currentTime = 0;
    video.play().catch(() => { running = false; });
  }

  async function show() {
    stop();
    const id = attempt;
    scene.classList.remove('playing');
    cover.hidden = false;
    prepare(id); // Starts loading while the untouched artwork is still visible.
    await cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(false), 2200);
  }

  cover.onclick = () => {
    if (!running) start(true);
    else video.muted = false;
  };

  return { show, stop };
})();
