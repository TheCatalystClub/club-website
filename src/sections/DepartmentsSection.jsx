import RevealOnScroll from "@/animations/RevealOnScroll";
import TiltCard3D from "@/components/TiltCard3D";

export default function DepartmentsSection({
  departments,
  selectedDepartment,
  onSelectDepartment,
}) {
  return (
    <section id="departments" className="container page-section">
      <RevealOnScroll className="section-header" direction="up">
        <span className="section-tag">Club Architecture</span>
        <h2 className="section-title">Departments</h2>
        <p className="section-subtitle">
          Click any department card to filter matching projects below.
        </p>
      </RevealOnScroll>

      <div className="cards-grid">
        {departments.map((dept, index) => {
          const isSelected = selectedDepartment === dept.name;
          return (
            <RevealOnScroll
              key={dept.id}
              delay={(index % 4) * 75}
              direction="up"
              style={{ display: "flex" }}
            >
              <TiltCard3D
                className={`interactive-card ${isSelected ? "is-selected" : ""}`}
                maxTilt={10}
                scale={1.03}
                style={{ width: "100%" }}
                role="button"
                tabIndex={0}
                onClick={() =>
                  onSelectDepartment(isSelected ? "All" : dept.name)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDepartment(isSelected ? "All" : dept.name);
                  }
                }}
              >
                <div className="card-top-row">
                  <span className="card-badge">Lead: {dept.lead}</span>
                  <span className="card-action-hint">
                    {isSelected ? "Filtering" : "Filter →"}
                  </span>
                </div>
                <h3 className="card-title">{dept.name}</h3>
                <p className="card-desc">{dept.description}</p>
                {dept.handles?.length > 0 && (
                  <div className="tag-list">
                    {dept.handles.map((item) => (
                      <span key={item} className="tag-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </TiltCard3D>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
