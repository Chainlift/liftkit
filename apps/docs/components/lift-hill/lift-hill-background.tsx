"use client";

import { useEffect, useRef } from "react";
import "./lift-hill-background.css";

/*
 * Docs-only, not a LiftKit component: the home hero's backdrop, the view from the front seat going up a chain lift, in
 * one-point perspective. The vanishing point is the SVG's origin; lift-hill-background.css places it in the hero.
 *
 * A point at depth z lands at (x / z, y / z), so every number below is a size in viewBox units at depth 1. The side
 * rails and the chain trough run at the vanishing point, so riding past them doesn't change their shape. Only the cross
 * ties move. Each is a beam showing two faces: its top, and the front that faces the rider.
 *
 * The whole track bends down a little with distance, as if it starts to crest the hill ahead, which makes the view
 * feel tipped back and climbing. A point at depth z sits BEND * z * z lower than it would on straight track, so on screen
 * it drops BEND * z: nothing up close, the most at the crest.
 */
const TIE_HALF_WIDTH = 650;
const TIE_DROP = 203; // how far the track sits below eye level
const TIE_DEPTH = 0.25; // front edge to back edge, in depth
const TIE_HEIGHT = 70; // the front face
const RISE_DEPTH = 1; // a new tie's front face grows to full height over this much depth
const TIE_SPACING = 1.2;
const TROUGH_HALF_WIDTH = 160;
const CREST_Z = 4.3; // the track disappears over the top of the hill here
const NEAR_Z = 0.1; // anything closer is below the bottom of the hero
const SECONDS_PER_TIE = 2.4;
const BEND = 30;
const SAMPLES = 24; // points along each curved edge

const RAIL_END_X = 220;
const RAIL_EDGE_X = 1163; // the edge of the viewBox
const RAIL_SLOPE = 120 / RAIL_EDGE_X; // half the rail's height, per unit away from the vanishing point
// How far out to the side the rails run, in the world: far enough that their inner ends are at the crest
const RAIL_X = RAIL_END_X * CREST_Z;

// The box that hazes out the distance, around the far end of the track (lowered by the bend), and how far its edges
// blur (across, then down)
const HAZE = { x: -420, y: -200 + BEND * CREST_Z, width: 840, height: 285 };
const HAZE_BLUR = "100 40";

const TROUGH_NEAR_Y = 349; // where the center track leaves the bottom of the hero, on a desktop screen

const FIRST_TIE_Z = NEAR_Z - TIE_DEPTH;
const TIE_COUNT = Math.ceil((CREST_Z - FIRST_TIE_Z) / TIE_SPACING) + 1;

/** Where a point at (x, y) in the world lands on screen from depth z, track bend included. */
const point = (x: number, y: number, z: number) => `${(x / z).toFixed(2)} ${(y / z + BEND * z).toFixed(2)}`;

/** SAMPLES + 1 depths from near to far, closer together up close, where the screen changes fastest. */
function depths(nearZ: number, farZ: number): number[] {
  return Array.from({ length: SAMPLES + 1 }, (_, i) => 1 / (1 / nearZ + (i / SAMPLES) * (1 / farZ - 1 / nearZ)));
}

/** The top face of a piece of track between two depths, as a path. */
function top(halfWidth: number, nearZ: number, farZ: number): string {
  const y = TIE_DROP;
  return `M${point(-halfWidth, y, farZ)}L${point(halfWidth, y, farZ)}L${point(halfWidth, y, nearZ)}L${point(-halfWidth, y, nearZ)}Z`;
}

/** The face of a tie that looks back at the rider: a rectangle hanging `height` below the front edge of its top. */
function front(z: number, height: number): string {
  const x = TIE_HALF_WIDTH;
  const bottom = TIE_DROP + height;
  return `M${point(-x, TIE_DROP, z)}L${point(x, TIE_DROP, z)}L${point(x, bottom, z)}L${point(-x, bottom, z)}Z`;
}

/**
 * Every tie, `phase` (0 to 1) of the way to where the next one in front of it is now. A new one grows out of the crest
 * instead of popping in (its top is clipped there, and its front face rises), and phase 1 looks the same as phase 0.
 *
 * The two faces are separate paths so each has one fill. The fronts are painted first: the only overlap between ties is
 * a far front behind a nearer top.
 */
function ties(phase: number): { tops: string; fronts: string } {
  let tops = "";
  let fronts = "";
  for (let i = 0; i < TIE_COUNT; i++) {
    const z = FIRST_TIE_Z + (i + 1 - phase) * TIE_SPACING;
    const nearZ = Math.max(z, NEAR_Z);
    const farZ = Math.min(z + TIE_DEPTH, CREST_Z);
    if (farZ > nearZ) tops += top(TIE_HALF_WIDTH, nearZ, farZ);
    if (z > NEAR_Z && z < CREST_Z) fronts += front(z, TIE_HEIGHT * Math.min(1, (CREST_Z - z) / RISE_DEPTH));
  }
  return { tops, fronts };
}

/** The chain trough, from the bottom of the hero to the crest. Its sides curve with the bend, so it's sampled. */
function trough(): string {
  const along = depths(NEAR_Z, CREST_Z);
  const left = along.map((z) => point(-TROUGH_HALF_WIDTH, TIE_DROP, z));
  const right = along.map((z) => point(TROUGH_HALF_WIDTH, TIE_DROP, z)).reverse();
  return `M${[...left, ...right].join("L")}Z`;
}

/** A side rail: a band at eye level, from the edge of the view to the crest, curving down with the bend. */
function rail(side: number): string {
  const halfHeight = RAIL_X * RAIL_SLOPE;
  const along = depths(RAIL_X / RAIL_EDGE_X, CREST_Z);
  const upper = along.map((z) => point(side * RAIL_X, -halfHeight, z));
  const lower = along.map((z) => point(side * RAIL_X, halfHeight, z)).reverse();
  return `M${[...upper, ...lower].join("L")}Z`;
}

export function LiftHillBackground() {
  const svgRef = useRef<SVGSVGElement>(null);
  const topsRef = useRef<SVGPathElement>(null);
  const frontsRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const tops = topsRef.current;
    const fronts = frontsRef.current;
    if (!svg || !tops || !fronts) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const next = ties((time / 1000 / SECONDS_PER_TIE) % 1);
      tops.setAttribute("d", next.tops);
      fronts.setAttribute("d", next.fronts);
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(draw);
    };

    // Stop drawing while the hero is scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(svg);
    reducedMotion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  const still = ties(0);

  return (
    <div className="lift-hill" aria-hidden="true">
      <svg ref={svgRef} viewBox="-1163 -600 2326 1200">
        <path fill="url(#lift-hill-rail-color)" d={rail(-1) + rail(1)} />
        <path ref={frontsRef} className="lift-hill-front" d={still.fronts} />
        <path ref={topsRef} d={still.tops} />
        {/* Last, since the chain trough lies on top of the ties */}
        <path fill="url(#lift-hill-trough-color)" d={trough()} />
        <defs>
          {/* One gradient across the whole width serves both side rails */}
          <linearGradient id="lift-hill-rail-color" gradientUnits="userSpaceOnUse" x1={-RAIL_EDGE_X} x2={RAIL_EDGE_X}>
            <stop className="lift-hill-rail-stop" offset={0} />
            <stop className="lift-hill-far-stop" offset={0.5 - RAIL_END_X / (2 * RAIL_EDGE_X)} />
            <stop className="lift-hill-far-stop" offset={0.5 + RAIL_END_X / (2 * RAIL_EDGE_X)} />
            <stop className="lift-hill-rail-stop" offset={1} />
          </linearGradient>
          <linearGradient
            id="lift-hill-trough-color"
            gradientUnits="userSpaceOnUse"
            x1={0}
            x2={0}
            y1={TIE_DROP / CREST_Z + BEND * CREST_Z}
            y2={TROUGH_NEAR_Y}
          >
            <stop className="lift-hill-far-stop" offset={0} />
            <stop className="lift-hill-trough-stop" offset={1} />
          </linearGradient>
        </defs>
      </svg>
      {/* A blurred box of the background color over the distance, so the track fades into it. It has its own SVG so the
          blur isn't redrawn with every frame of the ties. */}
      <svg className="lift-hill-haze" viewBox="-1163 -600 2326 1200">
        <filter
          id="lift-hill-blur"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          // Keeps the box exactly the background's color
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={HAZE_BLUR} />
        </filter>
        <rect {...HAZE} filter="url(#lift-hill-blur)" />
      </svg>
    </div>
  );
}
