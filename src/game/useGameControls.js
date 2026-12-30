
import { useEffect, useRef } from "react";

export default function useGameControls(externalKeysRef, pausedRef) {
  const internalKeysRef = useRef({});
  const keys = externalKeysRef ?? internalKeysRef;

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Never intercept Escape here; Pause handling owns Escape exclusively.
      if (event.code === "Escape") return;

      if (pausedRef?.current) return;

      keys.current[event.code] = true;

      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
          event.code
        )
      ) {
        event.preventDefault();
      }
    };

    const handleKeyUp = (event) => {
      if (event.code === "Escape") return;
      keys.current[event.code] = false;
    };

    const handleBlur = () => {
      keys.current = {};
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [keys, pausedRef]);

  return keys;
}
