
"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "skinlease-winter-snow";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);

  useEffect(() => {
    try {
      setSnowEnabled(
        localStorage.getItem(STORAGE_KEY) !== "off"
      );
    } catch {
      setSnowEnabled(true);
    }
  }, []);

  function toggleSnow() {
    const next = !snowEnabled;

    setSnowEnabled(next);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        next ? "on" : "off"
      );
    } catch {}

    window.dispatchEvent(
      new CustomEvent("skinlease:snow-toggle", {
        detail: { enabled: next },
      })
    );
  }

  return (
    <header className="header">

      {/* ОСНОВНАЯ ШАПКА */}
      <div className="header-inner">

        {/* ЛОГОТИП */}
        <a href="/" className="logo">
          <img src="/logo.png" alt="SkinLease" />
        </a>

        {/* НАВИГАЦИЯ ПК */}
        <nav className="nav desktop-nav">
          <a href="/sets" className="nav-link">
            Сеты
          </a>

          <a href="/giveaway" className="nav-link">
            Розыгрыш
          </a>

          <a href="/#advantages" className="nav-link">
            Почему мы
          </a>

          <a href="/reviews" className="nav-link">
            Отзывы
          </a>

          <a href="/#how" className="nav-link">
            Как это работает
          </a>

          <a href="/faq" className="nav-link">
            FAQ
          </a>
        </nav>

        {/* МОБИЛЬНАЯ КНОПКА */}
        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>

      </div>

      {/* ПЕРЕКЛЮЧАТЕЛЬ СНЕГА — СПРАВА ОТ ШАПКИ */}
      <button
        type="button"
        className="winter-snow-toggle winter-snow-toggle-outside"
        onClick={toggleSnow}
        aria-label={
          snowEnabled ? "Выключить снег" : "Включить снег"
        }
        aria-pressed={snowEnabled}
        title={
          snowEnabled ? "Выключить снег" : "Включить снег"
        }
      >
        <span
          className="winter-snow-toggle-icon"
          aria-hidden="true"
        >
          ❄
        </span>

        <span className="winter-snow-toggle-label">
          Снег
        </span>

        <span
          className="winter-snow-switch"
          aria-hidden="true"
        />
      </button>

      {/* МОБИЛЬНОЕ МЕНЮ */}
      {open && (
        <div className="mobile-menu">
          <a href="/sets" onClick={() => setOpen(false)}>
            Сеты
          </a>

          <a href="/giveaway" onClick={() => setOpen(false)}>
            Розыгрыш
          </a>

          <a
            href="/#advantages"
            onClick={() => setOpen(false)}
          >
            Почему мы
          </a>

          <a href="/reviews" onClick={() => setOpen(false)}>
            Отзывы
          </a>

          <a href="/#how" onClick={() => setOpen(false)}>
            Как это работает
          </a>

          <a href="/faq" onClick={() => setOpen(false)}>
            FAQ
          </a>
        </div>
      )}

    </header>
  );
}
