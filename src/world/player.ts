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
  let index = 0,
    started = false;
  function stamp(value: number) {
    const s = Math.round(value);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function progress() {
    const duration = audio.duration || albums[index].duration;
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
  function select(step: number, continuePlaying = !audio.paused) {
    audio.pause();
    index = (index + step + albums.length) % albums.length;
    const album = albums[index];
    title.textContent = miniTitle.textContent = album.title;
    artist.textContent = miniArtist.textContent = album.artist;
    cover.src = album.cover;
    miniTitle.title = album.title;
    number.textContent = "0" + (index + 1) + " / 04";
    audio.src = album.src;
    status.textContent = album.label;
    seek.value = "0";
    seek.style.setProperty("--progress", "0%");
    seek.disabled = true;
    clock.textContent = "0:00 / " + stamp(album.duration);
    if (continuePlaying) toggle();
    buttons();
  }
  function toggle() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (audio.error) audio.load();
    status.textContent = albums[index].label;
    audio.play().catch((e) => {
      if (e.name !== "AbortError")
        status.textContent = "Couldn’t play. Press play to retry.";
    });
  }
  audio.onplay = audio.onpause = buttons;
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

  select(0);
  return {
    select,
    toggle,
    get index() {
      return index;
    },
    audio,
  };
}
