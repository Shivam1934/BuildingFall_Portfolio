"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Building } from "./building";
import {
  ABOUT_ICON_PARALLAX_SPEED,
  BUILDING_SCROLL_END_TARGET,
  BUILDING_PARALLAX_SPEED,
  CHARACTER_VIEWPORT_Y,
  FLOOR_CONFIG,
  FLOOR_COUNT,
  FLOOR_HEIGHT,
  SECTION_FLOOR_MAPPING,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./config";

type FloorSegment = {
  start: number;
  end: number;
  fromFloor: number;
  toFloor: number;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const ease = (progress: number) => progress * progress * (3 - 2 * progress);

function setBuildingState(active: boolean, complete: boolean, reducedMotion: boolean) {
  document.body.toggleAttribute("data-building-active", active);
  document.body.toggleAttribute("data-building-complete", complete);

  if (!reducedMotion) return;
  const footer = document.getElementById(BUILDING_SCROLL_END_TARGET);
  const landing = footer?.querySelector<HTMLElement>(".fall-landing");
  if (!footer || !landing) return;
  footer.toggleAttribute("data-fall-landed", complete);
  landing.hidden = !complete;
  landing.style.setProperty("--splash-opacity", complete ? "0.72" : "0");
}

export function ScrollTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cameraRef = useRef<SVGGElement>(null);
  const parallaxRef = useRef<SVGGElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scene = sectionRef.current;
    const svg = svgRef.current;
    const camera = cameraRef.current;
    const parallax = parallaxRef.current;
    const footer = document.getElementById(BUILDING_SCROLL_END_TARGET);
    const about = document.getElementById("about");
    const aboutSketches = about?.querySelector<HTMLElement>(".code-sketches") ?? null;
    const mappedSections = SECTION_FLOOR_MAPPING.map(({ section, ...mapping }) => ({
      element: document.getElementById(section),
      ...mapping,
    }));

    if (!scene || !svg || !camera || !parallax || !footer
      || mappedSections.some(({ element }) => !element)) {
      console.error("The building timeline requires its scene, mapped sections, and footer.");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const impactEffects = FLOOR_CONFIG.slice(1).map((floor) => ({
      number: floor.number,
      crack: svg.querySelector<SVGGElement>(`[data-floor-crack="${floor.number}"]`),
      dust: svg.querySelector<SVGGElement>(`[data-floor-impact="${floor.number}"]`),
    }));
    let segments: FloorSegment[] = [];
    let pageEnd = 1;
    let unitScaleX = 1;
    let unitScaleY = 1;
    let aboutTop = 0;
    let aboutHeight = 1;

    const documentTop = (element: HTMLElement) => element.getBoundingClientRect().top + window.scrollY;

    const measure = () => {
      pageEnd = Math.max(1, documentTop(footer));
      const bounds = svg.getBoundingClientRect();
      unitScaleX = Math.max(0.001, bounds.width / WORLD_WIDTH);
      unitScaleY = Math.max(0.001, bounds.height / WORLD_HEIGHT);
      if (about) {
        aboutTop = documentTop(about);
        aboutHeight = Math.max(1, about.offsetHeight);
      }
      const furnitureScaleY = unitScaleX / unitScaleY;
      svg.querySelectorAll<SVGGElement>("[data-floor-baseline]").forEach((furniture) => {
        const baseline = Number(furniture.dataset.floorBaseline);
        furniture.setAttribute(
          "transform",
          `translate(0 ${baseline}) scale(1 ${furnitureScaleY}) translate(0 ${-baseline})`,
        );
      });
      const firstSection = mappedSections[0]?.element;
      let cursor = firstSection ? clamp(documentTop(firstSection), 0, pageEnd) : 0;
      let currentFloor = FLOOR_CONFIG[0].number;
      const nextSegments: FloorSegment[] = [];

      const addSegment = (start: number, end: number, fromFloor: number, toFloor: number) => {
        if (end > start) nextSegments.push({ start, end, fromFloor, toFloor });
      };

      for (const mapping of mappedSections) {
        const element = mapping.element;
        if (!element) continue;
        const start = clamp(documentTop(element), cursor, pageEnd);
        const end = clamp(documentTop(element) + element.offsetHeight, start, pageEnd);
        const transitionLength = Math.min(Math.max(32, (end - start) * 0.04), 72);
        const gap = start - cursor;
        const mappingStart = currentFloor === mapping.fromFloor || gap >= transitionLength
          ? start
          : Math.min(end, start + transitionLength - gap);
        addSegment(cursor, mappingStart, currentFloor, mapping.fromFloor);
        addSegment(mappingStart, end, mapping.fromFloor, mapping.toFloor);
        cursor = end;
        currentFloor = mapping.toFloor;
      }

      addSegment(cursor, pageEnd, currentFloor, 1);
      segments = nextSegments;
    };

    const sampleFloor = (scroll: number) => {
      const segment = segments.find(({ end }) => scroll <= end) ?? segments[segments.length - 1];
      if (!segment) return FLOOR_CONFIG[0].number;
      const progress = ease(clamp((scroll - segment.start) / Math.max(1, segment.end - segment.start), 0, 1));
      return mix(segment.fromFloor, segment.toFloor, progress);
    };

    const render = (pageProgress: number) => {
      const scroll = clamp(pageProgress, 0, 1) * pageEnd;
      const floorPosition = reducedMotion ? FLOOR_COUNT : sampleFloor(scroll);
      const floorOffset = FLOOR_COUNT - floorPosition;
      const nearestFloor = clamp(Math.round(floorPosition), 1, FLOOR_COUNT);
      const distanceFromLanding = Math.abs(floorPosition - nearestFloor);
      const impact = reducedMotion || nearestFloor >= FLOOR_COUNT
        ? 0
        : clamp(1 - distanceFromLanding / 0.11, 0, 1);

      const opacity = reducedMotion ? 1 - ease(pageProgress) : 1;
      scene.style.opacity = reducedMotion ? String(opacity) : "";
      const cameraShake = reducedMotion
        ? 0
        : Math.sin(scroll * 0.045 + nearestFloor) * impact * 5 / unitScaleX;
      const cameraY = window.innerHeight * CHARACTER_VIEWPORT_Y / unitScaleY
        - FLOOR_CONFIG[0].y
        - floorOffset * FLOOR_HEIGHT * BUILDING_PARALLAX_SPEED;
      camera.setAttribute("transform", `translate(${cameraShake} ${cameraY})`);
      parallax.setAttribute("transform", `translate(0 ${cameraY * 0.24})`);

      for (const effect of impactEffects) {
        const strength = reducedMotion ? 0 : clamp(1 - Math.abs(floorPosition - effect.number) / 0.11, 0, 1);
        if (effect.crack) effect.crack.style.opacity = String(strength * 0.9);
        if (effect.dust) {
          effect.dust.style.opacity = String(strength * 0.8);
          effect.dust.style.transform = `translateY(${(1 - strength) * 5}px) scale(${0.85 + strength * 0.2})`;
        }
      }

      if (aboutSketches) {
        const parallaxOffset = clamp(scroll - aboutTop, 0, aboutHeight) * ABOUT_ICON_PARALLAX_SPEED;
        aboutSketches.style.transform = `translate3d(0, ${parallaxOffset}px, 0)`;
      }

      if (indicatorRef.current) {
        indicatorRef.current.textContent = `Floor ${nearestFloor} / ${FLOOR_COUNT}`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(pageProgress < 0.025 ? 1 : 0);
      }
    };

    measure();
    render(0);

    const progressState = { value: 0 };
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        endTrigger: footer,
        end: "top top",
        scrub: 0.3,
        invalidateOnRefresh: true,
        onEnter: () => setBuildingState(true, false, reducedMotion),
        onEnterBack: () => setBuildingState(true, false, reducedMotion),
        onLeave: () => setBuildingState(false, true, reducedMotion),
        onLeaveBack: () => setBuildingState(false, false, reducedMotion),
        onRefresh: (self) => {
          measure();
          setBuildingState(self.progress < 1, self.progress >= 1, reducedMotion);
          render(self.progress);
        },
      },
    });

    timeline.to(progressState, {
      value: 1,
      duration: 1,
      ease: "none",
      onUpdate: () => render(progressState.value),
    });

    let refreshFrame = 0;
    const resizeObserver = new ResizeObserver(() => {
      if (refreshFrame) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh();
      });
    });
    const main = document.getElementById("main");
    if (main) resizeObserver.observe(main);
    resizeObserver.observe(footer);
    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(refreshFrame);
      resizeObserver.disconnect();
      timeline.scrollTrigger?.kill();
      timeline.kill();
      setBuildingState(false, false, reducedMotion);
    };
  }, []);

  return (
    <section className="building-descent" ref={sectionRef} aria-label={`Office building with ${FLOOR_COUNT} floors`}>
      <h2 className="sr-only">A character descends through an office building</h2>
      <div className="building-viewport">
        <Building
          svgRef={svgRef}
          cameraRef={cameraRef}
          parallaxRef={parallaxRef}
        />
        <div className="building-hud" aria-hidden="true">
          <span className="building-floor-indicator" ref={indicatorRef}>Floor {FLOOR_COUNT} / {FLOOR_COUNT}</span>
          <span className="building-scroll-hint" ref={hintRef}>Scroll to descend <span>↓</span></span>
        </div>
      </div>
    </section>
  );
}
