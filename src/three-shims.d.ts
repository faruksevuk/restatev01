// three.js ships no bundled types and we don't pull @types/three; the splat viewer
// is intentionally any-typed, so declare the runtime modules as ambient.
declare module "three";
declare module "three/examples/jsm/controls/OrbitControls.js";
