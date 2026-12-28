import { albums } from "./vinyl";
export function player(redraw: () => void, exit: () => void) {
  const q = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const audio = new Audio(),
    seek = q<HTMLInputElement>("seek");
  const clock = q("clock"),
    listen = q("listen");
  const play = q("play"),
    status = q("audio-status");
  audio.preload = "none";
  // The room controls are detached while a detail page is visible.
  const title = q("title"),
    artist = q("artist"),
    number = q("number");
  const miniPlay = q("mini-play"),
    cover = q<HTMLImageElement>("mini-cover");
  const miniTitle = q("mini-title"),
    miniArtist = q("mini-artist");
  let started = false;
  // The assigned source changes synchronously, even while currentSrc still
  // refers to the previous resource during the browser's loading algorithm.
  function currentIndex() {
    const src = audio.getAttribute("src");
    return albums.findIndex((album) => album.src === src);
  }
  function stamp(value: number) {
    const s = Math.round(value);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function progress() {
    const duration = audio.duration || albums[currentIndex()].duration;
    seek.value = String((1000 * audio.currentTime) / duration);
    seek.style.setProperty("--progress", Number(seek.value) / 10 + "%");
    const time = stamp(audio.currentTime) + " / " + stamp(duration);
    clock.textContent = time;
    seek.setAttribute("aria-valuetext", time);
  }
  function buttons() {
    const playing = !audio.paused;
    play.classList.toggle("playing", playing);
    play.setAttribute("aria-label", playing ? "Pause" : "Play");
    if (playing) started = true;
    listen.hidden = !started;
    miniPlay.classList.toggle("playing", playing);
    miniPlay.setAttribute("aria-label", playing ? "Pause" : "Resume");
    redraw();
  }
  function syncTrack() {
    const index = currentIndex();
    const album = albums[index];
    title.textContent = miniTitle.textContent = album.title;
    artist.textContent = miniArtist.textContent = album.artist;
    if (cover.getAttribute("src") !== album.cover) cover.src = album.cover;
    miniTitle.title = album.title;
    number.textContent = [index + 1, albums.length]
      .map((n) => String(n).padStart(2, "0")).join(" / ");
    status.textContent = album.label;
    seek.disabled = !Number.isFinite(audio.duration);
    progress();
    buttons();
  }
  function select(step: number, continuePlaying = !audio.paused) {
    const index = (currentIndex() + step + albums.length) % albums.length;
    audio.pause();
    audio.src = albums[index].src;
    audio.load();
    if (continuePlaying) toggle();
    syncTrack();
    document.dispatchEvent(new Event("record-change"));
  }
  function toggle() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (audio.error) audio.load();
    const track = albums[currentIndex()];
    status.textContent = track.label;
    audio.play().catch((e) => {
      if (e.name !== "AbortError" && track === albums[currentIndex()] && audio.paused)
        status.textContent = "Couldn’t play. Press play to retry.";
    });
  }
  audio.onplay = audio.onpause = buttons;
  audio.onplaying = syncTrack;
  // Astro persists the compact controls while the room itself is detached.
  function restorePlayer() {
    if (!listen.isConnected) q("listen").replaceWith(listen);
    syncTrack();
  }
  document.addEventListener("astro:after-swap", restorePlayer);
  window.addEventListener("pageshow", restorePlayer);
  audio.onended = () => {
    if (audio.ended) select(1, true);
  };
  audio.onloadedmetadata = () => {
    seek.disabled = !Number.isFinite(audio.duration);
    progress();
  };
  audio.ontimeupdate = progress;
  seek.oninput = () => {
    audio.currentTime = (audio.duration * Number(seek.value)) / 1000;
    progress();
    redraw();
  };
  q("prev").onclick = () => select(-1);
  q("next").onclick = () => select(1);
  play.onclick = toggle;
  q("leave").onclick = exit;
  miniPlay.onclick = toggle;
  q("mini-prev").onclick = () => select(-1);
  q("mini-next").onclick = () => select(1);
  window.addEventListener("keydown", (e) => {
    if (
      document.body.dataset.mode !== "music" ||
      e.target === seek ||
      e.altKey ||
      e.metaKey
    )
      return;
    if (e.key === "ArrowLeft") select(-1);
    if (e.key === "ArrowRight") select(1);
  });

  audio.src = albums[0].src;
  syncTrack();
  return {
    select,
    toggle,
    get index() {
      return currentIndex();
    },
    audio,
  };
}
