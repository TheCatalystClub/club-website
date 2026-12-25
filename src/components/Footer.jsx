import RevealOnScroll from "@/animations/RevealOnScroll";
import { SITE_CONFIG } from "@/utils/siteConfig";

export default function Footer() {
  return (
    <RevealOnScroll direction="up">
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "2rem 0",
          marginTop: "4rem",
          color: "var(--muted)",
          fontSize: "0.9rem",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <span>© {new Date().getFullYear()} {SITE_CONFIG.clubName}</span>
          <span>Built with Next.js</span>
        </div>
      </footer>
    </RevealOnScroll>
  );
}
