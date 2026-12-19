import { useEffect, useMemo, useState } from "react";
import { loadEngine } from "../engine";

const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#dc2626"];
const CS = 22; // 블록 한 칸 크기(px)
const gapOf = (t: number) => 2 + 3 * t; // t단계 묶음 안쪽 간격

/** s단계까지 묶은 상태에서 블록 c의 위치와 묶음 번호를 계산한다. */
function layout(n: number, f: number[], s: number) {
  const wp = [CS], hp = [CS];
  for (let t = 1; t <= s; t++) {
    const g = gapOf(t), ft = f[t - 1];
    if (t % 2 === 1) { wp[t] = ft * wp[t - 1] + (ft - 1) * g; hp[t] = hp[t - 1]; }
    else { hp[t] = ft * hp[t - 1] + (ft - 1) * g; wp[t] = wp[t - 1]; }
  }
  const P = f.slice(0, s).reduce((a, b) => a * b, 1);
  const count = n / P;
  const G = s === 0 ? 4 : 3 * (s + 1) + 2;
  const cols = Math.max(1, Math.min(count, Math.round(Math.sqrt((count * hp[s]) / wp[s]))));
  const rows = Math.ceil(count / cols);
  const totalW = cols * wp[s] + (cols - 1) * G;
  const totalH = rows * hp[s] + (rows - 1) * G;
  const unitOrigin = (u: number) => ({ x: (u % cols) * (wp[s] + G), y: Math.floor(u / cols) * (hp[s] + G) });

  const cubes = Array.from({ length: n }, (_, c) => {
    let r = c % P, x = 0, y = 0;
    for (let t = 1; t <= s; t++) {
      const d = r % f[t - 1]; r = Math.floor(r / f[t - 1]);
      if (t % 2 === 1) x += d * (wp[t - 1] + gapOf(t)); else y += d * (hp[t - 1] + gapOf(t));
    }
    const u = Math.floor(c / P), o = unitOrigin(u);
    return { x: o.x + x, y: o.y + y, u };
  });
  // 틀은 항상 n개를 두고, 안 쓰는 것은 투명하게 → 나타나고 사라질 때도 부드럽다
  const frames = Array.from({ length: n }, (_, u) => {
    const show = s > 0 && u < count;
    return { ...(show ? unitOrigin(u) : { x: 0, y: 0 }), w: wp[s], h: hp[s], show };
  });
  return { cubes, frames, totalW, totalH, P, count, unitW: dimOf(f, s, 0), unitH: dimOf(f, s, 1) };
}

/** 묶음의 가로(0)/세로(1) 블록 수 */
function dimOf(f: number[], s: number, axis: 0 | 1) {
  let v = 1;
  for (let t = 1; t <= s; t++) if ((t % 2 === 1 ? 0 : 1) === axis) v *= f[t - 1];
  return v;
}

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
    const id = setTimeout(() => setStep((s) => s + 1), 1500);
    return () => clearTimeout(id);
  }, [playing, step, k]);

  const L = useMemo(() => (k ? layout(n, flat, step) : null), [n, flat, step, k]);
  if (!L) return null;
  const VW = 640, VH = 380;
  const scale = Math.min(1.8, (VW - 20) / L.totalW, (VH - 20) / L.totalH);
  const tx = (VW - L.totalW * scale) / 2, ty = (VH - L.totalH * scale) / 2;
  const isPrime = k === 1;

  let msg: string;
  if (step === 0) msg = `블록 ${n}개가 낱개로 흩어져 있어요. 같은 개수씩 묶어 볼까요?`;
  else if (step === 1) msg = `${flat[0]}개씩 묶었더니 ${L.count}묶음이 됐어요.`;
  else msg = `그 묶음을 다시 ${flat[step - 1]}개씩 묶었더니 ${L.count}묶음이 됐어요.`;

  return (
    <div>
      <p className="story">
        낱개 블록 <b>{n}개</b>를 같은 수씩 묶고, 또 묶고… 더 이상 못 묶을 때까지 해 봐요.
        그때 쓴 숫자들이 <b>소인수</b>예요.
      </p>

      <div className="stage tall">
        <div className="viewport">
          <div className="board" style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
            {L.frames.map((f, u) => (
              <div key={`f${u}`} className="frame"
                style={{ transform: `translate(${f.x - 4}px, ${f.y - 4}px)`, width: f.w + 8, height: f.h + 8, opacity: f.show ? 1 : 0 }} />
            ))}
            {L.cubes.map((c, i) => (
              <div key={i} className="cube"
                style={{ transform: `translate(${c.x}px, ${c.y}px)`, background: step === 0 ? COLORS[0] : COLORS[c.u % COLORS.length] }} />
            ))}
          </div>
        </div>
      </div>

      <p className="story">{msg}</p>
      {step > 0 && (
        <p className="story">
          한 묶음 = <b>{L.unitW}×{L.unitH}</b> 모양, 블록 <b>{L.P}개</b>.
          그런 묶음이 <b>{L.count}개</b> → {L.P} × {L.count} = {n}
        </p>
      )}

      <div className="tabs">
        <button className="tab" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>◀ 이전</button>
        <button className="tab on" disabled={step >= k} onClick={() => { setPlaying(false); setStep(step + 1); }}>
          {step === 0 ? `▶ ${flat[0]}개씩 묶기` : step < k ? `▶ ${flat[step]}개씩 또 묶기` : "끝!"}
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
              ? `${n}은 소수예요! ${n}개씩 한 묶음밖에 안 돼서 더 쪼갤 수 없어요.`
              : `더 묶을 수 없어요. ${flat.join(", ")}이(가) ${n}의 소인수예요.`}
        </p>
      </div>
    </div>
  );
}
