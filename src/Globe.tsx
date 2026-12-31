import { useEffect, useRef } from "react";
import { geoOrthographic, geoPath, geoGraticule } from "d3-geo";
import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import type { Topology, GeometryCollection } from "topojson-specification";

export default function Globe({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    const topology = land as unknown as Topology<{ land: GeometryCollection }>;
    const globe = feature(topology, topology.objects.land);
    const x = 411,
      y = 199,
      r = 180;
    const proj = geoOrthographic()
      .rotate([-91, -26, -13])
      .scale(r)
      .translate([x, y]);
    const path = geoPath(proj, ctx);
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    ctx.clearRect(0, 0, 660, 270);
    const circle = (
      a: number,
      b: number,
      r: number,
      fill: string | CanvasGradient,
      stroke?: string,
      width = 1,
    ) => {
      ctx.beginPath();
      ctx.arc(a, b, r, 0, 2 * Math.PI);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    };
    const line = (d: string, c: string | CanvasGradient, w: number) => {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.stroke(new Path2D(d));
    };
    const white = dark ? "#90ede8" : "#ffffff";
    const ocean = ctx.createRadialGradient(342, 92, 6, x, y, r);
    (dark
      ? ["#1d5257", "#1c474e", "#195256", "#2f7d7f"]
      : ["#fbffff", "#d6f8f5", "#b4ece8", "#8ddfdacc"]
    ).forEach((c, i) => ocean.addColorStop([0, 0.54, 0.9, 1][i], c));
    ctx.shadowColor = "#119aab26";
    ctx.shadowBlur = 60;
    circle(x, y, r, ocean, white + "ee", 1.6);
    ctx.shadowBlur = 0;
    circle(x, y, r + 7, "transparent", white + "a0", 0.7);
    ctx.beginPath();
    path(geoGraticule().step([15, 15])());
    ctx.strokeStyle = white + "99";
    ctx.lineWidth = 0.6;
    ctx.stroke();
    const continents = new Path2D(geoPath(proj)(globe)!);
    ctx.fillStyle = dark ? "#23d6b72e" : "#0bbbad25";
    ctx.fill(continents);
    const color = ctx.createLinearGradient(310, 20, 490, 250);
    color.addColorStop(0, dark ? "#92f5d8" : "#5ad9c2");
    color.addColorStop(0.5, dark ? "#3be0c9" : "#06b29f");
    color.addColorStop(1, "#009baf");
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let lat = -80; lat < 90; lat += 1.04) {
      const n = Math.round(342 * Math.cos((lat * Math.PI) / 180));
      for (let i = 0; i < n; i++) {
        const [a, b] = proj([(360 * i) / n, lat])!;
        const inv = proj.invert!([a, b])!;
        if (
          Math.abs(inv[1] - lat) > 0.01 ||
          !ctx.isPointInPath(continents, 3 * a, 3 * b)
        )
          continue;
        const radius =
          0.65 +
          0.55 *
            Math.sqrt(Math.max(0, 1 - ((a - x) ** 2 + (b - y) ** 2) / r ** 2));
        ctx.moveTo(a + radius, b);
        ctx.arc(a, b, radius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    const fade = ctx.createLinearGradient(0, 0, 660, 0);
    fade.addColorStop(0, "#31c9ae00");
    fade.addColorStop(0.25, "#29bea880");
    fade.addColorStop(0.56, white + "fa");
    fade.addColorStop(1, "#2cbcc6a8");
    for (const d of [
      "M5 193 Q200 63 479 181 Q572 242 680 120",
      "M109 287 Q163 117 307 104 Q444 79 478 181 Q571 23 708 67",
      "M139 -24 Q200 106 307 104 Q348 131 390 218 Q452 98 563 114 Q611 115 686 175",
      "M221 266 Q295 169 390 218 Q502 269 638 180",
      "M370 -10 Q477 42 563 114 Q621 160 600 280",
      "M173 140 Q270 1 389 58 Q473 84 478 181",
    ]) {
      line(d, fade, 1.15);
    }
    ctx.setLineDash([2, 4]);
    line("M109 100 Q216 220 478 181 Q592 176 648 -8", fade, 1.1);
    ctx.setLineDash([]);
    for (const [a, b, s] of [
      [307, 104, 4],
      [390, 218, 4],
      [478, 181, 5],
      [563, 114, 3.8],
      [389, 58, 3],
      [173, 140, 3.4],
      [618, 71, 2.6],
      [210, 64, 2],
      [595, 212, 2.5],
      [110, 99, 1.8],
      [217, 197, 2],
      [341, 148, 2.4],
      [543, 239, 2],
    ]) {
      circle(a, b, s * 3, "#00baa22d");
      circle(a, b, s + 1, "#059f99", "#ffffff", s * 0.55);
    }
  }, [dark]);
  return <canvas aria-hidden ref={ref} width="1980" height="810" />;
}
