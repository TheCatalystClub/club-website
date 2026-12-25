import { useTilt3D } from "@/hooks/useTilt3D";

/**
 * Interactive 3D perspective card with cursor-tracking glare spotlight.
 */
export default function TiltCard3D({
  children,
  className = "",
  style = {},
  maxTilt = 9,
  scale = 1.02,
  onClick,
  role,
  tabIndex,
  onKeyDown,
}) {
  const { cardRef, tilt, transformStyle, handlers } = useTilt3D({ maxTilt, scale });

  return (
    <div
      ref={cardRef}
      {...handlers}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      className={`tilt-card-3d ${className}`}
      style={{
        ...transformStyle,
        ...style,
        "--glare-x": `${tilt.glareX}%`,
        "--glare-y": `${tilt.glareY}%`,
        "--glare-opacity": tilt.active ? 1 : 0,
      }}
    >
      <div className="tilt-card-glare" aria-hidden="true" />
      <div className="tilt-card-content">{children}</div>
    </div>
  );
}
