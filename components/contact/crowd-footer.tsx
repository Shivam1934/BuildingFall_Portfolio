"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "../../content/portfolio";

const FULL_NAME = profile.fullName;
const ROLE = "M.Sc. IT · MERN Stack Developer Intern";

// Sprite sheet: 5 cols × 3 rows = 15 sprites per sheet, 2 sheets = 30 total
const COLS = 5;
const ROWS = 3;

type Sprite = { sheet: number; col: number; row: number };

// Build 30 sprites from both sheets
function buildSprites(): Sprite[] {
  const s: Sprite[] = [];
  for (let sheet = 0; sheet < 2; sheet++)
    for (let row = 0; row < ROWS; row++)
      for (let col = 0; col < COLS; col++)
        s.push({ sheet, col, row });
  return s;
}

const ALL_SPRITES = buildSprites(); // 30 sprites

type Walker = {
  spriteIdx: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  dir: 1 | -1;
};

export function CrowdFooter() {
  const rearRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const charRef = useRef<HTMLImageElement>(null);
  const pausedRef = useRef(false);
  const manualPauseRef = useRef(false);
  const sceneVisibleRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const rafRef = useRef(0);
  const walkersRef = useRef<{ rear: Walker[]; front: Walker[] }>({ rear: [], front: [] });
  const imgs = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef(0);
  const sceneRef = useRef<HTMLDivElement>(null);
  const syncPlaybackRef = useRef<() => void>(() => {});
  const [paused, setPaused] = useState(false);

  const isMobile = useCallback(() => window.innerWidth < 600, []);

  const buildWalkers = useCallback((W: number) => {
    const mobile = isMobile();
    const rearCount = mobile ? 7 : 25;
    const frontCount = mobile ? 3 : 16;

    const rear: Walker[] = [];
    for (let i = 0; i < rearCount; i++) {
      rear.push({
        spriteIdx: i % ALL_SPRITES.length,
        x: (i / rearCount) * (W + 300) - 150,
        y: 0,
        // rear walkers: smaller — 0.28–0.36 of scene height so full figure visible
        size: 0.28 + (i % 5) * 0.016,
        speed: (W / (12 + (i % 5) * 0.8)) * (i % 2 === 0 ? 1 : 0.85),
        phase: (i / rearCount) * Math.PI * 2,
        dir: 1,
      });
    }

    const front: Walker[] = [];
    for (let i = 0; i < frontCount; i++) {
      front.push({
        spriteIdx: (i + rearCount) % ALL_SPRITES.length,
        x: W - (i / frontCount) * (W + 300),
        y: 0,
        // front walkers: slightly bigger — 0.38–0.48
        size: 0.38 + (i % 4) * 0.025,
        speed: (W / (10 + (i % 4) * 0.7)) * (i % 2 === 0 ? 1 : 0.9),
        phase: (i / frontCount) * Math.PI * 2,
        dir: -1,
      });
    }
    walkersRef.current = { rear, front };
  }, [isMobile]);

  const resizeCanvases = useCallback(() => {
    const rear = rearRef.current;
    const front = frontRef.current;
    const scene = sceneRef.current;
    if (!rear || !front || !scene) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = scene.offsetWidth;
    const H = scene.offsetHeight;
    rear.width = W * dpr; rear.height = H * dpr;
    rear.style.width = W + "px"; rear.style.height = H + "px";
    front.width = W * dpr; front.height = H * dpr;
    front.style.width = W + "px"; front.style.height = H + "px";
    buildWalkers(W);
  }, [buildWalkers]);

  const drawWalker = useCallback((
    ctx: CanvasRenderingContext2D,
    walker: Walker,
    sceneH: number,
    now: number,
    cropBottom: boolean,
    dpr: number,
  ) => {
    const sp = ALL_SPRITES[walker.spriteIdx % ALL_SPRITES.length];
    const img = imgs.current[sp.sheet];
    if (!img?.complete || !img.naturalWidth) return;

    const spriteNatW = img.naturalWidth / COLS;
    const spriteNatH = img.naturalHeight / ROWS;
    // Scale so full figure height = sceneH * size (much smaller than before)
    const drawH = sceneH * walker.size;
    const drawW = drawH * (spriteNatW / spriteNatH);

    const bob = Math.sin(now / 500 + walker.phase) * 4 * dpr;
    // Rear walkers sit at 78% of scene height (feet at ~78%), front at bottom
    const baseY = cropBottom
      ? sceneH * dpr * 1.05
      : sceneH * dpr * 0.78;
    const y = baseY + bob;

    const sx = sp.col * spriteNatW;
    const sy = sp.row * spriteNatH;

    ctx.save();
    if (cropBottom) {
      ctx.beginPath();
      ctx.rect(0, 0, ctx.canvas.width, sceneH * dpr * 0.95);
      ctx.clip();
    }
    ctx.drawImage(
      img,
      sx, sy, spriteNatW, spriteNatH,
      walker.x * dpr - (drawW * dpr) / 2,
      y - drawH * dpr,
      drawW * dpr,
      drawH * dpr
    );
    ctx.restore();
  }, []);

  useEffect(() => {
    function render(now: number) {
      rafRef.current = 0;
      if (pausedRef.current) return;

      const rear = rearRef.current;
      const front = frontRef.current;
      const scene = sceneRef.current;
      if (!rear || !front || !scene) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = rear.width / dpr;
      const H = rear.height / dpr;
      const rCtx = rear.getContext("2d");
      const fCtx = front.getContext("2d");
      if (!rCtx || !fCtx) return;

      rCtx.clearRect(0, 0, rear.width, rear.height);
      fCtx.clearRect(0, 0, front.width, front.height);

      const elapsed = 16;
      for (const w of walkersRef.current.rear) {
        w.x += (w.speed * elapsed) / 1000 * w.dir;
        if (w.dir === 1 && w.x > W + 100) w.x = -100;
        if (w.dir === -1 && w.x < -100) w.x = W + 100;
      }
      for (const w of walkersRef.current.front) {
        w.x += (w.speed * elapsed) / 1000 * w.dir;
        if (w.dir === 1 && w.x > W + 100) w.x = -100;
        if (w.dir === -1 && w.x < -100) w.x = W + 100;
      }

      const rearWalkers = walkersRef.current.rear;
      const frontWalkers = walkersRef.current.front;

      for (let i = 0; i < rearWalkers.length; i++) {
        const canvas = i % 5 === 0 ? fCtx : rCtx;
        drawWalker(canvas, rearWalkers[i], H, now, false, dpr);
      }
      for (const w of frontWalkers) {
        drawWalker(fCtx, w, H, now, true, dpr);
      }

      rafRef.current = requestAnimationFrame(render);
    }

    const syncPlayback = () => {
      const shouldPause = manualPauseRef.current
        || reducedMotionRef.current
        || document.hidden
        || !sceneVisibleRef.current;
      pausedRef.current = shouldPause;
      setPaused(shouldPause);

      if (shouldPause) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      } else if (loadedRef.current === 2 && !rafRef.current) {
        rafRef.current = requestAnimationFrame(render);
      }
    };
    syncPlaybackRef.current = syncPlayback;

    loadedRef.current = 0;
    sceneVisibleRef.current = false;
    const srcs = ["/footer/crowd1.png", "/footer/crowd2.png"];
    const imageRefs: HTMLImageElement[] = [];
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      syncPlayback();
    };
    const onVisibilityChange = () => syncPlayback();
    const onResize = () => resizeCanvases();

    mq.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onResize);

    const obs = new IntersectionObserver(([entry]) => {
      sceneVisibleRef.current = entry.isIntersecting;
      syncPlayback();
    });
    if (sceneRef.current) obs.observe(sceneRef.current);

    srcs.forEach((src, i) => {
      const img = new Image();
      img.onload = () => {
        loadedRef.current++;
        if (loadedRef.current === 2) {
          resizeCanvases();
          syncPlayback();
        }
      };
      img.onerror = () => console.error(`Unable to load crowd sprite sheet: ${src}`);
      img.src = src;
      imageRefs[i] = img;
      imgs.current[i] = img;
    });

    // Watch for the falling character landing — show standing character after
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const contact = document.getElementById("contact");
    const landingObserver = contact ? new MutationObserver(() => {
      const landed = contact.hasAttribute("data-fall-landed");
      if (landed) {
        revealTimer = setTimeout(() => {
          charRef.current?.classList.add("cf-visible");
          // Fade out the fixed fall-layer overlay
          const fallLayer = document.querySelector<HTMLElement>(".fall-layer");
          if (fallLayer) {
            fallLayer.style.transition = "opacity 0.5s ease";
            fallLayer.style.opacity = "0";
          }
        }, 300);      } else {
        // Scrolled back up — reset for next fall
        if (revealTimer) { clearTimeout(revealTimer); revealTimer = null; }
        charRef.current?.classList.remove("cf-visible");
        const fallLayer = document.querySelector<HTMLElement>(".fall-layer");
        if (fallLayer) {
          fallLayer.style.transition = "none";
          fallLayer.style.opacity = "1";
        }
      }
    }) : null;
    if (landingObserver && contact) {
      landingObserver.observe(contact, { attributes: true, attributeFilter: ["data-fall-landed"] });
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mq.removeEventListener("change", onMotionChange);
      obs.disconnect();
      landingObserver?.disconnect();
      imageRefs.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      sceneVisibleRef.current = false;
      syncPlaybackRef.current = () => {};
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, [drawWalker, resizeCanvases]);

  function togglePause() {
    manualPauseRef.current = !manualPauseRef.current;
    syncPlaybackRef.current();
  }

  function backToTop(e: React.MouseEvent) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="crowd-footer" id="contact" aria-labelledby="cf-contact-title">

      {/* Crowd scene — building facade and landing zone */}
      <div className="cf-scene" ref={sceneRef}>

        {/* Landing zone — the fall animation targets fall-ground inside here */}
        <div className="fall-landing" aria-hidden="true" hidden>
          <div className="fall-ground" />
          <svg className="fall-splash" viewBox="0 0 260 80" focusable="false">
            <path d="M9 48c19 1 31-10 57-11 21 0 29 4 43-1 13-5 9-13 21-12 8 1 12 11 24 13 20 4 36-3 60 2 15 3 24 8 39 8-12 5-32 5-57 7-30 4-49 1-65 5-24 5-45-1-62-1-21 0-43-4-60-10Z" fill="#841e25" />
            <path d="M38 36c-6-4-13-3-17-1 5 4 11 5 17 1Zm47-12c-9-8-16-10-20-8 1 5 12 10 20 8Zm32-12c-4-5-10-8-14-6 1 4 9 7 14 6Zm34 5c2-7 8-12 12-10 0 6-7 11-12 10Zm39 10c3-7 12-12 18-10-2 5-13 10-18 10Zm24 33c-8 1-11 5-9 7 4 3 13 1 16-3-1-2-3-4-7-4ZM57 63c-10 0-15 5-12 7 4 2 10-1 12-7Z" fill="#ab3037" />
            <path d="M77 48c19-4 33 1 52-4 20-4 45 0 63 1-23 1-37 1-61 8-17 4-38-2-54-5Z" fill="#5a141c" />
          </svg>
        </div>

        {/* Ghost watermark text — behind everything */}
        <div className="cf-bg-text" aria-hidden="true">
          Let&apos;s build<br />something<span className="cf-bg-accent">.</span>
        </div>

        {/* Rear canvas — behind character */}
        <canvas ref={rearRef} className="cf-canvas cf-canvas-rear" aria-hidden="true" />

        {/* Character — standing, in front of crowd */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={charRef}
          src="/footer/character.png"
          alt={FULL_NAME}
          className="cf-character"
          draggable={false}
        />

        {/* Front canvas — walkers pass behind character */}
        <canvas ref={frontRef} className="cf-canvas cf-canvas-front" aria-hidden="true" />

        {/* Pause button */}
        <button
          className="cf-pause"
          onClick={togglePause}
          aria-pressed={paused}
          aria-label={paused ? "Resume crowd animation" : "Pause crowd animation"}
        >
          <span aria-hidden="true">{paused ? "▶" : "❙❙"}</span>
        </button>
      </div>

      {/* Black caption strip */}
      <div className="cf-caption">Finally, some traffic on my website.</div>

      {/* Black info bar */}
      <div className="cf-bar">
        <div className="cf-bar-inner">
          <div className="cf-col cf-identity">
            <p className="cf-name" id="cf-contact-title">{FULL_NAME}</p>
            <p className="cf-role">{ROLE}</p>
          </div>
          <div className="cf-col cf-explore">
            <p className="cf-label">Explore</p>
            <nav aria-label="Footer navigation">
              <a href="#about">About</a>
              <a href="#work">Work</a>
              <a href="#contact">Contact</a>
            </nav>
          </div>
          <div className="cf-col cf-contact">
            <p className="cf-label">Get in touch</p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={profile.phoneHref}>{profile.phone}</a>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <p className="cf-location">{profile.location}</p>
            <p className="cf-copy">© {new Date().getFullYear()} {FULL_NAME}</p>
          </div>
        </div>
        <div className="cf-bar-bottom">
          <span>See you around.</span>
          <a href="#top" onClick={backToTop} className="cf-backtop">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
