"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Extrayendo audio",
  "Transcribiendo con Whisper",
  "Guardando en outputs/",
] as const;

export function TranscribeProgress() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    const t1 = window.setTimeout(() => setStep(1), 1800);
    const t2 = window.setTimeout(() => setStep(2), 4200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="progress" aria-live="polite" aria-busy="true">
      <p className="progress-label">Procesando Reel…</p>
      <ol className="progress-steps">
        {STEPS.map((label, index) => {
          const state =
            index < step ? "done" : index === step ? "active" : "pending";
          return (
            <li key={label} className={`progress-step is-${state}`}>
              <span className="progress-dot" aria-hidden="true" />
              <span>{label}</span>
            </li>
          );
        })}
      </ol>
      <div className="skeleton-lines" aria-hidden="true">
        <span className="skeleton-line skeleton-line--long" />
        <span className="skeleton-line skeleton-line--medium" />
        <span className="skeleton-line skeleton-line--short" />
      </div>
    </div>
  );
}
