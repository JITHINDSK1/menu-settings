const intro = (() => {
  const scene = document.getElementById('intro');
  const cover = document.getElementById('cover');
  const film = document.getElementById('film');
  let apiRequest, player, localVideo, running = false, withSound = false;
  let attempt = 0, timer, watchdog, endWatcher, resumeAt = 0;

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
    clearTimeout(timer);
    clearTimeout(watchdog);
    clearInterval(endWatcher);
    if (player) { player.destroy(); player = null; }
    if (localVideo) { localVideo.pause(); localVideo.removeAttribute('src'); localVideo.load(); localVideo = null; }
    film.replaceChildren();
    running = false;
  }

  function reveal() {
    cover.hidden = true;
    scene.classList.add('playing');
    clearTimeout(watchdog);
  }

  function watchForEnd(id) {
    clearInterval(endWatcher);
    endWatcher = setInterval(() => {
      if (id !== attempt || !player) return;
      const duration = player.getDuration();
      if (duration && player.getCurrentTime() >= duration - 0.25) openScene('settings');
    }, 120);
  }

  function fallback(id) {
    if (id !== attempt || localVideo) return;
    resumeAt = player?.getCurrentTime?.() || 0;
    const localId = ++attempt;
    clearTimeout(watchdog);
    if (player) { player.destroy(); player = null; }
    const video = document.createElement('video');
    localVideo = video;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.controls = false;
    video.muted = !withSound;
    video.volume = getValue('Master Volume') / 100;
    video.src = 'assets/intro-1080p.mp4';
    film.replaceChildren(video);
    video.onloadedmetadata = () => { if (resumeAt > 0 && resumeAt < video.duration) video.currentTime = resumeAt; };
    video.onplaying = () => { if (localId === attempt) reveal(); };
    video.onended = () => { if (localId === attempt) openScene('settings'); };
    // The cover stays in place if even the local fallback cannot play. No video UI is exposed.
    video.onerror = () => { if (localId === attempt) running = false; };
    video.play().catch(() => { if (localId === attempt) running = false; });
  }

  async function start(sound) {
    stop();
    const id = attempt;
    running = true;
    withSound = sound;
    if (location.protocol === 'file:') return fallback(id);
    watchdog = setTimeout(() => fallback(id), 6500);
    try {
      const yt = await loadAPI();
      if (id !== attempt) return;
      const mount = document.createElement('div');
      film.replaceChildren(mount);
      player = new yt.Player(mount, {
        host: 'https://www.youtube.com', width: '100%', height: '100%', videoId: 'OEuYdv4-yqI',
        playerVars: { origin: location.origin, autoplay: 0, controls: 0, fs: 0, disablekb: 1, playsinline: 1, rel: 0, vq: 'hd1080' },
        events: {
          onReady(event) {
            if (id !== attempt) return;
            event.target.setVolume(getValue('Master Volume'));
            event.target.setPlaybackQuality('hd1080');
            if (withSound) event.target.unMute(); else event.target.mute();
            event.target.playVideo();
          },
          onStateChange(event) {
            if (id !== attempt) return;
            if (event.data === yt.PlayerState.PLAYING) { reveal(); watchForEnd(id); }
            if (event.data === yt.PlayerState.ENDED) openScene('settings');
            if (event.data === yt.PlayerState.BUFFERING) {
              clearTimeout(watchdog);
              watchdog = setTimeout(() => fallback(id), 6500);
            }
          },
          onAutoplayBlocked: () => fallback(id), onError: () => fallback(id)
        }
      });
      player.getIframe().title = 'GTA 6 Intro Screen';
      player.getIframe().tabIndex = -1;
    } catch { fallback(id); }
  }

  async function show() {
    stop();
    const id = attempt;
    scene.classList.remove('playing');
    cover.hidden = false;
    if (location.protocol !== 'file:') loadAPI().catch(() => {});
    await cover.querySelector('img').decode().catch(() => {});
    if (id === attempt) timer = setTimeout(() => start(false), 2200);
  }
  cover.onclick = () => { if (!running) start(true); else { withSound = true; player?.unMute?.(); if (localVideo) localVideo.muted = false; } };
  return { show, stop };
})();
