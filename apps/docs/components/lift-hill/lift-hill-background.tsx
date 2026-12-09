"use client";

import { useEffect, useRef } from "react";
import "./lift-hill-background.css";

/*
 * Docs-only, not a LiftKit component: the home hero's backdrop, the view from the front seat going up a chain lift, in
 * one-point perspective. The vanishing point is the SVG's origin; lift-hill-background.css places it in the hero.
 *
 * A point at depth z lands at (x / z, y / z), so every number below is a size in viewBox units at depth 1. The side
 * rails and the chain trough run straight at the vanishing point, so riding past them doesn't change their shape.
 * Only the cross ties move.
 */
const TIE_HALF_WIDTH = 650;
const TIE_DROP = 203; // how far the track sits below eye level
const TIE_DEPTH = 0.5;
const TIE_SPACING = 1.2;
const TROUGH_HALF_WIDTH = 160;
const CREST_Z = 4.3; // the track disappears over the top of the hill here
const NEAR_Z = 0.1; // anything closer is below the bottom of the hero
const SECONDS_PER_TIE = 2.4;

const RAIL_END_X = 220;
const RAIL_EDGE_X = 1163; // the edge of the viewBox
const RAIL_SLOPE = 120 / RAIL_EDGE_X; // half the rail's height, per unit away from the vanishing point

const FIRST_TIE_Z = NEAR_Z - TIE_DEPTH;
const TIE_COUNT = Math.ceil((CREST_Z - FIRST_TIE_Z) / TIE_SPACING) + 1;

/** A flat strip of track between two depths, as a path. */
function strip(halfWidth: number, nearZ: number, farZ: number): string {
  const point = (side: number, z: number) =>
    `${((side * halfWidth) / z).toFixed(2)} ${(TIE_DROP / z).toFixed(2)}`;
  return `M${point(-1, farZ)}L${point(1, farZ)}L${point(1, nearZ)}L${point(-1, nearZ)}Z`;
}

/**
 * Every tie, `phase` (0 to 1) of the way to where the next one in front of it is now. Ties are clipped at the crest, so
 * a new one grows out of it instead of popping in, and phase 1 looks the same as phase 0.
 */
function ties(phase: number): string {
  let path = "";
  for (let i = 0; i < TIE_COUNT; i++) {
    const z = FIRST_TIE_Z + (i + 1 - phase) * TIE_SPACING;
    const nearZ = Math.max(z, NEAR_Z);
    const farZ = Math.min(z + TIE_DEPTH, CREST_Z);
    if (farZ > nearZ) path += strip(TIE_HALF_WIDTH, nearZ, farZ);
  }
  return path;
}

function rail(side: number): string {
  const end = RAIL_END_X * RAIL_SLOPE;
  const edge = RAIL_EDGE_X * RAIL_SLOPE;
  return `M${side * RAIL_END_X} ${-end}L${side * RAIL_EDGE_X} ${-edge}V${edge}L${side * RAIL_END_X} ${end}Z`;
}

export function LiftHillBackground() {
  const svgRef = useRef<SVGSVGElement>(null);
  const tiesRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const path = tiesRef.current;
    if (!svg || !path) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      path.setAttribute("d", ties((time / 1000 / SECONDS_PER_TIE) % 1));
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

  return (
    <div className="lift-hill" aria-hidden="true">
      <svg ref={svgRef} viewBox="-1163 -600 2326 1200">
        <path d={rail(-1) + rail(1)} />
        <path d={strip(TROUGH_HALF_WIDTH, NEAR_Z, CREST_Z)} />
        <path ref={tiesRef} d={ties(0)} />
      </svg>
    </div>
  );
}
