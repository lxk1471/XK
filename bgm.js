(() => {
const audio = document.getElementById('site-bgm');
const button = document.getElementById('music-toggle');
if (!audio || !button) return;
const label = button.querySelector('.music-label') || button.querySelector('span');
// First visit: stay off until the visitor taps. Afterwards remember the choice.
let pref = null;
try { pref = localStorage.getItem('portfolio-music'); } catch {}
let enabled = pref === 'on', frame = 0, generation = 0, blocked = false, failed = false;
const videos = [...document.querySelectorAll('video')];
const videoPlaying = () => videos.some(v => !v.paused && !v.ended);
function draw() {
 const paused = enabled && !blocked && videoPlaying();
 label.textContent = failed ? '音樂載入失敗・重試' : !enabled ? '音樂：關' : blocked ? '點按開啟音樂' : paused ? '音樂已暫停' : '音樂播放中';
 button.dataset.state = failed || blocked ? 'blocked' : !enabled ? 'off' : paused ? 'paused' : 'on';
 button.setAttribute('aria-pressed', String(enabled && !blocked && !failed));
 button.setAttribute('aria-label', enabled && !blocked && !failed ? '關閉背景音樂' : '開啟背景音樂');
 button.title = 'Reverie · Scott Buckley';
}
function stop() { generation++; cancelAnimationFrame(frame); audio.pause(); audio.volume = 0; }
async function start() {
 if (!enabled || videoPlaying() || document.hidden) { draw(); return; }
 const token = ++generation;
 cancelAnimationFrame(frame); audio.volume = 0;
 try {
  await audio.play();
  if (token !== generation) return;
  blocked = false; failed = false; draw();
  const began = performance.now();
  function fade(now) {
   if (token !== generation) return;
   audio.volume = .15 * Math.min(1, (now - began) / 1800);
   if (now - began < 1800) frame = requestAnimationFrame(fade);
  }
  frame = requestAnimationFrame(fade);
 } catch { if (token === generation) { blocked = true; draw(); } }
}
button.addEventListener('click', () => {
 enabled = blocked || failed || !enabled;
 if ((blocked || failed) && audio.error) audio.load();
 blocked = false; failed = false;
 try { localStorage.setItem('portfolio-music', enabled ? 'on' : 'off'); } catch {}
 if (enabled) start(); else stop();
 draw();
});
videos.forEach(video => {
 video.addEventListener('play', () => { stop(); draw(); });
 ['pause','ended'].forEach(event => video.addEventListener(event, () => { if (!videoPlaying()) start(); draw(); }));
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
window.addEventListener('pagehide', stop);
audio.addEventListener('error', () => { stop(); failed = true; draw(); });
draw(); if (enabled) start();
})();
