import { useEffect, useState } from "react";
import { loadEngine } from "../engine";

const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#dc2626"];
const W = 14, H = 8, C = 16; // 블록 한 칸의 등각 투영 크기

/** 소인수들을 곱이 고르게 되도록 3개 변(가로·세로·높이)으로 나눈다. */
function boxDims(factors: number[]): [number, number, number] {
  const dims: [number, number, number] = [1, 1, 1];
  [...factors].sort((a, b) => b - a).forEach((f) => {
    const k = dims.indexOf(Math.min(...dims));
    dims[k] *= f;
  });
  return dims.sort((a, b) => a - b) as [number, number, number];
}

function Blocks({ dims }: { dims: [number, number, number] }) {
  const [nx, ny, nz] = dims; // nz가 가장 큼 → 높이
  const cubes: { i: number; j: number; k: number }[] = [];
  for (let k = 0; k < nz; k++)
    for (let s = 0; s <= nx + ny - 2; s++)
      for (let i = 0; i < nx; i++) {
        const j = s - i;
        if (j >= 0 && j < ny) cubes.push({ i, j, k });
      }
  const minX = -(ny - 1) * W - W, maxX = (nx - 1) * W + W;
  const minY = -(nz - 1) * C - C - H, maxY = (nx + ny - 2) * H + H;
  return (
    <svg className="blocks3d" viewBox={`${minX - 4} ${minY - 4} ${maxX - minX + 8} ${maxY - minY + 8}`}>
      {cubes.map(({ i, j, k }) => {
        const X = (i - j) * W, Y = (i + j) * H - k * C;
        const col = COLORS[k % COLORS.length];
        return (
          <g key={`${i}-${j}-${k}`} stroke="#0003" strokeWidth={0.5}>
            <polygon points={`${X},${Y - C - H} ${X + W},${Y - C} ${X},${Y - C + H} ${X - W},${Y - C}`} fill={col} />
            <polygon points={`${X},${Y - C - H} ${X + W},${Y - C} ${X},${Y - C + H} ${X - W},${Y - C}`} fill="#fff" opacity={0.35} />
            <polygon points={`${X - W},${Y - C} ${X},${Y - C + H} ${X},${Y + H} ${X - W},${Y}`} fill={col} />
            <polygon points={`${X},${Y - C + H} ${X + W},${Y - C} ${X + W},${Y} ${X},${Y + H}`} fill={col} />
            <polygon points={`${X},${Y - C + H} ${X + W},${Y - C} ${X + W},${Y} ${X},${Y + H}`} fill="#000" opacity={0.25} />
          </g>
        );
      })}
    </svg>
  );
}

export function PrimeFactors() {
  const [n, setN] = useState(24);
  const [pairs, setPairs] = useState<[number, number][]>([]);

  useEffect(() => {
    loadEngine().then((e) => {
      const f = Array.from(e.prime_factors(n));
      const p: [number, number][] = [];
      for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]);
      setPairs(p);
    });
  }, [n]);

  const flat = pairs.flatMap(([p, e]) => Array(e).fill(p) as number[]);
  const dims = boxDims(flat.length ? flat : [n]);
  const isPrime = flat.length === 1;

  return (
    <div>
      <p className="story">
        블록 <b>{n}개</b>를 직육면체 모양으로 쌓아 봐요. 더 이상 쪼갤 수 없는 가장 작은 블록 묶음이 <b>소수</b>예요.
      </p>

      <div className="stage"><Blocks dims={dims} /></div>

      <p className="story">
        가로 <b>{dims[0]}</b> × 세로 <b>{dims[1]}</b> × 높이 <b>{dims[2]}</b> = <b>{n}개</b>
      </p>

      <label>블록 개수 <b>{n}</b>
        <input type="range" min={2} max={120} value={n} onChange={(e) => setN(+e.target.value)} />
      </label>

      <div className="card">
        <p className="frac big">{n} = {flat.join(" × ")}</p>
        <p>
          {isPrime
            ? `${n}은 소수예요! 1줄로 길게만 쌓을 수 있고, 다른 모양으로는 못 쌓아요.`
            : `${n}개는 ${flat.join(", ")}씩 묶어서 쌓을 수 있어요. 이 숫자들이 ${n}의 소인수예요.`}
        </p>
      </div>
    </div>
  );
}
