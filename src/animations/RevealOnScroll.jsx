import { useScrollReveal } from "@/hooks/useScrollReveal";

/**
 * Wraps content so it phases into existence as the user scrolls it into view.
 */
export default function RevealOnScroll({
  children,
  delay = 0,
  direction = "up",
  className = "",
  style = {},
}) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <div
      ref={ref}
      className={`reveal-phase reveal-${direction} ${isVisible ? "is-visible" : ""} ${className}`}
      style={{
        "--reveal-delay": `${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
