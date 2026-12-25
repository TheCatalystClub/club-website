import { useMemo, useState } from "react";
import RevealOnScroll from "@/animations/RevealOnScroll";
import TiltCard3D from "@/components/TiltCard3D";

export default function ProjectsSection({
  projects,
  selectedDepartment,
  onSelectDepartment,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProject, setActiveProject] = useState(null);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.department)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesDept =
        selectedDepartment === "All" ||
        project.department === selectedDepartment;
      const matchesQuery =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.tags.some((t) => t.toLowerCase().includes(query));
      return matchesDept && matchesQuery;
    });
  }, [projects, selectedDepartment, searchQuery]);

  return (
    <section id="projects" className="container page-section">
      <RevealOnScroll className="section-header" direction="up">
        <span className="section-tag">Club Showcase</span>
        <h2 className="section-title">Interactive Projects</h2>
        <p className="section-subtitle">
          Filter by department, search by tech stack, and click a card to inspect details.
        </p>
      </RevealOnScroll>

      <RevealOnScroll className="projects-toolbar" direction="up" delay={70}>
        <div className="filter-pills" role="group" aria-label="Filter projects by department">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => onSelectDepartment(dept)}
              className={`hud-pill ${selectedDepartment === dept ? "is-active" : ""}`}
            >
              {dept}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects or tags..."
          aria-label="Search projects or tags"
          className="search-input"
        />
      </RevealOnScroll>

      {filteredProjects.length === 0 ? (
        <div className="empty-state">
          <p>No projects match your current filter.</p>
          <button
            type="button"
            className="hud-pill is-active"
            onClick={() => {
              onSelectDepartment("All");
              setSearchQuery("");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredProjects.map((project, index) => (
            <RevealOnScroll
              key={project.id}
              delay={(index % 4) * 75}
              direction="up"
              style={{ display: "flex" }}
            >
              <TiltCard3D
                className="interactive-card"
                maxTilt={10}
                scale={1.03}
                style={{ width: "100%" }}
                role="button"
                tabIndex={0}
                onClick={() => setActiveProject(project)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProject(project);
                  }
                }}
              >
                <div className="card-top-row">
                  <span className="card-badge">{project.status}</span>
                  <span className="card-muted-label">{project.department}</span>
                </div>
                <h3 className="card-title">{project.title}</h3>
                <p className="card-desc">{project.description}</p>
                <div className="tag-list">
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </TiltCard3D>
            </RevealOnScroll>
          ))}
        </div>
      )}

      {activeProject && (
        <div
          className="modal-backdrop"
          onClick={() => setActiveProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-top-row">
              <span className="card-badge">{activeProject.status}</span>
              <button
                type="button"
                className="hud-pill"
                onClick={() => setActiveProject(null)}
              >
                Close
              </button>
            </div>
            <h3 className="modal-title">{activeProject.title}</h3>
            <p className="card-muted-label" style={{ marginBottom: "0.75rem" }}>
              Department: {activeProject.department}
            </p>
            <p className="card-desc" style={{ marginBottom: "1.25rem" }}>
              {activeProject.description}
            </p>
            <div className="tag-list" style={{ marginBottom: "1.25rem" }}>
              {activeProject.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
            </div>
            {activeProject.repoUrl ? (
              <a
                href={activeProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                Open Repository
              </a>
            ) : (
              <span className="muted-text">
                Repository link can be added in <code>src/data/projects.json</code>.
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
