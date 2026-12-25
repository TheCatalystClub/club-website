import { useEffect, useRef, useState } from "react";
import RevealOnScroll from "@/animations/RevealOnScroll";
import CatalystScene3D from "@/components/CatalystScene3D";
import TiltCard3D from "@/components/TiltCard3D";
import { ORBIT_NODES } from "@/animations/threeSceneConfig";
import { SITE_CONFIG } from "@/utils/siteConfig";

export default function HeroSection({
  departmentCount,
  projectCount,
  memberCount,
  colorMode,
  introPhase = "settled",
  activeNodeId,
  onNodeSelect,
  onSceneReady,
}) {
  const activeNode = ORBIT_NODES.find((node) => node.id === activeNodeId);
  const slotRef = useRef(null);
  const prevPhaseRef = useRef(introPhase);
  const [dockStyle, setDockStyle] = useState(null);

  useEffect(() => {
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = introPhase;

    if (introPhase !== "docking" || prevPhase === "settled") {
      if (introPhase === "settled") {
        setDockStyle(null);
      }
      return;
    }

    const el = slotRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const isMobile = window.innerWidth <= 680;
    const startScale = isMobile ? 1 : 1.12;
    const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
    const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

    // First frame of docking: snap without transition to the centered viewport spot.
    setDockStyle({
      transform: `translate3d(${dx}px, ${dy}px, 0) scale(${startScale})`,
      transition: "none",
    });

    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setDockStyle({
          transform: "translate3d(0, 0, 0) scale(1)",
          transition:
            "transform 950ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease",
        });
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [introPhase]);

  const isSettled = introPhase === "settled";
  const isFixedCenter =
    introPhase === "title" ||
    introPhase === "title-exit" ||
    introPhase === "forming";

  const moverClass = [
    "hero-visual-mover",
    isFixedCenter ? "is-fixed-center" : "",
    introPhase === "forming" ? "is-forming-visible" : "",
    introPhase === "title" || introPhase === "title-exit" ? "is-hidden-stage" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className="container hero-section">
      <div className="hero-grid">
        <div className={`hero-copy intro-surround ${isSettled ? "is-settled" : ""}`}>
          <span className="hero-eyebrow">
            {SITE_CONFIG.clubName} • Student-Led AI Venture Studio
          </span>
          <h1
            className="hero-title hero-philosophy-title"
            aria-label="Core Philosophy: Learn, Build, Launch, Validate, Monetize"
          >
            {ORBIT_NODES.map((node, index) => {
              const isActive = activeNodeId === node.id;
              return (
                <span key={node.id} className="hero-philosophy-word-wrap">
                  <button
                    type="button"
                    onClick={() => onNodeSelect?.(node)}
                    className={`hero-philosophy-word ${
                      isActive ? "accent-gradient is-active" : ""
                    }`}
                  >
                    {node.label}
                  </button>
                  {index < ORBIT_NODES.length - 1 && (
                    <span className="hero-philosophy-arrow" aria-hidden="true">
                      →
                    </span>
                  )}
                </span>
              );
            })}
          </h1>
          <p className="hero-subtitle">{SITE_CONFIG.tagline}</p>

          <p className="hero-diff-heading">
            Not a traditional technical club — focused on:
          </p>

          <div className="diff-chips" aria-label="What makes us different">
            {SITE_CONFIG.differentiators.map((item) => (
              <span key={item} className="diff-chip">
                ✦ {item}
              </span>
            ))}
          </div>

          <div className="hero-actions">
            <a href="#projects" className="btn-primary">
              Explore Ventures
            </a>
            <a href="#about" className="btn-secondary">
              Club Vision &amp; Philosophy
            </a>
          </div>

          {activeNode && (
            <div className="hero-node-callout" role="status">
              <span className="callout-tag">Stage {activeNode.step}</span>
              <strong>{activeNode.label}:</strong> {activeNode.detail}
            </div>
          )}

          <div className="stats-grid">
            {[
              { label: "Departments", value: departmentCount, href: "#departments" },
              { label: "Active Projects", value: projectCount, href: "#projects" },
              { label: "Founding Team", value: memberCount, href: "#team" },
            ].map((stat, index) => (
              <RevealOnScroll key={stat.label} delay={index * 80} direction="up">
                <a href={stat.href} className="stat-link">
                  <TiltCard3D className="stat-card" maxTilt={12} scale={1.04}>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                  </TiltCard3D>
                </a>
              </RevealOnScroll>
            ))}
          </div>
        </div>

        <div
          ref={slotRef}
          className={`hero-visual-slot ${isSettled ? "" : "is-elevated"}`}
        >
          <div
            className={moverClass}
            style={isFixedCenter ? undefined : dockStyle || undefined}
          >
            <CatalystScene3D
              colorMode={colorMode}
              introPhase={introPhase}
              activeNodeId={activeNodeId}
              onNodeSelect={onNodeSelect}
              onReady={onSceneReady}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
