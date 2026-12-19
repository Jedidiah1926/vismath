import { useEffect, useState } from "react";
import { loadEngine } from "../engine";

type Food = "pizza" | "cake" | "apple";
const FOODS: { id: Food; label: string }[] = [
  { id: "pizza", label: "🍕 피자" },
  { id: "cake", label: "🎂 케이크" },
  { id: "apple", label: "🍎 사과" },
];

/** 중심 (cx,cy), 반지름 r인 원의 i번째 조각(총 n조각) 경로 */
function slicePath(cx: number, cy: number, r: number, i: number, n: number) {
  if (n === 1) return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
  const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
}

function Pie({ food, num, den }: { food: Food; num: number; den: number }) {
  const cx = 110, cy = 110, r = 90;
  const fill = food === "pizza" ? "#f6c453" : "#fbcfe8";
  const crust = food === "pizza" ? "#c2813a" : "#f9a8d4";
  return (
    <svg viewBox="0 0 220 220" className="pie">
      <circle cx={cx} cy={cy} r={r + 8} fill={crust} />
      <circle cx={cx} cy={cy} r={r + 8} fill="none" stroke="#0002" />
      {Array.from({ length: den }, (_, i) => {
        const eaten = i >= num;
        const mid = ((i + 0.5) / den) * 2 * Math.PI - Math.PI / 2;
        const tx = cx + r * 0.62 * Math.cos(mid), ty = cy + r * 0.62 * Math.sin(mid);
        return (
          <g key={i} opacity={eaten ? 0.18 : 1}>
            <path d={slicePath(cx, cy, r, i, den)} fill={eaten ? "#9ca3af" : fill} stroke="#fff" strokeWidth={3} />
            {!eaten && food === "pizza" && <circle cx={tx} cy={ty} r={den > 12 ? 5 : 9} fill="#dc2626" />}
            {!eaten && food === "cake" && (
              <text x={tx} y={ty} fontSize={den > 12 ? 14 : 22} textAnchor="middle" dominantBaseline="central">🍓</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Apples({ num, den }: { num: number; den: number }) {
  return (
    <div className="apples">
      {Array.from({ length: den }, (_, i) => (
        <span key={i} className={i < num ? "apple" : "apple gone"}>🍎</span>
      ))}
    </div>
  );
}

function Show({ food, num, den }: { food: Food; num: number; den: number }) {
  return food === "apple" ? <Apples num={num} den={den} /> : <Pie food={food} num={num} den={den} />;
}

export function Fractions() {
  const [food, setFood] = useState<Food>("pizza");
  const [num, setNum] = useState(6);
  const [den, setDen] = useState(8);
  const [simple, setSimple] = useState<[number, number]>([3, 4]);

  useEffect(() => {
    loadEngine().then((e) => {
      const [n, d] = e.simplify_fraction(num, den);
      setSimple([n, d]);
    });
  }, [num, den]);

  const noun = food === "pizza" ? "피자" : food === "cake" ? "케이크" : "사과";
  const unit = food === "apple" ? "개" : "조각";
  const reduced = simple[1] !== den;

  return (
    <div>
      <div className="tabs">
        {FOODS.map((f) => (
          <button key={f.id} className={f.id === food ? "tab on" : "tab"} onClick={() => setFood(f.id)}>{f.label}</button>
        ))}
      </div>

      <p className="story">
        {noun}를 똑같이 <b>{den}{unit}</b>으로 나눴어요. 그중 <b>{num}{unit}</b>이 남아 있어요.
        <br />→ <span className="frac"><b>{num}</b>/<b>{den}</b></span> ({noun}의 {den}분의 {num})
      </p>

      <div className="stage"><Show food={food} num={num} den={den} /></div>

      <label>남은 조각 (분자) <b>{num}</b>
        <input type="range" min={0} max={den} value={num} onChange={(e) => setNum(+e.target.value)} />
      </label>
      <label>똑같이 나눈 수 (분모) <b>{den}</b>
        <input type="range" min={1} max={food === "apple" ? 16 : 24} value={den}
          onChange={(e) => { const d = +e.target.value; setDen(d); setNum((n) => Math.min(n, d)); }} />
      </label>

      <div className="card">
        {reduced ? (
          <>
            <p>조각을 크게 다시 묶으면 <b>같은 양</b>인데 더 간단하게 말할 수 있어요!</p>
            <div className="stage small">
              <Show food={food} num={num} den={den} />
              <span className="eq">=</span>
              <Show food={food} num={simple[0]} den={simple[1]} />
            </div>
            <p className="frac big">{num}/{den} = {simple[0]}/{simple[1]} <small>(기약분수)</small></p>
          </>
        ) : (
          <p>{num}/{den}은 더 간단하게 줄일 수 없어요. (기약분수)</p>
        )}
      </div>
    </div>
  );
}
