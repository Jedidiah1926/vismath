import { useState } from "react";
import { lessons } from "./lessons";

export function App() {
  const [id, setId] = useState(lessons[0].id);
  const lesson = lessons.find((l) => l.id === id)!;
  return (
    <div className="layout">
      <nav>
        <h1>VisMath</h1>
        <h2>Prealgebra</h2>
        {lessons.map((l) => (
          <button key={l.id} className={l.id === id ? "active" : ""} onClick={() => setId(l.id)}>{l.title}</button>
        ))}
      </nav>
      <main>
        <h2>{lesson.title}</h2>
        <p className="summary">{lesson.summary}</p>
        <lesson.Component />
      </main>
    </div>
  );
}
