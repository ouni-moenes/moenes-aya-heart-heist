import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import bunnyArt from "../components/bunny-art.svg?raw";
import bunnyStyles from "../bunny.css?url";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A little surprise for Aya" },
      {
        name: "description",
        content: "A tiny gift and a very soft bunny, made with love for Aya.",
      },
      { property: "og:title", content: "A little surprise for Aya" },
      {
        property: "og:description",
        content: "A tiny gift and a very soft bunny, made with love for Aya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "stylesheet", href: bunnyStyles }],
  }),
  component: BunnyGift,
});

function BunnyGift() {
  const sceneRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const bunny = scene?.querySelector<SVGGElement>("#bunny");
    if (!scene || !bunny) return;

    let audioContext: AudioContext | undefined;
    const timers = new Set<number>();

    const later = (className: string, duration = 950) => {
      bunny.classList.remove(className);
      void bunny.getBoundingClientRect();
      bunny.classList.add(className);
      const timer = window.setTimeout(() => {
        bunny.classList.remove(className);
        timers.delete(timer);
      }, duration);
      timers.add(timer);
    };

    const softPurr = () => {
      try {
        const Audio = window.AudioContext;
        if (!Audio) return;
        audioContext ??= new Audio();
        if (audioContext.state === "suspended") void audioContext.resume();
        const now = audioContext.currentTime;
        const master = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 260;
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.035, now + 0.12);
        master.gain.setValueAtTime(0.028, now + 0.9);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        filter.connect(master);
        master.connect(audioContext.destination);

        const tone = audioContext.createOscillator();
        tone.type = "sine";
        tone.frequency.setValueAtTime(84, now);
        tone.frequency.linearRampToValueAtTime(72, now + 0.7);
        tone.frequency.linearRampToValueAtTime(88, now + 1.35);
        tone.connect(filter);
        tone.start(now);
        tone.stop(now + 1.55);

        const pulse = audioContext.createOscillator();
        const pulseGain = audioContext.createGain();
        pulse.type = "sine";
        pulse.frequency.value = 3.5;
        pulseGain.gain.value = 0.009;
        pulse.connect(pulseGain);
        pulseGain.connect(master.gain);
        pulse.start(now);
        pulse.stop(now + 1.5);
      } catch {
        // The visual cuddle still works when sound is unavailable.
      }
    };

    const react = (target: EventTarget | null) => {
      if (!(target instanceof Element) || !scene.classList.contains("opened")) return;
      const zone = target.closest<SVGElement>("[data-action]");
      if (!zone) return;
      switch (zone.dataset["action"]) {
        case "nose":
          later("sneeze", 850);
          break;
        case "pet":
          softPurr();
          later("purr", 1450);
          break;
        case "ear":
          later("ear-twitch", 850);
          break;
        case "head":
          later("blink", 500);
          break;
        case "paw":
          later("wave", 800);
          break;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-action]")) {
        event.preventDefault();
        react(event.target);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.key === "Enter" || event.key === " ") &&
        event.target instanceof Element &&
        event.target.closest("[data-action]")
      ) {
        event.preventDefault();
        react(event.target);
      }
    };

    scene.addEventListener("pointerdown", onPointerDown);
    scene.addEventListener("keydown", onKeyDown);
    const openingTimer = window.setTimeout(() => scene.classList.add("opened"), 1150);

    return () => {
      window.clearTimeout(openingTimer);
      timers.forEach(window.clearTimeout);
      scene.removeEventListener("pointerdown", onPointerDown);
      scene.removeEventListener("keydown", onKeyDown);
      void audioContext?.close();
    };
  }, []);

  return (
    <main className="scene" ref={sceneRef} aria-label="A gentle bunny surprise for Aya">
      <div className="wash wash-one" aria-hidden="true" />
      <div className="wash wash-two" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="little-stars" aria-hidden="true">
        <span className="star star-a">✳</span>
        <span className="star star-b">✧</span>
        <span className="star star-c">✳</span>
        <span className="star star-d">✧</span>
        <span className="star star-e">·</span>
        <span className="star star-f">·</span>
      </div>
      <div className="garden" dangerouslySetInnerHTML={{ __html: bunnyArt }} />
      <div className="kiss-note" aria-live="polite">
        <span>a kiss from moenes</span>
      </div>
      <div className="halo" aria-hidden="true" />
      <div className="fireflies" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </main>
  );
}
