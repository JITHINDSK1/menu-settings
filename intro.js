const intro = (() => {
  const scene = document.getElementById('intro');
  const cover = document.getElementById('cover');
  const film = document.getElementById('film');
  const notice = document.getElementById('notice');
  const retry = document.getElementById('retry');
  let video, timer, attempt = 0;

  function stop() {
    attempt++;
    clearTimeout(timer);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = null;
    }
  }

  function start(sound) {
    stop();
    const id = attempt;
    notice.hidden = true;
    video = document.createElement('video');
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.controls = false;
    video.muted = !sound;
    video.volume = getValue('Master Volume') / 100;
    video.src = 'assets/intro-1080p.mp4';
    film.replaceChildren(video);
    video.onplaying = () => {
      if (id !== attempt) return;
      cover.hidden = true;
      notice.hidden = true;
      scene.classList.add('playing');
    };
    video.onended = () => { if (id === attempt) openScene('settings'); };
    function prompt(message) {
      if (id !== attempt) return;
      scene.classList.remove('playing');
      cover.hidden = true;
      notice.hidden = false;
      document.getElementById('message').textContent = message;
      retry.focus();
    }
    video.onerror = () => prompt('The intro could not load');
    video.play().catch(error => prompt(error.name === 'NotAllowedError'
      ? 'Press play to start the intro' : 'The intro could not load'));
  }

  async function show() {
    stop();
    const id = attempt;
    scene.classList.remove('playing');
    cover.hidden = false;
    notice.hidden = true;
    await cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(false), 2200);
  }
  cover.onclick = () => { if (video) video.muted = false; else start(true); };
  retry.onclick = () => start(true);
  return { show, stop };
})();
