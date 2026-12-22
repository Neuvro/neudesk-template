// The site's motion for Neudesk's headless parts (@neudesk-app/astro/parts): a part says what changes, this says how it
// moves, in the site's own durations, eases and distances (./tokens.ts, from the design tokens). Under reduced motion
// the parts don't call it: every change happens at once (the package's `instant`).
// `motion` is the site's motion for every part; `accordionMotion`, `formMotion` and `loopOf` are where one part moves
// its own way.
import { gsap } from "gsap";
import type { Motion } from "@neudesk-app/astro/parts";
import { dur, ease, stagger, distance } from "./tokens";

export const motion: Motion = {
  // A height to open (its own) or closed: the banner's settings, the accordion's answers.
  fold(el, open, from, done) {
    gsap.fromTo(el, { height: from, overflow: "hidden" }, {
      height: open ? "auto" : 0, duration: dur.slow, ease: ease.out,
      onComplete: () => { done(); gsap.set(el, { clearProps: "height,overflow" }); },
    });
  },
  // A height from one panel's to another's, from wherever it is: the tabs' box.
  resize(el, from, to, done) {
    gsap.fromTo(el, { height: from, overflow: "hidden" }, {
      height: to, duration: dur.slow, ease: ease.out,
      onComplete: () => { gsap.set(el, { clearProps: "height,overflow" }); done(); },
    });
  },
  // In from nothing (a beat late when it follows another change); out from wherever it is, at rest again once gone.
  fade(el, show, done, delay) {
    if (show) {
      gsap.fromTo(el, { autoAlpha: 0 }, {
        autoAlpha: 1, duration: dur.base, ease: ease.out, delay: delay ? dur.fast : 0,
        onComplete: () => { gsap.set(el, { clearProps: "opacity,visibility" }); done?.(); },
      });
      return;
    }
    gsap.to(el, {
      autoAlpha: 0, duration: dur.base, ease: ease.out,
      onComplete: () => { done?.(); gsap.set(el, { clearProps: "opacity,visibility" }); },
    });
  },
  // The banner rising in, and dropping away. In by opacity only, never visibility: the banner's part moves focus into it
  // as it opens (Cookie settings), and an element hidden by visibility can't take it.
  rise(el, show, done) {
    if (show) {
      gsap.fromTo(el, { opacity: 0, y: distance.rise }, {
        opacity: 1, y: 0, duration: dur.slow, ease: ease.out, clearProps: "all", onComplete: () => done?.(),
      });
      return;
    }
    gsap.to(el, {
      autoAlpha: 0, y: distance.rise, duration: dur.base, ease: ease.out,
      onComplete: () => { done?.(); gsap.set(el, { clearProps: "all" }); },
    });
  },
  // The tabs' highlight, moved and scaled (transform only), from wherever it is.
  place(el, to, smooth) {
    if (smooth) gsap.to(el, { x: to.x, scaleX: to.scaleX, duration: dur.slow, ease: ease.inout, overwrite: true });
    else gsap.set(el, { x: to.x, scaleX: to.scaleX });
  },
  // The carousel's track, from wherever it is.
  move(el, x, smooth) {
    if (smooth) gsap.to(el, { x, duration: dur.slow, ease: ease.inout, overwrite: true });
    else gsap.set(el, { x });
  },
  // Words crossfading in place (the carousel's position, the marquee's button), from wherever a last swap left them.
  swap(el, words) {
    gsap.killTweensOf(el);
    gsap.timeline()
      .to(el, { autoAlpha: 0, duration: dur.fast, ease: ease.out })
      .call(() => { el.textContent = words; })
      .to(el, { autoAlpha: 1, duration: dur.fast, ease: ease.out });
  },
  stop(...els) {
    gsap.killTweensOf(els);
  },
};

// The accordion's answers: the words fade in one stagger step after the fold starts, and out quickly as it closes.
// The part puts a closed answer's words back at rest once the fold has closed, and on `beforematch`, so the browser's
// find in page (which opens a hidden="until-found" answer itself) shows them.
export const accordionMotion: Motion = {
  ...motion,
  fade(el, show, done, delay) {
    if (show) {
      gsap.fromTo(el, { autoAlpha: 0 }, {
        autoAlpha: 1, duration: dur.base, delay: delay ? stagger.each : 0, ease: ease.out,
        onComplete: () => { gsap.set(el, { clearProps: "opacity,visibility" }); done?.(); },
      });
      return;
    }
    gsap.to(el, { autoAlpha: 0, duration: dur.fast, ease: ease.out, onComplete: () => done?.() });
  },
};

// The form's errors, summary and message: each opens to its height (what's under it eases down, never jumps), then
// fades and rises in a beat after, half the usual distance. Opacity only, never visibility: the part moves focus to
// the summary or the message as it appears, and an element hidden by visibility can't take it.
export const formMotion: Motion = {
  ...motion,
  rise(el, show, done) {
    if (!show) return motion.rise(el, show, done);
    gsap.fromTo(el, { opacity: 0, y: distance.rise / 2 }, {
      opacity: 1, y: 0, duration: dur.base, delay: dur.fast, ease: ease.out,
      clearProps: "opacity,transform", onComplete: () => done?.(),
    });
  },
};

// A loop that moves a track left by `distance` px every `cycle` seconds, without end (the marquee): it eases to a run
// or a stop over `slow`, and is rebuilt at a new distance from where it is. Killed, the track is put back at rest.
export const loopOf = (cycle: number): NonNullable<Motion["loop"]> => (el, distance) => {
  let tween: gsap.core.Tween | null = null;
  let running = false;
  const apply = (smooth: boolean) => {
    const l = tween;
    if (!l) return;
    gsap.killTweensOf(l);
    if (!smooth) { l.timeScale(running ? 1 : 0); if (running) l.play(); else l.pause(); return; }
    if (running) l.play();
    gsap.to(l, { timeScale: running ? 1 : 0, duration: dur.slow, ease: ease.out, onComplete: () => { if (!running) l.pause(); } });
  };
  const build = (d: number) => {
    const at = tween ? tween.progress() : 0;
    tween?.kill();
    tween = gsap.fromTo(el, { x: 0 }, { x: -d, duration: cycle, ease: "none", repeat: -1, paused: true });
    tween.progress(at);
    apply(false);
  };
  build(distance);
  return {
    run(on, smooth) { running = on; apply(smooth); },
    resize(d) { build(d); },
    kill() { if (tween) gsap.killTweensOf(tween); tween?.kill(); tween = null; gsap.set(el, { clearProps: "transform" }); },
  };
};
