import { makeSteps } from './escalier.js';
import { buildModel } from './modeles/index.js?v=stylo1';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const views = {
  'meuble-vin': [-0.38, 0.27, -1],
  solder: [0.26, 0.39, 1],
  taipei: [0.45, 0.18, 1],
  pendule: [0.38, 0.29, 1],
  dashboard: [0.34, 0.2, 1],
  training: [-0.35, 0.25, 1],
  robafis: [-0.85, 0.62, 1],
  cric: [-0.45, 0.47, 1],
  escalier: [0.9, 0.78, 1.16],
};
async function chargerModele(id) {
  if (id === 'escalier') return makeSteps(T, true);
  if (id === 'meuble-vin') {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const url = new URL('../maison/meuble-vin.glb', import.meta.url);
    const modele = await new GLTFLoader().loadAsync(url.href);
    return modele.scene;
  }
  return buildModel(id);
}

async function init() {
  const id = location.hash.slice(1) || 'escalier';
  if (id === 'nerf') {
    location.replace('../../index.html#' + id);
    return;
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.005, 35);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const object = await chargerModele(id);
  const tournant = id === 'solder' || id === 'meuble-vin';
  scene.add(object, new T.HemisphereLight(0xfffcf8, 0xb4b6c4, 1.55));
  const bounds = new T.Box3().setFromObject(object),
    center = bounds.getCenter(new T.Vector3());
  for (const [x, y, z, color, intensity] of [
    [-2, 4, 2, 0xfff0da, 2.1],
    [3, 2, -3, 0xe2f3ff, 2.55],
    [2, 1, 2, 0xffffff, 0.82],
  ]) {
    const sun = new T.DirectionalLight(color, intensity);
    sun.position.set(x, y, z);
    scene.add(sun);
    if (x === -2 && id !== 'escalier' && !tournant) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.normalBias = 0.0016;
      Object.assign(sun.shadow.camera, {
        top: 1.28,
        left: -1.28,
        bottom: -1.28,
        right: 1.28,
        near: 1,
        far: 10,
      });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.radius = 3;
      const ground = new T.Mesh(new T.PlaneGeometry(10, 10), new T.ShadowMaterial({ opacity: 0.14 }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.0002;
      ground.receiveShadow = true;
      scene.add(ground);
    }
  }
  const canvas = renderer.domElement;
  const button = document.querySelector('#recentre');
  document.body.append(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * (tournant ? 0.98 : 0.495);
  controls.target.copy(center);
  const draw = () => renderer.render(scene, camera);
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      if (window.parent !== window) window.parent.postMessage('vue-indisponible', location.origin);
    },
    { once: true },
  );
  // Ajuster la distance à la silhouette projetée en conservant les proportions du modèle.
  function reset() {
    const direction = new T.Vector3(...views[id]).normalize();
    const right = new T.Vector3().crossVectors(camera.up, direction).normalize(),
      up = new T.Vector3().crossVectors(direction, right);
    const point = new T.Vector3(),
      tan = Math.tan((camera.fov * Math.PI) / 360) * 0.84;
    let distance = 0;
    function cadrer() {
      point.sub(center);
      distance = Math.max(
        distance,
        point.dot(direction) +
          Math.max(Math.abs(point.dot(right)) / camera.aspect, Math.abs(point.dot(up))) / tan,
      );
    }
    if (id === 'meuble-vin') {
      // La boîte globale tient compte de toutes les instances des bouteilles et des rails.
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) {
            point.set(x, y, z);
            cadrer();
          }
    } else {
      object.traverse((m) => {
        if (!m.isMesh || m.material.transparent) return;
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          point.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
          cadrer();
        }
      });
    }
    controls.maxDistance = distance * 2.7;
    controls.minDistance = 0.53;
    camera.position.copy(direction).multiplyScalar(distance).add(center);
    controls.update(0);
    button.hidden = true;
    draw();
  }
  function resize() {
    if (!innerWidth || !innerHeight) return;
    // Réserver la rangée de commandes sur les petits écrans.
    const bas = id === 'meuble-vin' && innerHeight < 460 ? 42 : 0;
    camera.aspect = innerWidth / (innerHeight - bas);
    if (id === 'meuble-vin') camera.setViewOffset(innerWidth, innerHeight - bas, 0, 0, innerWidth, innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    reset();
  }
  controls.addEventListener('change', draw);
  window.addEventListener('resize', resize);
  resize();
  document.querySelector('#wait').remove();
  if (tournant) {
    const rotation = document.querySelector('#rotation');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      last = 0,
      visible = false;
    controls.autoRotateSpeed = 2.4;
    function tick(time) {
      controls.update(last ? Math.min((time - last) / 1000, 0.05) : 0);
      last = time;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (controls.autoRotate && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function play(active) {
      controls.autoRotate = active;
      rotation.textContent = active ? 'Pause' : 'Rotation';
      rotation.setAttribute('aria-label', active ? 'Mettre la rotation en pause' : 'Lancer la rotation');
      sync();
    }
    function pause() {
      play(false);
    }
    rotation.hidden = false;
    rotation.onclick = () => play(!controls.autoRotate);
    controls.addEventListener('start', pause);
    canvas.addEventListener('keydown', pause);
    button.addEventListener('click', pause);
    preference.addEventListener('change', pause);
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas);
    play(!preference.matches);
  }
  controls.addEventListener('change', () => {
    if (!controls.autoRotate) button.hidden = false;
  });
  button.onclick = () => {
    reset();
    canvas.focus({ preventScroll: true });
  };
  canvas.tabIndex = 0;
  canvas.setAttribute(
    'aria-label',
    'Modèle 3D. Flèches pour tourner, + ou − pour zoomer, touche Origine pour recentrer.',
  );
  canvas.onkeydown = (e) => {
    if (e.key === 'Home') {
      e.preventDefault();
      button.click();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '='].includes(e.key)) return;
    e.preventDefault();
    const v = new T.Spherical().setFromVector3(camera.position.clone().sub(center));
    if (e.key.startsWith('Arrow')) {
      v.theta += 0.16 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft'));
      v.phi += 0.13 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'));
    } else v.radius *= e.key === '-' ? 1.12 : 0.9;
    camera.position.setFromSpherical(v).add(center);
    controls.update();
  };
}
init().catch((err) => {
  console.warn('Vue 3D indisponible', err);
  if (window.parent !== window) window.parent.postMessage('vue-indisponible', location.origin);
  document.querySelector('#wait').textContent =
    'Vue 3D indisponible. Vérifiez la connexion et la prise en charge de WebGL.';
});
