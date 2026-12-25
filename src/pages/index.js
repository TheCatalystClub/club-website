import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import IntroSequence from "@/animations/IntroSequence";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/sections/HeroSection";
import AboutSection from "@/sections/AboutSection";
import DepartmentsSection from "@/sections/DepartmentsSection";
import ProjectsSection from "@/sections/ProjectsSection";
import TeamSection from "@/sections/TeamSection";
import { CATALYST_PALETTE } from "@/animations/threeSceneConfig";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SITE_CONFIG } from "@/utils/siteConfig";
import departments from "@/data/departments.json";
import projects from "@/data/projects.json";
import team from "@/data/team.json";

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const [colorMode, setColorMode] = useState("dark");
  const [introPhase, setIntroPhase] = useState("title");
  const [introSkipped, setIntroSkipped] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [titleDone, setTitleDone] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState("learn");
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  useEffect(() => {
    if (reducedMotion || introSkipped) {
      setIntroPhase("settled");
      return;
    }

    const t1 = window.setTimeout(() => setIntroPhase("title-exit"), 1150);
    const t2 = window.setTimeout(() => setTitleDone(true), 1800);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion, introSkipped]);

  // Wait until BOTH the title has exited AND the 3D WebGL scene is mounted/ready.
  useEffect(() => {
    if (reducedMotion || introSkipped || !titleDone || !sceneReady) return;

    setIntroPhase("forming");
    const tDock = window.setTimeout(() => setIntroPhase("docking"), 2450);
    const tSettle = window.setTimeout(() => setIntroPhase("settled"), 3400);

    return () => {
      window.clearTimeout(tDock);
      window.clearTimeout(tSettle);
    };
  }, [reducedMotion, introSkipped, titleDone, sceneReady]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = introPhase === "settled" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [introPhase]);

  useEffect(() => {
    const saved = window.localStorage.getItem("catalyst-color-mode");
    if (saved === "light" || saved === "dark") {
      setColorMode(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const handleToggleColorMode = useCallback(() => {
    setColorMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("catalyst-color-mode", next);
      return next;
    });
  }, []);

  const handleNodeSelect = useCallback((node) => {
    setActiveNodeId(node.id);
  }, []);

  const handleSelectDepartment = useCallback((deptName) => {
    setSelectedDepartment(deptName);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  return (
    <div
      className="app-shell"
      data-theme={colorMode}
      style={{
        "--accent": CATALYST_PALETTE.accent,
        "--accent-secondary": CATALYST_PALETTE.secondary,
      }}
    >
      <Head>
        <title>{SITE_CONFIG.clubName}</title>
        <meta name="description" content={SITE_CONFIG.tagline} />
      </Head>

      <div className="ambient-backdrop" aria-hidden="true" />
      <IntroSequence
        phase={introPhase}
        onSkip={() => {
          setIntroSkipped(true);
          setIntroPhase("settled");
        }}
      />
      <Navbar
        colorMode={colorMode}
        onToggleColorMode={handleToggleColorMode}
        isRevealed={introPhase === "settled"}
      />

      <main>
        <HeroSection
          departmentCount={departments.length}
          projectCount={projects.length}
          memberCount={team.length}
          colorMode={colorMode}
          introPhase={introPhase}
          activeNodeId={activeNodeId}
          onNodeSelect={handleNodeSelect}
          onSceneReady={handleSceneReady}
        />

        <div className={`intro-surround ${introPhase === "settled" ? "is-settled" : ""}`}>
          <AboutSection
            activeNodeId={activeNodeId}
            onNodeSelect={handleNodeSelect}
          />

          <DepartmentsSection
            departments={departments}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={handleSelectDepartment}
          />

          <ProjectsSection
            projects={projects}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={handleSelectDepartment}
          />

          <TeamSection team={team} />
        </div>
      </main>

      <div className={`intro-surround ${introPhase === "settled" ? "is-settled" : ""}`}>
        <Footer />
      </div>
    </div>
  );
}
