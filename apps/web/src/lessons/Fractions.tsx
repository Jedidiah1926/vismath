import { useEffect, useState } from "react";
import { loadEngine } from "../engine";

export function Fractions() {
  const [num, setNum] = useState(6);
  const [den, setDen] = useState(8);
  const [simple, setSimple] = useState<[number, number]>([6, 8]);

  useEffect(() => {
    loadEngine().then((e) => {
      const [n, d] = e.simplify_fraction(num, den);
      setSimple([n, d]);
    });
  }, [num, den]);

  const cells = Array.from({ length: den }, (_, i) => i < num);
  return (
    <div>
      <p>
        <b>{num}/{den}</b> = <b>{simple[0]}/{simple[1]}</b> (기약분수)
      </p>
      <div className="bar">
        {cells.map((on, i) => <div key={i} className={on ? "cell on" : "cell"} />)}
      </div>
      <label>분자 {num}
        <input type="range" min={0} max={den} value={num} onChange={(e) => setNum(+e.target.value)} />
      </label>
      <label>분모 {den}
        <input type="range" min={1} max={24} value={den}
          onChange={(e) => { const d = +e.target.value; setDen(d); setNum((n) => Math.min(n, d)); }} />
      </label>
    </div>
  );
}
