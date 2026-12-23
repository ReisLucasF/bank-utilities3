import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "../styles/IPhone13Frame.module.css";

// Medidas reais do iPhone 13 em pontos (CSS px = pt no navegador)
const SCREEN_W = 390;
const SCREEN_H = 844;
const BEZEL = 12; // borda preta da tela
const FRAME = 4; // aro de alumínio
const BUTTON_OUT = 3; // quanto os botões laterais saltam para fora
const DEVICE_W = SCREEN_W + 2 * (BEZEL + FRAME);
const DEVICE_H = SCREEN_H + 2 * (BEZEL + FRAME);
const LAYOUT_W = DEVICE_W + 2 * BUTTON_OUT;
const MARGEM = 16; // folga acima e abaixo do aparelho
const MIN_H = 420; // nunca reduz abaixo disso (janelas muito baixas)

// Altura de um cabeçalho fixo no topo da página (topbar do Layout), se houver
function alturaCabecalhoFixo() {
  const header = document.querySelector("header");
  if (!header || getComputedStyle(header).position !== "fixed") return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function formatTime() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Moldura fiel de um iPhone 13 (Meia-noite).
 * A tela interna sempre tem 390x844 — o aparelho inteiro é reduzido via
 * transform quando não cabe na largura disponível, preservando a quebra de
 * linha real do conteúdo.
 *
 * Props:
 * - statusBarTheme: "dark" (ícones pretos) | "light" (ícones brancos)
 * - statusBarBg: cor de fundo da barra de status (padrão transparente)
 * - fixarAPartirDe: largura mínima da janela (px) em que o aparelho fica fixo
 *   na tela (position: fixed), sem acompanhar a rolagem do formulário.
 *   Abaixo disso (preview empilhado abaixo do formulário) segue o fluxo normal.
 */
export default function IPhone13Frame({
  children,
  statusBarTheme = "dark",
  statusBarBg = "transparent",
  fixarAPartirDe = 1024,
}) {
  const outerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [fixo, setFixo] = useState(null); // { top, left } quando fixo na tela
  const [time, setTime] = useState("");

  useIsoLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      const available = el.clientWidth;
      if (available <= 0) return;
      const fixar = window.innerWidth >= fixarAPartirDe;
      // Fixo: fica logo abaixo do cabeçalho e cabe na altura restante da janela
      // (notebooks com escala 125%/150%). Só muda ao redimensionar, nunca ao rolar.
      const top = fixar ? alturaCabecalhoFixo() + MARGEM : 0;
      const availableH = window.innerHeight - top - MARGEM * (fixar ? 1 : 2);
      setScale(
        Math.min(1, available / LAYOUT_W, Math.max(availableH, MIN_H) / DEVICE_H),
      );
      if (fixar) {
        const r = el.getBoundingClientRect();
        setFixo({ top, left: r.left + r.width / 2 });
      } else {
        setFixo(null);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [fixarAPartirDe]);

  useEffect(() => {
    setTime(formatTime());
    const id = setInterval(() => setTime(formatTime()), 15000);
    return () => clearInterval(id);
  }, []);

  const fg = statusBarTheme === "light" ? "#fff" : "#000";

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      style={{ height: DEVICE_H * scale }}
    >
      <div
        className={styles.device}
        style={{
          width: DEVICE_W,
          height: DEVICE_H,
          transform: `translateX(-50%) scale(${scale})`,
          ...(fixo && {
            position: "fixed",
            top: fixo.top,
            left: fixo.left,
            zIndex: 30, // abaixo do cabeçalho (40) e dos modais
          }),
        }}
      >
        {/* Botões laterais */}
        <span className={`${styles.btn} ${styles.btnSilent}`} />
        <span className={`${styles.btn} ${styles.btnVolUp}`} />
        <span className={`${styles.btn} ${styles.btnVolDown}`} />
        <span className={`${styles.btn} ${styles.btnPower}`} />

        <div className={styles.bezel}>
          <div
            className={styles.screen}
            style={{ width: SCREEN_W, height: SCREEN_H }}
          >
            {children}

            {/* Barra de status iOS */}
            <div
              className={styles.statusBar}
              style={{ color: fg, background: statusBarBg }}
            >
              <div className={styles.statusLeft}>{time}</div>
              <div className={styles.statusRight}>
                <SignalIcon color={fg} />
                <WifiIcon color={fg} />
                <BatteryIcon color={fg} />
              </div>
            </div>

            {/* Notch */}
            <svg
              className={styles.notch}
              width="174"
              height="32"
              viewBox="0 0 174 32"
              aria-hidden="true"
            >
              <path
                d="M0 0H174Q168 0 168 6V12Q168 32 148 32H26Q6 32 6 12V6Q6 0 0 0Z"
                fill="#000"
              />
              <rect x="66" y="7" width="42" height="5" rx="2.5" fill="#1c1c1e" />
              <circle cx="120" cy="9.5" r="4.5" fill="#0d0d12" />
              <circle cx="120" cy="9.5" r="2" fill="#1a2440" />
            </svg>

            {/* Home indicator */}
            <div
              className={styles.homeIndicator}
              style={{ background: fg }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SignalIcon({ color }) {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
      <rect x="0" y="8" width="3" height="4" rx="1" fill={color} />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill={color} />
      <rect x="10" y="3" width="3" height="9" rx="1" fill={color} />
      <rect x="15" y="0" width="3" height="12" rx="1" fill={color} />
    </svg>
  );
}

function WifiIcon({ color }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
      <path
        d="M8 2.3c2.2 0 4.2.85 5.7 2.25l1.1-1.15A9.6 9.6 0 0 0 8 .7 9.6 9.6 0 0 0 1.2 3.4l1.1 1.15A8 8 0 0 1 8 2.3Z"
        fill={color}
      />
      <path
        d="M8 5.6c1.3 0 2.5.5 3.4 1.3l1.1-1.15A6.4 6.4 0 0 0 8 4c-1.75 0-3.35.7-4.5 1.75L4.6 6.9A4.8 4.8 0 0 1 8 5.6Z"
        fill={color}
      />
      <path
        d="M8 8.9c.45 0 .85.15 1.15.45L8 11.6 6.85 9.35c.3-.3.7-.45 1.15-.45Z"
        fill={color}
      />
      <path
        d="M8 7.25c.9 0 1.7.35 2.3.9l-1.15 1.2A1.6 1.6 0 0 0 8 8.9c-.45 0-.85.15-1.15.45L5.7 8.15c.6-.55 1.4-.9 2.3-.9Z"
        fill={color}
      />
    </svg>
  );
}

function BatteryIcon({ color }) {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true">
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="12"
        rx="3.8"
        fill="none"
        stroke={color}
        strokeOpacity="0.4"
      />
      <rect x="2" y="2" width="20" height="9" rx="2.5" fill={color} />
      <path
        d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z"
        fill={color}
        fillOpacity="0.45"
      />
    </svg>
  );
}
