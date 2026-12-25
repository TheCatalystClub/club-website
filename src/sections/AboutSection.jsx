import RevealOnScroll from "@/animations/RevealOnScroll";
import TiltCard3D from "@/components/TiltCard3D";
import { ORBIT_NODES } from "@/animations/threeSceneConfig";
import { SITE_CONFIG } from "@/utils/siteConfig";

const STAGE_DETAILS = {
  learn: {
    focus: "AI Tools, Market Discovery & Execution",
    outcome: "Members learn through real execution instead of passive theory.",
  },
  build: {
    focus: "AI-Powered Products & Full-Stack MVPs",
    outcome: "Cross-functional teams turn identified problems into working software.",
  },
  launch: {
    focus: "Rapid Releases & Live Deployments",
    outcome: "Products ship quickly to real users rather than staying in private repos.",
  },
  validate: {
    focus: "User Interviews, Metrics & Iteration",
    outcome: "Every build is tested against real user demand before scaling.",
  },
  monetize: {
    focus: "Startup Formation, Clients & Revenue",
    outcome: "Winning ideas evolve into self-sustaining ventures and real businesses.",
  },
};

export default function AboutSection({ activeNodeId, onNodeSelect }) {
  const selectedId = activeNodeId || ORBIT_NODES[0].id;
  const selectedNode =
    ORBIT_NODES.find((n) => n.id === selectedId) || ORBIT_NODES[0];
  const stageInfo = STAGE_DETAILS[selectedNode.id] || STAGE_DETAILS.learn;

  return (
    <section id="about" className="container page-section">
      <RevealOnScroll className="section-header" direction="up">
        <span className="section-tag">Club Vision &amp; Philosophy</span>
        <h2 className="section-title">What Makes Us Different</h2>
        <p className="section-subtitle">
          Not a traditional technical club — we operate as a student-led AI venture studio
          built around four core commitments and our five-stage pipeline.
        </p>
      </RevealOnScroll>

      <div className="cards-grid" style={{ marginBottom: "2rem" }}>
        {SITE_CONFIG.differentiators.map((item, index) => (
          <RevealOnScroll key={item} delay={index * 70} direction="up" style={{ display: "flex" }}>
            <TiltCard3D className="interactive-card" maxTilt={8} scale={1.02} style={{ width: "100%", cursor: "default" }}>
              <span className="card-badge">0{index + 1}</span>
              <h3 className="card-title" style={{ marginTop: "0.75rem" }}>
                {item}
              </h3>
              <p className="card-desc">
                {index === 0 && "Shipping complete AI-powered products instead of throwaway demos."}
                {index === 1 && "Starting from real user pain points worth solving."}
                {index === 2 && "Transforming validated ideas into real startups and businesses."}
                {index === 3 && "Growing technical and product mastery by shipping in the real world."}
              </p>
            </TiltCard3D>
          </RevealOnScroll>
        ))}
      </div>

      <div className="about-interactive-grid">
        <div className="pillar-tabs" role="tablist" aria-label="Venture studio pipeline stages">
          {ORBIT_NODES.map((node, index) => {
            const isActive = selectedNode.id === node.id;
            return (
              <RevealOnScroll key={node.id} delay={index * 65} direction="left">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onNodeSelect(node)}
                  className={`pillar-tab ${isActive ? "is-active" : ""}`}
                  style={{ width: "100%" }}
                >
                  <span className="pillar-index">{node.step}</span>
                  <div>
                    <div className="pillar-name">{node.label}</div>
                    <div className="pillar-desc">{node.detail}</div>
                  </div>
                </button>
              </RevealOnScroll>
            );
          })}
        </div>

        <RevealOnScroll direction="right" delay={140} style={{ display: "flex" }}>
          <TiltCard3D className="pillar-detail-card" maxTilt={7} scale={1.01} style={{ width: "100%" }}>
            <span className="callout-tag">Stage {selectedNode.step} • Venture Pipeline</span>
            <h3 className="pillar-detail-title">{selectedNode.label}</h3>
            <p className="pillar-detail-lead">{selectedNode.detail}</p>
            <div className="pillar-meta-grid">
              <div className="pillar-meta-box">
                <span className="meta-label">Primary Focus</span>
                <span className="meta-value">{stageInfo.focus}</span>
              </div>
              <div className="pillar-meta-box">
                <span className="meta-label">Studio Outcome</span>
                <span className="meta-value">{stageInfo.outcome}</span>
              </div>
            </div>
          </TiltCard3D>
        </RevealOnScroll>
      </div>
    </section>
  );
}
