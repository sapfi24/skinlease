
"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "skinlease-winter-snow";

export default function WinterSnowToggle() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      setEnabled(
        localStorage.getItem(STORAGE_KEY) !== "off"
      );
    } catch {
      setEnabled(true);
    }
  }, []);

  function toggleSnow() {
    setEnabled((previous) => {
      const next = !previous;

      try {
        localStorage.setItem(
          STORAGE_KEY,
          next ? "on" : "off"
        );
      } catch {
        // Переключатель продолжит работать до перезагрузки.
      }

      window.dispatchEvent(
        new CustomEvent("skinlease:snow-toggle", {
          detail: { enabled: next },
        })
      );

      return next;
    });
  }

  return (
    <button
      type="button"
      className="winter-snow-toggle"
      onClick={toggleSnow}
      aria-label={enabled ? "Выключить снег" : "Включить снег"}
      aria-pressed={enabled}
      title={enabled ? "Выключить снег" : "Включить снег"}
    >
      <span className="winter-snow-toggle-icon" aria-hidden="true">
        ❄
      </span>

      <span className="winter-snow-toggle-label">
        Снег
      </span>

      <span className="winter-snow-switch" aria-hidden="true" />
    </button>
  );
}
