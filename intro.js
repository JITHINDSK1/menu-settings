const intro = (() => {
  const VIDEO_ID = 'WY4IaylJXvA';
  const END_AT_SECONDS = 5 * 60 + 16;
  const scene = document.getElementById('intro');
  const cover = document.getElementById('cover');
  const film = document.getElementById('film');
  let apiRequest, player, timer, cutoffTimer, attempt = 0, running = false, withSound = false;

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
    film.replaceChildren();
  }

  function showMainMenu(id) {
    if (id !== attempt) return;
    if (player) player.stopVideo();
    openScene('home');
  }

  function watchCutoff(id) {
    clearInterval(cutoffTimer);
    cutoffTimer = setInterval(() => {
      if (id !== attempt || !player) return;
      if (player.getCurrentTime() >= END_AT_SECONDS) showMainMenu(id);
    }, 100);
  }

  function reveal() {
    cover.hidden = true;
    scene.classList.add('playing');
  }

  async function start(sound) {
    stop();
    const id = attempt;
    running = true;
    withSound = sound;
    try {
      const yt = await loadAPI();
      if (id !== attempt) return;
      const mount = document.createElement('div');
      film.replaceChildren(mount);
      const playerVars = { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, vq: 'hd1080' };
      if (location.protocol !== 'file:') playerVars.origin = location.origin;
      player = new yt.Player(mount, {
        host: 'https://www.youtube.com', width: '100%', height: '100%', videoId: VIDEO_ID,
        playerVars,
        events: {
          onReady(event) {
            if (id !== attempt) return;
            event.target.setPlaybackQuality('hd1080');
            event.target.setVolume(getValue('Master Volume'));
            const iframe = event.target.getIframe();
            if (iframe) { iframe.title = 'Setup completion video'; iframe.tabIndex = -1; }
            if (withSound) event.target.unMute(); else event.target.mute();
            event.target.playVideo();
          },
          onStateChange(event) {
            if (id !== attempt) return;
            if (event.data === yt.PlayerState.PLAYING) { reveal(); watchCutoff(id); }
            if (event.data === yt.PlayerState.ENDED) showMainMenu(id);
          },
          onAutoplayBlocked: () => { if (id === attempt) running = false; },
          onError: () => { if (id === attempt) running = false; },
        },
      });
    } catch { if (id === attempt) running = false; }
  }

  async function show() {
    stop();
    const id = attempt;
    scene.classList.remove('playing');
    cover.hidden = false;
    loadAPI().catch(() => {}); // Begins loading YouTube while cover art is still visible.
    await cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(false), 1000);
  }

  cover.onclick = () => {
    if (!running) start(true);
    else player?.unMute?.();
  };

  return { show, stop };
})();
