import React from "react";
import { Img, staticFile } from "remotion";
import { Theme } from "../lib/theme";
import { SvgIcon } from "./SvgIcon";

export type DeviceKind = "phone" | "tablet" | "laptop" | "desktop";

/**
 * Realistic Phone, Tablet, Laptop, and Desktop PC hardware mockups for authentic website/app demos.
 */
export const DeviceMockup: React.FC<{
  device?: DeviceKind;
  width: number;
  height: number;
  u: number;
  url?: string;
  favicon?: string;
  theme: Theme;
  children: React.ReactNode;
}> = ({ device = "phone", width, height, u, url, favicon, theme, children }) => {
  const addressBar = (barH: number, compact = false) => (
    <div
      style={{
        height: barH,
        background: "#161126",
        display: "flex",
        alignItems: "center",
        gap: 10 * u,
        padding: `0 ${16 * u}px`,
        borderBottom: `${1 * u}px solid rgba(255,255,255,0.08)`,
        flexShrink: 0,
      }}
    >
      {!compact && (
        <div style={{ display: "flex", gap: 6 * u }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 10 * u, height: 10 * u, borderRadius: "50%", background: c }} />
          ))}
        </div>
      )}
      <div
        style={{
          flex: 1,
          height: barH * 0.64,
          borderRadius: 999,
          background: "#261d40",
          display: "flex",
          alignItems: "center",
          gap: 8 * u,
          padding: `0 ${12 * u}px`,
          color: "#e6e0f8",
          fontFamily: theme.fontBody,
          fontWeight: 700,
          fontSize: 17 * u,
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        <SvgIcon name="lock" size={14 * u} color="#4ade80" />
        {favicon && <Img src={staticFile(favicon)} style={{ width: 18 * u, height: 18 * u, objectFit: "contain", borderRadius: 4 * u }} />}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{url ?? "rfdevv.com"}</span>
      </div>
    </div>
  );

  if (device === "phone") {
    const bezel = 13 * u;
    const islandW = width * 0.3;
    const islandH = 22 * u;
    return (
      <div style={{ position: "relative", width, height }}>
        {/* Side hardware buttons (volume left, power right) */}
        <div style={{ position: "absolute", left: -4 * u, top: height * 0.22, width: 4 * u, height: 42 * u, borderRadius: 4 * u, background: "#4b4266" }} />
        <div style={{ position: "absolute", left: -4 * u, top: height * 0.31, width: 4 * u, height: 42 * u, borderRadius: 4 * u, background: "#4b4266" }} />
        <div style={{ position: "absolute", right: -4 * u, top: height * 0.27, width: 4 * u, height: 64 * u, borderRadius: 4 * u, background: "#4b4266" }} />

        {/* Outer Titanium Frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 50 * u,
            padding: bezel,
            boxSizing: "border-box",
            background: "linear-gradient(145deg, #4b4266, #181129 45%, #2f254a)",
            border: `${2.5 * u}px solid rgba(255,255,255,0.28)`,
            boxShadow: `0 ${28 * u}px ${80 * u}px rgba(0,0,0,0.68), 0 0 ${44 * u}px ${theme.accent}33`,
          }}
        >
          {/* Inner Glass Screen */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 38 * u,
              overflow: "hidden",
              background: "#FBF8FF",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Status bar + Dynamic Island */}
            <div style={{ height: 34 * u, background: "#161126", display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${22 * u}px`, flexShrink: 0 }}>
              <span style={{ color: "#fff", fontFamily: theme.fontBody, fontWeight: 800, fontSize: 13 * u }}>09:41</span>
              <div style={{ width: islandW, height: islandH, borderRadius: 999, background: "#06040b", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10 * u }}>
                <div style={{ width: 9 * u, height: 9 * u, borderRadius: "50%", background: "#1d3557", border: `${1.5 * u}px solid #38bdf844` }} />
              </div>
              <span style={{ color: "#4ade80", fontFamily: theme.fontBody, fontWeight: 800, fontSize: 12 * u }}>5G</span>
            </div>

            {url !== undefined && addressBar(44 * u, true)}

            <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>

            {/* Bottom Home Indicator */}
            <div style={{ position: "absolute", bottom: 8 * u, left: "50%", transform: "translateX(-50%)", width: width * 0.34, height: 5 * u, borderRadius: 99, background: "rgba(20,11,41,0.38)", pointerEvents: "none" }} />
            {/* Subtle Diagonal Glass Reflection */}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.09) 0%, transparent 32%)", pointerEvents: "none" }} />
          </div>
        </div>
      </div>
    );
  }

  if (device === "tablet") {
    const bezel = 24 * u;
    return (
      <div style={{ position: "relative", width, height }}>
        {/* Side buttons */}
        <div style={{ position: "absolute", top: -4 * u, right: width * 0.16, width: 54 * u, height: 4 * u, borderRadius: 4 * u, background: "#4b4266" }} />
        <div style={{ position: "absolute", top: -4 * u, right: width * 0.28, width: 40 * u, height: 4 * u, borderRadius: 4 * u, background: "#4b4266" }} />
        {/* Aluminium body */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 38 * u,
            padding: bezel,
            boxSizing: "border-box",
            background: "linear-gradient(145deg, #5a5278, #1a1330 45%, #382e57)",
            border: `${2.5 * u}px solid rgba(255,255,255,0.3)`,
            boxShadow: `0 ${28 * u}px ${80 * u}px rgba(0,0,0,0.68), 0 0 ${44 * u}px ${theme.accent}33`,
          }}
        >
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 18 * u, overflow: "hidden", background: "#FBF8FF", display: "flex", flexDirection: "column" }}>
            {/* Front camera */}
            <div style={{ position: "absolute", top: 8 * u, left: "50%", width: 8 * u, height: 8 * u, borderRadius: "50%", background: "#0f172a", border: `${1 * u}px solid #334155`, zIndex: 3 }} />
            <div style={{ height: 26 * u, background: "#161126", display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${22 * u}px`, flexShrink: 0 }}>
              <span style={{ color: "#fff", fontFamily: theme.fontBody, fontWeight: 800, fontSize: 12 * u }}>09:41 &nbsp; Sab 12 Des</span>
              <span style={{ color: "#4ade80", fontFamily: theme.fontBody, fontWeight: 800, fontSize: 12 * u }}>Wi-Fi 100%</span>
            </div>
            {url !== undefined && addressBar(46 * u, true)}
            <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
            <div style={{ position: "absolute", bottom: 7 * u, left: "50%", transform: "translateX(-50%)", width: width * 0.2, height: 5 * u, borderRadius: 99, background: "rgba(20,11,41,0.38)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.09) 0%, transparent 30%)", pointerEvents: "none" }} />
          </div>
        </div>
      </div>
    );
  }

  if (device === "laptop") {
    const lidH = height * 0.84;
    const baseH = height * 0.16;
    const screenW = width * 0.88;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width, height }}>
        {/* Aluminum Lid */}
        <div
          style={{
            width: screenW,
            height: lidH,
            borderRadius: `${22 * u}px ${22 * u}px ${6 * u}px ${6 * u}px`,
            padding: 12 * u,
            boxSizing: "border-box",
            background: "linear-gradient(160deg, #3b3352, #120d21)",
            border: `${2.5 * u}px solid rgba(255,255,255,0.24)`,
            boxShadow: `0 ${20 * u}px ${65 * u}px rgba(0,0,0,0.65), 0 0 ${40 * u}px ${theme.accent}33`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Webcam dot */}
          <div style={{ height: 14 * u, display: "flex", justifyContent: "center", alignItems: "center", gap: 6 * u, flexShrink: 0 }}>
            <div style={{ width: 6 * u, height: 6 * u, borderRadius: "50%", background: "#0f172a", border: `${1 * u}px solid #334155` }} />
            <div style={{ width: 3 * u, height: 3 * u, borderRadius: "50%", background: "#22c55e" }} />
          </div>
          <div style={{ flex: 1, borderRadius: 10 * u, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column" }}>
            {addressBar(40 * u, false)}
            <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
          </div>
        </div>

        {/* Hinged Aluminum Keyboard Deck */}
        <div
          style={{
            width,
            height: baseH,
            background: "linear-gradient(180deg, #a6a3b8 0%, #68637c 40%, #3d3850 100%)",
            borderRadius: `${4 * u}px ${4 * u}px ${18 * u}px ${18 * u}px`,
            boxShadow: `0 ${18 * u}px ${42 * u}px rgba(0,0,0,0.75)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `${6 * u}px 0 ${10 * u}px`,
          }}
        >
          {/* Thumb notch */}
          <div style={{ width: width * 0.14, height: 6 * u, borderRadius: 99, background: "#2b2638" }} />
          {/* Keyboard + Trackpad */}
          <div style={{ width: width * 0.72, height: baseH * 0.36, borderRadius: 6 * u, background: "rgba(18,13,33,0.45)" }} />
          <div style={{ width: width * 0.24, height: baseH * 0.22, borderRadius: 5 * u, background: "rgba(255,255,255,0.18)" }} />
        </div>
      </div>
    );
  }

  // Desktop PC Monitor
  const panelH = height * 0.82;
  const standH = height * 0.18;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width, height }}>
      <div
        style={{
          width,
          height: panelH,
          borderRadius: 20 * u,
          padding: `${14 * u}px ${14 * u}px ${22 * u}px`,
          boxSizing: "border-box",
          background: "linear-gradient(165deg, #2d2542, #110c1f)",
          border: `${2.5 * u}px solid rgba(255,255,255,0.22)`,
          boxShadow: `0 ${26 * u}px ${75 * u}px rgba(0,0,0,0.7), 0 0 ${45 * u}px ${theme.accent}33`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ flex: 1, borderRadius: 10 * u, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column" }}>
          {addressBar(42 * u, false)}
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
        </div>
        <div style={{ height: 14 * u, marginTop: 8 * u, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ width: 32 * u, height: 4 * u, borderRadius: 99, background: "rgba(255,255,255,0.25)" }} />
        </div>
      </div>
      {/* Metallic Stand Neck + Base */}
      <div style={{ width: width * 0.12, height: standH * 0.68, background: "linear-gradient(90deg, #4b4463, #8f89a8, #4b4463)" }} />
      <div
        style={{
          width: width * 0.38,
          height: standH * 0.32,
          borderRadius: 8 * u,
          background: "linear-gradient(180deg, #9d97b8, #4a435e)",
          boxShadow: `0 ${10 * u}px ${24 * u}px rgba(0,0,0,0.65)`,
        }}
      />
    </div>
  );
};
