import React from "react";
import { C, F } from "../theme";

export const BAR = 46; // browser toolbar height at base width 1600

/** Minimal dark browser chrome: rounded 18px, soft long shadow. Base width 1600. */
export const BrowserFrame: React.FC<{
  url?: string;
  width?: number;
  shadow?: number;
  radius?: number;
  children: React.ReactNode;
}> = ({ url = "azizihome.ma", width = 1600, shadow = 1, radius = 18, children }) => {
  const h = (width * 9) / 16;
  return (
    <div
      style={{
        width,
        height: h + BAR,
        borderRadius: radius,
        overflow: "hidden",
        background: C.espresso2,
        boxShadow: `0 ${60 * shadow}px ${140 * shadow}px -30px rgba(0,0,0,${0.75 * shadow}), 0 ${18 * shadow}px ${40 * shadow}px -12px rgba(0,0,0,${0.45 * shadow}), 0 0 0 1px rgba(244,238,228,0.09)`,
        position: "relative",
      }}
    >
      <div style={{ height: BAR, display: "flex", alignItems: "center", padding: "0 18px", gap: 8, position: "relative" }}>
        {["#5a4a40", "#4d4038", "#43382f"].map((c, i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 9,
            transform: "translateX(-50%)",
            height: 28,
            minWidth: 360,
            padding: "0 18px",
            borderRadius: 14,
            background: "rgba(244,238,228,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontFamily: F.sans,
            fontSize: 13.5,
            fontWeight: 500,
            letterSpacing: "0.01em",
            color: "rgba(244,238,228,0.62)",
          }}
        >
          <svg width="11" height="13" viewBox="0 0 11 13" fill="none">
            <rect x="0.75" y="5.5" width="9.5" height="6.8" rx="1.6" stroke={C.gold} strokeWidth="1.3" />
            <path d="M2.8 5.5V3.9a2.7 2.7 0 0 1 5.4 0v1.6" stroke={C.gold} strokeWidth="1.3" />
          </svg>
          {url}
        </div>
      </div>
      <div style={{ width, height: h, overflow: "hidden", position: "relative", background: C.cream }}>{children}</div>
    </div>
  );
};

/** iPhone-style frame for 390x844 footage. `width` = outer width in px. */
export const PhoneFrame: React.FC<{ width: number; children: React.ReactNode; tint?: string }> = ({ width, children, tint = "#2b231e" }) => {
  const k = width / 430;
  const bezel = 13 * k;
  const screenW = width - bezel * 2;
  const u = screenW / 390; // one CSS px of the captured 390-wide viewport
  const statusH = 50 * u; // iOS status bar above the (captured) web viewport
  const screenH = statusH + 844 * u;
  const height = screenH + bezel * 2;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 66 * k,
        background: `linear-gradient(150deg, #4a3e36, ${tint} 40%, #120e0c)`,
        padding: bezel,
        position: "relative",
        boxShadow: `0 ${50 * k}px ${110 * k}px -${20 * k}px rgba(0,0,0,0.8), 0 0 0 ${1.2 * k}px rgba(255,255,255,0.08) inset, 0 0 0 ${2 * k}px #0d0a09`,
      }}
    >
      <div style={{ width: screenW, height: screenH, borderRadius: 54 * k, overflow: "hidden", position: "relative", background: "#F5F0E8" }}>
        <StatusBar u={u} h={statusH} />
        <div style={{ position: "absolute", left: 0, top: statusH, width: screenW, height: 844 * u, overflow: "hidden" }}>{children}</div>
        <div
          style={{
            position: "absolute",
            top: 11 * k,
            left: "50%",
            transform: "translateX(-50%)",
            width: 122 * k,
            height: 35 * k,
            borderRadius: 20 * k,
            background: "#050505",
          }}
        />
      </div>
      {/* side buttons */}
      <div style={{ position: "absolute", left: -3 * k, top: 190 * k, width: 3 * k, height: 62 * k, borderRadius: 2, background: "#3a302a" }} />
      <div style={{ position: "absolute", left: -3 * k, top: 268 * k, width: 3 * k, height: 62 * k, borderRadius: 2, background: "#3a302a" }} />
      <div style={{ position: "absolute", right: -3 * k, top: 230 * k, width: 3 * k, height: 96 * k, borderRadius: 2, background: "#3a302a" }} />
    </div>
  );
};

/** iOS-style status bar: 9:41, signal, wifi, battery */
const StatusBar: React.FC<{ u: number; h: number }> = ({ u, h }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      right: 0,
      height: h,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: `${4 * u}px ${34 * u}px 0 ${44 * u}px`,
      color: "#15110F",
      fontFamily: "Manrope, sans-serif",
      fontWeight: 700,
      fontSize: 16 * u,
      letterSpacing: 0.2 * u,
    }}
  >
    <span>9:41</span>
    <span style={{ display: "flex", alignItems: "center", gap: 6 * u }}>
      <svg width={18 * u} height={12 * u} viewBox="0 0 18 12">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 4.6} y={9 - i * 3} width={3.2} height={3 + i * 3} rx={0.8} fill="#15110F" />
        ))}
      </svg>
      <svg width={16 * u} height={12 * u} viewBox="0 0 16 12">
        <path d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0L8 11.2Z" fill="#15110F" />
        <path d="M3.4 6.4a6.5 6.5 0 0 1 9.2 0" stroke="#15110F" strokeWidth={1.7} fill="none" strokeLinecap="round" />
        <path d="M1 3.9a10 10 0 0 1 14 0" stroke="#15110F" strokeWidth={1.7} fill="none" strokeLinecap="round" />
      </svg>
      <svg width={27 * u} height={13 * u} viewBox="0 0 27 13">
        <rect x={0.6} y={0.6} width={22.8} height={11.8} rx={3.4} stroke="#15110F" strokeOpacity={0.4} strokeWidth={1.1} fill="none" />
        <rect x={2.4} y={2.4} width={19.2} height={8.2} rx={2} fill="#15110F" />
        <path d="M25 4.4v4.2c.9-.3 1.5-1.2 1.5-2.1s-.6-1.8-1.5-2.1Z" fill="#15110F" fillOpacity={0.45} />
      </svg>
    </span>
  </div>
);
