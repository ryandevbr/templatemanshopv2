import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { storeConfig, storeLogo } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";
import { normalizeHex } from "@/lib/theme";

export default function SplashScreen() {
  const config = storeConfig as FlexibleStoreConfig;
  const { pathname } = useLocation();
  const [phase, setPhase] = useState(0); // 0 start, 1 crest, 2 text, 3 fade, 4 gone
  const skip = pathname.startsWith("/admin") || config.splashScreen?.enabled === false;

  useEffect(() => {
    if (skip) return;
    const t = [
      setTimeout(() => setPhase(1), 50),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1900),
      setTimeout(() => setPhase(4), 2550),
    ];
    return () => t.forEach(clearTimeout);
  }, [skip]);

  if (skip || phase === 4) return null;
  const bronze = normalizeHex(config.theme?.primaryColor || config.theme?.primary, "#B08D57");
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed", inset: 0, zIndex: 100, background: "#0B0B0D",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        opacity: phase === 3 ? 0 : 1, transition: "opacity 650ms ease",
        pointerEvents: phase === 3 ? "none" : "auto",
      }}
    >
      <img
        src={storeLogo}
        alt=""
        style={{
          width: 150, height: 150, objectFit: "contain",
          opacity: phase >= 1 ? 1 : 0,
          transform: phase >= 1 ? "scale(1)" : "scale(0.85)",
          filter: `drop-shadow(0 0 ${phase >= 2 ? 28 : 6}px ${bronze}66)`,
          transition: "opacity 800ms ease, transform 1000ms cubic-bezier(.2,.8,.2,1), filter 1200ms ease",
        }}
      />
      <div style={{ marginTop: 28, textAlign: "center", opacity: phase >= 2 ? 1 : 0, transform: phase >= 2 ? "translateY(0)" : "translateY(10px)", transition: "all 700ms ease" }}>
        <div style={{ fontFamily: "Cinzel, serif", color: "#F9FAFB", fontSize: 28, letterSpacing: "0.35em" }}>{config.name || "Loja"}</div>
        <div style={{ fontFamily: "Montserrat, sans-serif", color: bronze, fontSize: 11, letterSpacing: "0.5em", marginTop: 8 }}>{config.tagline || config.shortDescription || config.splashScreen?.subtitle || ""}</div>
      </div>
    </div>
  );
}
