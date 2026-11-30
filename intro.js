const intro = (() => {
  const stages = {
    first: {
      scene: document.getElementById('intro'),
      film: document.getElementById('film'),
      cover: document.getElementById('cover'),
      source: 'assets/intro-1080p.mp4',
      next: 'setup',
    },
    completion: {
      scene: document.getElementById('completion'),
      film: document.getElementById('completionFilm'),
      cover: document.getElementById('completionCover'),
      source: 'assets/completion-1080p.mp4',
      audio: 'assets/completion-audio.m4a',
      cutoff: 5 * 60 + 16,
      next: 'home',
    },
  };
  let current, video, soundtrack, timer, attempt = 0;

  function stop() {
    attempt++;
    clearTimeout(timer);
    if (video) {
      video.onplaying = video.ontimeupdate = video.onended = video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = null;
    }
    if (soundtrack) {
      soundtrack.pause();
      soundtrack.removeAttribute('src');
      soundtrack.load();
      soundtrack = null;
    }
    current?.film.replaceChildren();
  }

  function advance(id) {
    if (id !== attempt || !current) return;
    openScene(current.next);
  }

  function start(id) {
    if (id !== attempt || !video) return;
    video.play().catch(() => { video.muted = true; return video.play(); }).catch(() => {});
    if (soundtrack) {
      soundtrack.currentTime = video.currentTime;
      soundtrack.play().catch(() => { soundtrack.muted = true; return soundtrack.play(); }).catch(() => {});
    }
  }

  async function show(stageName) {
    stop();
    current = stages[stageName];
    const id = attempt;
    document.body.classList.add('video-lock');
    current.cover.hidden = false;
    const element = document.createElement('video');
    video = element;
    element.playsInline = true;
    element.disablePictureInPicture = true;
    element.controls = false;
    element.preload = 'auto';
    element.muted = false;
    element.src = current.source;
    element.onplaying = () => { if (id === attempt) current.cover.hidden = true; };
    element.ontimeupdate = () => {
      if (id === attempt && current.cutoff && element.currentTime >= current.cutoff) advance(id);
    };
    element.onended = () => advance(id);
    element.onerror = () => { if (id === attempt) document.body.classList.remove('video-lock'); };
    current.film.replaceChildren(element);
    if (current.audio) {
      soundtrack = document.createElement('audio');
      soundtrack.preload = 'auto';
      soundtrack.src = current.audio;
      soundtrack.volume = getValue('Master Volume') / 100;
      soundtrack.load();
    }
    element.load(); // Preload the local 1080p video while cover art remains visible.
    await current.cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(id), 900);
  }

  return { show, stop };
})();
