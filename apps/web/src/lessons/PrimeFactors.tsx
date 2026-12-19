import { useEffect, useState } from "react";
import { loadEngine } from "../engine";

const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed"];

export function PrimeFactors() {
  const [n, setN] = useState(60);
  const [factors, setFactors] = useState<number[]>([]);

  useEffect(() => {
    loadEngine().then((e) => setFactors(Array.from(e.prime_factors(n))));
  }, [n]);

  const pairs: [number, number][] = [];
  for (let i = 0; i < factors.length; i += 2) pairs.push([factors[i], factors[i + 1]]);

  return (
    <div>
      <p><b>{n}</b> = {pairs.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(" × ")}</p>
      <div className="blocks">
        {pairs.flatMap(([p, e], gi) =>
          Array.from({ length: e }, (_, k) => (
            <div key={`${p}-${k}`} className="block" style={{ background: COLORS[gi % COLORS.length], width: 24 + p * 6 }}>
              {p}
            </div>
          )))}
      </div>
      <label>수 {n}
        <input type="range" min={2} max={200} value={n} onChange={(e) => setN(+e.target.value)} />
      </label>
    </div>
  );
}
