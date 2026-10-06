import * as THREE from "three";

/**
 * three r183+ deprecates THREE.Clock and warns on every construction, but
 * @react-three/fiber v9 still instantiates `new THREE.Clock()` internally
 * whenever a Canvas mounts — spamming the console in dev.
 *
 * THREE.Clock itself can't be swapped out (the bundled namespace exposes it
 * as a getter-only property), so we use three's official `setConsoleFunction`
 * hook and drop just that one deprecation message.
 */
type ConsoleHook = (
  type: "log" | "warn" | "error",
  message: unknown,
  ...params: unknown[]
) => void;

const threeWithHook = THREE as unknown as { setConsoleFunction?: (fn: ConsoleHook) => void };

const CLOCK_DEPRECATION = "Clock: This module has been deprecated. Please use THREE.Timer instead.";

const native = {
  log: console.log.bind(console),
  warn: console.warn.bind(console),
  error: console.error.bind(console),
};

threeWithHook.setConsoleFunction?.((type, message, ...params) => {
  if (type === "warn" && typeof message === "string" && message.includes(CLOCK_DEPRECATION)) {
    return;
  }
  native[type](message, ...params);
});
