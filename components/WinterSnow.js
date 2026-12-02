
"use client";

import { useEffect, useRef, useState } from "react";

const CARD_SELECTOR = ".hud-set-card";
const STORAGE_KEY = "skinlease-winter-snow";

function createFlake(width, height, initial = false) {
  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : -10 - Math.random() * 100,

    radius: 0.8 + Math.random() * 1.8,

    vx: (Math.random() - 0.5) * 0.45,
    vy: 0.65 + Math.random() * 1.35,

    gravity: 0.012 + Math.random() * 0.012,

    baseOpacity: 0.35 + Math.random() * 0.55,
    fade: 1,

    phase: Math.random() * Math.PI * 2,

    state: "fall",
  };
}

export default function WinterSnow() {
  const canvasRef = useRef(null);

  const [enabled, setEnabled] = useState(true);

  // Синхронизация с переключателем в шапке.
  useEffect(() => {
    try {
      setEnabled(
        localStorage.getItem(STORAGE_KEY) !== "off"
      );
    } catch {
      setEnabled(true);
    }

    const handleToggle = (event) => {
      setEnabled(Boolean(event.detail?.enabled));
    };

    window.addEventListener(
      "skinlease:snow-toggle",
      handleToggle
    );

    return () => {
      window.removeEventListener(
        "skinlease:snow-toggle",
        handleToggle
      );
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    if (!enabled) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    let animationId = 0;
    let lastFrame = 0;
    let lastCardScan = 0;

    let cards = [];

    const flakeCount = Math.min(
      110,
      Math.max(42, Math.round(window.innerWidth / 12))
    );

    const flakes = Array.from(
      { length: flakeCount },
      () =>
        createFlake(
          window.innerWidth,
          window.innerHeight,
          true
        )
    );

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;

      dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      lastCardScan = 0;
    }

    function resetFlake(flake) {
      Object.assign(
        flake,
        createFlake(width, height)
      );
    }

    function scanCards(now) {
      cards = Array.from(
        document.querySelectorAll(CARD_SELECTOR)
      )
        .map((element) => element.getBoundingClientRect())
        .filter(
          (rect) =>
            rect.width > 0 &&
            rect.bottom >= 0 &&
            rect.top <= height
        );

      lastCardScan = now;
    }

    function collideWithCards(flake, previousY) {
      if (
        flake.state !== "fall" ||
        flake.vy <= 0
      ) {
        return false;
      }

      for (const rect of cards) {
        if (
          flake.x < rect.left ||
          flake.x > rect.right
        ) {
          continue;
        }

        const crossedTop =
          previousY + flake.radius <= rect.top &&
          flake.y + flake.radius >= rect.top;

        if (!crossedTop) continue;

        // Отскок от верхней грани карточки.
        flake.y = rect.top - flake.radius;

        flake.vy = -(1.15 + Math.random() * 0.9);

        flake.vx +=
          (Math.random() - 0.5) * 0.65;

        // После столкновения плавно растворяется.
        flake.state = "bounce";
        flake.fade = 1;

        return true;
      }

      return false;
    }

    function drawFlake(flake) {
      ctx.globalAlpha =
        flake.baseOpacity * flake.fade;

      ctx.fillStyle = "#edf7ff";

      ctx.beginPath();

      ctx.arc(
        flake.x,
        flake.y,
        flake.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    function animate(now) {
      const delta = lastFrame
        ? Math.min((now - lastFrame) / 16.67, 2)
        : 1;

      lastFrame = now;

      if (now - lastCardScan > 250) {
        scanCards(now);
      }

      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        const previousY = flake.y;

        flake.vy += flake.gravity * delta;

        flake.x += (
          flake.vx +
          Math.sin(now / 1100 + flake.phase) * 0.12
        ) * delta;

        flake.y += flake.vy * delta;

        collideWithCards(flake, previousY);

        if (flake.state === "bounce") {
          flake.fade -= 0.015 * delta;
        }

        if (
          flake.y > height + 10 ||
          flake.fade <= 0 ||
          flake.x < -15 ||
          flake.x > width + 15
        ) {
          resetFlake(flake);
          continue;
        }

        drawFlake(flake);
      }

      ctx.globalAlpha = 1;

      animationId = requestAnimationFrame(animate);
    }

    function handleScroll() {
      lastCardScan = 0;
    }

    resizeCanvas();
    scanCards(0);

    window.addEventListener("resize", resizeCanvas);

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resizeCanvas);

      window.removeEventListener(
        "scroll",
        handleScroll
      );

      // При выключении сразу очищаем Canvas.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="winter-snow-canvas"
      aria-hidden="true"
    />
  );
}
