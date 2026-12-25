import { useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/utils/siteConfig";

export default function Navbar({
  colorMode = "dark",
  onToggleColorMode,
  isRevealed = true,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isLight = colorMode === "light";

  return (
    <header className={`site-header intro-nav ${isRevealed ? "is-settled" : ""}`}>
      <nav className="container site-nav">
        <Link href="/" className="brand-link">
          <span className="brand-cube" aria-hidden="true" />
          <span>{SITE_CONFIG.clubName}</span>
        </Link>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-mode-btn"
            onClick={onToggleColorMode}
            aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
            title={`Switch to ${isLight ? "dark" : "light"} mode`}
          >
            <span aria-hidden="true">{isLight ? "🌙" : "☀️"}</span>
            <span>{isLight ? "Dark" : "Light"}</span>
          </button>

          <button
            type="button"
            className="nav-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        <ul className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          {SITE_CONFIG.navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
