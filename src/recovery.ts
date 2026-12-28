import { navigate } from "astro:transitions/client";

// Astro normally falls back to a full document load if the route fetch fails.
// Keep the current document (including its audio) until retry or another route
// supersedes the failed navigation and aborts its signal.
document.addEventListener("astro:before-preparation", (event) => {
  if (event.formData || event.to.origin !== location.origin) return;
  const load = event.loader;
  event.loader = async () => {
    await load();
    if (event.signal.aborted || !event.defaultPrevented) return;
    document.dispatchEvent(new Event("navigation-failed"));
    const panel = document.querySelector<HTMLElement>("#route-error")!;
    const retry = panel.querySelector("button")!;
    panel.hidden = false;
    retry.onclick = () => {
      void navigate(event.to.href, {
        history: event.navigationType === "push" ? "push" : "replace",
        info: event.info?.openPlayer ? { openPlayer: true } : undefined,
      });
    };
    await new Promise<void>((resolve) => {
      event.signal.addEventListener(
        "abort",
        () => {
          panel.hidden = true;
          retry.onclick = null;
          resolve();
        },
        { once: true },
      );
    });
  };
});

function watchArtwork() {
  const stage = document.querySelector<HTMLElement>(".gallery .stage");
  if (!stage) return;
  const images = Array.from(
    stage.querySelectorAll<HTMLImageElement>("img:not(.ink)"),
  );
  const panel = document.querySelector<HTMLElement>("#art-error")!;
  const retry = panel.querySelector("button")!;
  function update() {
    const failed = images.some(
      (image) => image.complete && !image.naturalWidth,
    );
    panel.hidden = !failed;
    stage.classList.toggle("missing-art", failed);
  }
  for (const image of images) {
    image.onerror = update;
    image.onload = update;
  }
  retry.onclick = () => {
    for (const image of images) {
      if (!image.complete || image.naturalWidth) continue;
      const url = new URL(image.src);
      url.searchParams.set("retry", String(Date.now()));
      image.src = url.href;
    }
    update();
  };
  update();
}
document.addEventListener("astro:page-load", watchArtwork);
