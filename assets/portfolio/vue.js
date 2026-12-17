import { makeSteps } from './escalier.js';
(async () => {
  const T = await import('three'),
    { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.01, 12);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  document.body.append(renderer.domElement);
  scene.add(makeSteps(T, true), new T.HemisphereLight(0xfff9f0, 0x9c9baa, 1.3));
  for (const [x, y, z, color, intensity] of [
    [-1, 4, 2, 0xffe6c6, 1.55],
    [3, 2, -3, 0xe2f3ff, 1.7],
    [-2, 1, -1, 0xffffff, 0.8],
  ]) {
    const sun = new T.DirectionalLight(color, intensity);
    sun.position.set(x, y, z);
    scene.add(sun);
  }
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.17, 0);
  controls.enablePan = false;
  controls.minDistance = 0.75;
  controls.maxDistance = 3.8;
  controls.maxPolarAngle = Math.PI * 0.493;
  function draw() {
    renderer.render(scene, camera);
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    camera.position.set(0.9, 0.95, 1.16).multiplyScalar(Math.max(1, 1.12 / camera.aspect));
    controls.update();
    draw();
  }
  controls.addEventListener('change', draw);
  window.addEventListener('resize', resize);
  resize();
  document.getElementById('wait').remove();
})().catch(() => {
  document.getElementById('wait').textContent =
    'La vue 3D nécessite WebGL. La photo et le plan restent disponibles.';
});
