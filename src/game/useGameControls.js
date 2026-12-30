
import { useEffect, useRef } from "react";

export default function useGameControls(externalKeysRef) {
  const internalKeysRef = useRef({});
  const keys = externalKeysRef ?? internalKeysRef;

  useEffect(() => {
    const handleKeyDown = (event) => {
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
  }, [keys]);

  return keys;
}
