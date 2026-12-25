/**
 * Full-screen intro backdrop that reveals "THE CATALYST CLUB",
 * phases out while the 3D orbital figure forms, and fades away as it docks.
 */
export default function IntroSequence({ phase, onSkip }) {
  if (phase === "settled") return null;

  const isTitleVisible = phase === "title";
  const isBackdropFading = phase === "docking";

  return (
    <div
      className={`intro-overlay ${isBackdropFading ? "is-fading" : ""}`}
      aria-hidden={!isTitleVisible}
    >
      <div className="intro-radial-glow" aria-hidden="true" />

      <div
        className={`intro-title-stage ${
          isTitleVisible ? "is-active" : "is-phasing-out"
        }`}
      >
        <span className="intro-kicker">Student-Led AI Venture Studio</span>
        <h2 className="intro-headline">
          THE <span className="accent-gradient">CATALYST</span> CLUB
        </h2>
      </div>

      <button
        type="button"
        className="intro-skip-btn"
        onClick={onSkip}
        aria-label="Skip intro animation"
      >
        Skip Intro →
      </button>
    </div>
  );
}
