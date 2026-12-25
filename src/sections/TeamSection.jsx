import { useEffect, useMemo, useRef, useState } from "react";
import RevealOnScroll from "@/animations/RevealOnScroll";
import TiltCard3D from "@/components/TiltCard3D";

export default function TeamSection({ team }) {
  const [flippedIds, setFlippedIds] = useState({});
  const [selectedDept, setSelectedDept] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectedMember, setInspectedMember] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [columns, setColumns] = useState(4);
  const gridRef = useRef(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateColumns = () => {
      const style = window.getComputedStyle(el);
      const trackCount = style.gridTemplateColumns
        .split(" ")
        .filter((part) => part.trim().length > 0).length;
      if (trackCount > 0) {
        setColumns(trackCount);
      }
    };

    updateColumns();
    const observer = new ResizeObserver(updateColumns);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(team.map((m) => m.department)));
    return ["All", ...unique];
  }, [team]);

  const filteredTeam = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return team.filter((member) => {
      const matchesDept =
        selectedDept === "All" || member.department === selectedDept;
      const matchesQuery =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query) ||
        (member.focusAreas || []).some((area) =>
          area.toLowerCase().includes(query)
        );
      return matchesDept && matchesQuery;
    });
  }, [team, selectedDept, searchQuery]);

  const twoRowLimit = columns * 2;
  const hasMore = filteredTeam.length > twoRowLimit;
  const visibleTeam =
    showAll || !hasMore ? filteredTeam : filteredTeam.slice(0, twoRowLimit);

  const toggleFlip = (id) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="team" className="container page-section">
      <RevealOnScroll className="section-header" direction="up">
        <span className="section-tag">Founding Team Structure</span>
        <h2 className="section-title">Meet the Team</h2>
        <p className="section-subtitle">
          Filter by department or click any member card to flip in 3D and inspect their responsibilities.
        </p>
      </RevealOnScroll>

      <RevealOnScroll className="projects-toolbar" direction="up" delay={70}>
        <div className="filter-pills" role="group" aria-label="Filter team by department">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setSelectedDept(dept)}
              className={`hud-pill ${selectedDept === dept ? "is-active" : ""}`}
            >
              {dept}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, role, or focus..."
          aria-label="Search founding team members"
          className="search-input"
        />
      </RevealOnScroll>

      {filteredTeam.length === 0 ? (
        <div className="empty-state">
          <p>No team members match your filter.</p>
          <button
            type="button"
            className="hud-pill is-active"
            onClick={() => {
              setSelectedDept("All");
              setSearchQuery("");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div ref={gridRef} className="cards-grid">
            {visibleTeam.map((member, index) => {
              const isFlipped = Boolean(flippedIds[member.id]);
              const initials = member.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <RevealOnScroll
                  key={member.id}
                  delay={(index % columns) * 75}
                  direction="up"
                >
                  <div
                    className={`flip-card-scene ${isFlipped ? "is-flipped" : ""}`}
                    onClick={() => toggleFlip(member.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleFlip(member.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isFlipped}
                  >
                    <div className="flip-card-inner">
                      <div className="flip-card-face flip-card-front">
                        <div>
                          <div className="card-top-row">
                            <div className="member-avatar" style={{ marginBottom: 0 }}>
                              {initials}
                            </div>
                            <span className="card-badge">{member.department}</span>
                          </div>
                          <h3 className="card-title" style={{ marginTop: "0.85rem" }}>
                            {member.name}
                          </h3>
                          <p className="card-desc">{member.role}</p>
                          {member.focusAreas?.length > 0 && (
                            <div className="tag-list">
                              {member.focusAreas.slice(0, 3).map((area) => (
                                <span key={area} className="tag-chip">
                                  {area}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className="card-action-hint">Click to flip ↻</span>
                      </div>

                      <div className="flip-card-face flip-card-back">
                        <div className="flip-back-body">
                          <div className="card-top-row" style={{ marginBottom: "0.5rem" }}>
                            <span className="card-badge">{member.role}</span>
                            <button
                              type="button"
                              className="hud-pill"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInspectedMember(member);
                              }}
                            >
                              Full Role
                            </button>
                          </div>
                          <h3 className="card-title">{member.name}</h3>
                          {member.mainQuestion && (
                            <p className="member-question">“{member.mainQuestion}”</p>
                          )}
                          <ul className="member-resp-list">
                            {(member.responsibilities || []).slice(0, 3).map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <span className="card-action-hint">Click to flip back ↺</span>
                      </div>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}

            {(showAll || !hasMore) && (
              <RevealOnScroll delay={(visibleTeam.length % columns) * 75} direction="up" style={{ display: "flex" }}>
                <TiltCard3D className="interactive-card join-card" maxTilt={8} scale={1.02} style={{ width: "100%" }}>
                  <span className="card-badge">Open Collaboration</span>
                  <h3 className="card-title">Join The Catalyst Club</h3>
                  <p className="card-desc">
                    Pick a feature branch like <code>feat/team</code>, add your profile in{" "}
                    <code>src/data/team.json</code>, and open a Pull Request.
                  </p>
                </TiltCard3D>
              </RevealOnScroll>
            )}
          </div>

          {hasMore && (
            <div className="team-expand-row">
              <button
                type="button"
                className="btn-secondary team-expand-btn"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
              >
                {showAll
                  ? "Show Less"
                  : `See More (${filteredTeam.length - twoRowLimit} more)`}
              </button>
            </div>
          )}
        </>
      )}

      {inspectedMember && (
        <div
          className="modal-backdrop"
          onClick={() => setInspectedMember(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectedMember.name} role details`}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-top-row">
              <span className="card-badge">{inspectedMember.department}</span>
              <button
                type="button"
                className="hud-pill"
                onClick={() => setInspectedMember(null)}
              >
                Close
              </button>
            </div>
            <h3 className="modal-title">{inspectedMember.name}</h3>
            <p className="card-muted-label" style={{ marginBottom: "0.75rem" }}>
              {inspectedMember.role}
            </p>
            {inspectedMember.mainQuestion && (
              <div className="hero-node-callout" style={{ marginBottom: "1rem" }}>
                <span className="callout-tag">Main Question Owned</span>
                <span>“{inspectedMember.mainQuestion}”</span>
              </div>
            )}
            <ul className="modal-resp-list">
              {(inspectedMember.responsibilities || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
