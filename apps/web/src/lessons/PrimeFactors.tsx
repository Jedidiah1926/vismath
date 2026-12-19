import { useEffect, useMemo, useState } from "react";
import { loadEngine } from "../engine";

const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#dc2626"];
const CS = 22; // 블록 한 칸 크기(px)
const gapOf = (_t: number) => 0; // 묶인 블록끼리는 딱 붙인다

type Axis = "x" | "y" | "z"; // x=가로, y=세로(깊이), z=높이
// 배열 규칙: 가로 → 세로 → 높이 → 가로 → 세로 → 높이 …
const AXES: Axis[] = ["x", "y", "z", "x", "y", "z", "x", "y"];
const AXIS_NAME = { x: "가로", y: "세로", z: "높이" } as const;

interface Unit { x: number; y: number; z: number } // 가로, 깊이, 높이(위쪽이 +) 픽셀

function layout(n: number, f: number[], s: number) {
  const dim: Record<Axis, number>[] = [{ x: CS, y: CS, z: CS }];
  const cnt: Record<Axis, number> = { x: 1, y: 1, z: 1 };
  for (let t = 1; t <= s; t++) {
    const a = AXES[t - 1], d = { ...dim[t - 1] };
    d[a] = f[t - 1] * dim[t - 1][a] + (f[t - 1] - 1) * gapOf(t);
    dim.push(d);
    cnt[a] *= f[t - 1];
  }
  const u = dim[s];
  const P = f.slice(0, s).reduce((a, b) => a * b, 1);
  const count = n / P;
  const G = s === 0 ? 4 : 3 * (s + 1) + 2;
  const cols = Math.max(1, Math.min(count, Math.round(Math.sqrt((count * u.y) / u.x))));
  const rows = Math.ceil(count / cols);
  const W = cols * u.x + (cols - 1) * G;
  const D = rows * u.y + (rows - 1) * G;
  const H = u.z;

  const cubes = Array.from({ length: n }, (_, c) => {
    let r = c % P;
    const off: Unit = { x: 0, y: 0, z: 0 };
    for (let t = 1; t <= s; t++) {
      const a = AXES[t - 1], d = r % f[t - 1];
      r = Math.floor(r / f[t - 1]);
      off[a] += d * (dim[t - 1][a] + gapOf(t));
    }
    const k = Math.floor(c / P);
    return { x: (k % cols) * (u.x + G) + off.x, y: Math.floor(k / cols) * (u.y + G) + off.y, z: off.z, u: k };
  });
  return { cubes, W, D, H, P, count, cnt };
}

const FACES = ["back", "front", "left", "right", "top"] as const;

export function PrimeFactors() {
  const [n, setN] = useState(24);
  const [flat, setFlat] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    loadEngine().then((e) => {
      const raw = Array.from(e.prime_factors(n));
      const out: number[] = [];
      for (let i = 0; i < raw.length; i += 2) for (let k = 0; k < raw[i + 1]; k++) out.push(raw[i]);
      setFlat(out); setStep(0); setPlaying(true);
    });
  }, [n]);

  const k = flat.length;
  useEffect(() => {
    if (!playing) return;
    if (step >= k) { setPlaying(false); return; }
    const id = setTimeout(() => setStep((s) => s + 1), 1800);
    return () => clearTimeout(id);
  }, [playing, step, k]);

  const L = useMemo(() => (k ? layout(n, flat, step) : null), [n, flat, step, k]);
  if (!L) return null;

  const VW = 640, VH = 400;
  const projW = L.W * 0.79 + L.D * 0.62;
  const projH = 0.88 * L.H + (0.62 * L.W + 0.79 * L.D) * 0.47;
  const scale = Math.min(1.8, (VW - 40) / projW, (VH - 40) / projH);
  const isPrime = k === 1;

  const axisLabel = AXES.slice(0, k).length ? (t: number) => AXIS_NAME[AXES[t]] : () => "";
  let msg: string;
  if (step === 0) msg = `블록 ${n}개가 낱개로 놓여 있어요. 같은 개수씩 묶어 볼까요?`;
  else msg = `${flat[step - 1]}개씩 ${axisLabel(step - 1)} 방향으로 붙였더니 ${L.count}묶음이 됐어요.`;

  return (
    <div>
      <p className="story">
        낱개 블록 <b>{n}개</b>를 같은 수씩 묶고, 또 묶고… 더 이상 못 묶을 때까지 해 봐요.
        그때 쓴 숫자들이 <b>소인수</b>예요.
      </p>

      <div className="stage tall">
        <div className="viewport">
          <div className="scene" style={{
            transform: `scale(${scale}) rotateX(-28deg) rotateY(-38deg) translate3d(${-L.W / 2}px, ${-L.H / 2}px, ${-L.D / 2}px)`,
          }}>
            {L.cubes.map((c, i) => (
              <div key={i} className="c3"
                style={{ transform: `translate3d(${c.x}px, ${L.H - c.z - CS}px, ${c.y}px)`, background: step === 0 ? COLORS[0] : COLORS[c.u % COLORS.length] }}>
                {FACES.map((f) => <i key={f} className={`face ${f}`} />)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="story">{msg}</p>
      {step > 0 && (
        <p className="story">
          한 묶음 = 가로 <b>{L.cnt.x}</b> × 세로 <b>{L.cnt.y}</b> × 높이 <b>{L.cnt.z}</b> (블록 <b>{L.P}개</b>).
          그런 묶음이 <b>{L.count}개</b> → {L.P} × {L.count} = {n}
        </p>
      )}

      <div className="tabs">
        <button className="tab" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>◀ 이전</button>
        <button className="tab on" disabled={step >= k} onClick={() => { setPlaying(false); setStep(step + 1); }}>
          {step === 0 ? `▶ ${flat[0]}개씩 묶기` : step < k ? `▶ ${flat[step]}개씩 ${axisLabel(step)}로 붙이기` : "끝!"}
        </button>
        <button className="tab" onClick={() => { setStep(0); setPlaying(true); }}>⟲ 처음부터</button>
      </div>

      <label>블록 개수 <b>{n}</b>
        <input type="range" min={2} max={120} value={n} onChange={(e) => setN(+e.target.value)} />
      </label>

      <div className="card">
        <p className="frac big">
          {n} = {flat.map((p, i) => (
            <span key={i} style={{ opacity: i < step ? 1 : 0.3 }}>{i > 0 && " × "}{p}</span>
          ))}
        </p>
        <p>
          {step < k
            ? "묶은 숫자가 하나씩 식에 나타나요."
            : isPrime
              ? `${n}은 소수예요! ${n}개씩 한 줄로만 놓을 수 있어서 더 쪼갤 수 없어요.`
              : `더 묶을 수 없어요. ${flat.join(", ")}이(가) ${n}의 소인수예요.`}
        </p>
      </div>
    </div>
  );
}
