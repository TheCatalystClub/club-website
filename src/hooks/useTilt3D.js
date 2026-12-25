import { useCallback, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Provides smooth 3D pointer-tilt transforms and a cursor-tracking spotlight position.
 */
export function useTilt3D({ maxTilt = 10, scale = 1.02 } = {}) {
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
    active: false,
  });

  const handlePointerMove = useCallback(
    (e) => {
      if (reducedMotion || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - py) * maxTilt * 2;

      setTilt({
        rotateX,
        rotateY,
        glareX: px * 100,
        glareY: py * 100,
        active: true,
      });
    },
    [maxTilt, reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    setTilt({
      rotateX: 0,
      rotateY: 0,
      glareX: 50,
      glareY: 50,
      active: false,
    });
  }, []);

  const transformStyle = {
    transform: tilt.active
      ? `perspective(1000px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
      : "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
    transition: tilt.active
      ? "transform 120ms ease-out"
      : "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return {
    cardRef,
    tilt,
    transformStyle,
    handlers: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
    },
  };
}
