const intro = (() => {
  const stages = {
    first: {
      scene: document.getElementById('intro'),
      cover: document.getElementById('cover'),
      film: document.getElementById('film'),
      videoId: 'OEuYdv4-yqI',
      cutoff: 'end',
      next: 'setup',
    },
    completion: {
      scene: document.getElementById('completion'),
      cover: document.getElementById('completionCover'),
      film: document.getElementById('completionFilm'),
      videoId: 'WY4IaylJXvA',
      cutoff: 5 * 60 + 16,
      next: 'home',
    },
  };
  let apiRequest, player, timer, cutoffTimer, attempt = 0, running = false, current;

  function loadAPI() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!apiRequest) {
      apiRequest = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        window.onYouTubeIframeAPIReady = () => resolve(window.YT);
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = () => { apiRequest = null; script.remove(); reject(new Error('YouTube unavailable')); };
        document.head.append(script);
      });
    }
    return apiRequest;
  }

  function stop() {
    attempt++;
    running = false;
    clearTimeout(timer);
    clearInterval(cutoffTimer);
    if (player) { player.destroy(); player = null; }
    current?.film.replaceChildren();
  }

  function moveOn(id) {
    if (id !== attempt || !current) return;
    if (player) player.stopVideo();
    openScene(current.next);
  }

  function watchCutoff(id) {
    if (!current.cutoff) return;
    clearInterval(cutoffTimer);
    cutoffTimer = setInterval(() => {
      if (id !== attempt || !player) return;
      const cutoff = current.cutoff === 'end' ? player.getDuration() - 0.25 : current.cutoff;
      if (cutoff > 0 && player.getCurrentTime() >= cutoff) moveOn(id);
    }, 100);
  }

  function reveal() {
    current.cover.hidden = true;
    current.scene.classList.add('playing');
  }

  async function start(withSound) {
    stop();
    const id = attempt;
    running = true;
    try {
      const yt = await loadAPI();
      if (id !== attempt) return;
      const mount = document.createElement('div');
      current.film.replaceChildren(mount);
      const playerVars = { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, vq: 'hd1080' };
      if (location.protocol !== 'file:') playerVars.origin = location.origin;
      player = new yt.Player(mount, {
        host: 'https://www.youtube.com', width: '100%', height: '100%', videoId: current.videoId, playerVars,
        events: {
          onReady(event) {
            if (id !== attempt) return;
            event.target.setPlaybackQuality('hd1080');
            event.target.setVolume(getValue('Master Volume'));
            if (withSound) event.target.unMute(); else event.target.mute();
            const iframe = event.target.getIframe();
            if (iframe) { iframe.title = 'Grand Theft Auto VI video'; iframe.tabIndex = -1; }
            event.target.playVideo();
          },
          onStateChange(event) {
            if (id !== attempt) return;
            if (event.data === yt.PlayerState.PLAYING) { reveal(); watchCutoff(id); }
            if (event.data === yt.PlayerState.ENDED) moveOn(id);
          },
          onAutoplayBlocked: () => { if (id === attempt) running = false; },
          onError: () => { if (id === attempt) running = false; },
        },
      });
    } catch { if (id === attempt) running = false; }
  }

  async function show(stageName) {
    stop();
    current = stages[stageName];
    const id = attempt;
    document.body.classList.add('video-lock');
    current.scene.classList.remove('playing');
    current.cover.hidden = false;
    loadAPI().catch(() => {}); // Loads YouTube while the artwork is on screen.
    await current.cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(false), 1000);
  }

  stages.first.cover.onclick = () => {
    if (!running) start(true);
    else player?.unMute?.();
  };

  return { show, stop };
})();
