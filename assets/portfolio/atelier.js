import { makeSteps } from './escalier.js';
// Établi 3D — amélioration progressive au-dessus de l'image statique, sur
// desktop ET tactile (OrbitControls gère le glisser/pincer nativement, le
// raycasting marche pareil au tap qu'au clic — Pointer Events unifie les
// deux). N'active le rendu 3D que si : pas de préférence "mouvement réduit"
// ET WebGL + le modèle chargent sans erreur. Les images 2D restent dans
// le DOM pour préserver les dimensions de la scène et servir de repli.
// Le mount est un enfant direct de
// .atelier-stage (pas d'un wrap en particulier) : on choisit ci-dessous le
// wrap desktop ou mobile actuellement affiché, même repère que le CSS
// (max-width: 740px).
const loading = () => document.documentElement.classList.contains('atelier-loading');
const mount = document.getElementById('atelier3d-mount');
let renderer;
(async () => {
  const small = window.matchMedia('(max-width: 740px)');
  const wrap = document.querySelector(
    small.matches
      ? '.atelier-scene-wrap.atelier-scene--mobile'
      : '.atelier-scene-wrap.atelier-scene--desktop',
  );
  if (!wrap || !mount || !loading()) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  function webglAvailable() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      return false;
    }
  }
  if (!webglAvailable()) return;

  // Un seul lien réel par objet fait foi (data-hotspot="matra" → obj_matra dans
  // le modèle) — pas de carte séparée à maintenir en double.
  const anchors = {};
  wrap.querySelectorAll('.atelier-hotspot[data-hotspot]').forEach((a) => {
    anchors['obj_' + a.dataset.hotspot] = a;
  });

  const [THREE, { OrbitControls }, { GLTFLoader }] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/loaders/GLTFLoader.js'),
  ]);
  if (!loading()) return; // Le délai a expiré, conserver la vue 2D.
  const gltf = await new GLTFLoader().loadAsync('assets/atelier3d/atelier_scene.glb');
  if (!loading()) return;
  renderer = new THREE.WebGLRenderer({ antialias: true });

  const scene = new THREE.Scene();
  const BG = 0x1c1712; // même brun que le fond de .atelier-stage : pas de coupure visible
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 5, 15);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100);
  camera.position.set(0, 2.9, 6.4);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  mount.appendChild(renderer.domElement);

  function resize() {
    const w = mount.clientWidth,
      h = mount.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.5;
  controls.maxDistance = 8.5; // zoom volontairement borné : on reste près de l'établi éclairé
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 0.75, 0);

  const key = new THREE.DirectionalLight(0xd9dee8, 0.9);
  key.position.set(3, 5, 2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x8fa0c0, 0.35);
  fill.position.set(-3, 2, -2);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.28));

  const lampSpot = new THREE.SpotLight(0xfff3d6, 6.5, 9, Math.PI * 0.24, 0.65, 0);
  lampSpot.position.set(0, 2.2, -0.1);
  lampSpot.target.position.set(0, 0.75, 0);
  scene.add(lampSpot, lampSpot.target);

  const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide });
  const OUTLINE_SCALE = 1.12;
  function setOutline(group, on) {
    if (on) {
      if (group.outlineMeshes) return;
      group.outlineMeshes = group.meshes.map((m) => {
        const o = new THREE.Mesh(m.geometry, OUTLINE_MAT);
        o.scale.setScalar(OUTLINE_SCALE);
        m.add(o);
        return o;
      });
    } else if (group.outlineMeshes) {
      group.outlineMeshes.forEach((o) => o.parent && o.parent.remove(o));
      group.outlineMeshes = null;
    }
  }

  const steps = makeSteps(THREE);
  steps.position.set(-0.19, 0, 1.88);
  steps.rotation.y = -0.32;
  gltf.scene.add(steps);
  scene.add(gltf.scene);
  const clickable = Object.keys(anchors)
    .map((name) => {
      const root = gltf.scene.getObjectByName(name);
      if (!root) return null;
      const meshes = [];
      root.traverse((n) => {
        if (n.isMesh) meshes.push(n);
      });
      return { name, root, meshes };
    })
    .filter(Boolean);
  if (!clickable.length) throw new Error('aucun objet obj_* trouvé dans le modèle');

  // Dimensionner le canevas avant le premier rendu.
  mount.hidden = false;
  resize();

  // Focus clavier (Tab) sur un hotspot réel = même contour blanc qu'au survol
  // souris — remplace le rectangle 2D (masqué en 3D, voir la règle CSS) par un
  // retour visuel qui a un sens dans la scène.
  clickable.forEach((group) => {
    const anchor = anchors[group.name];
    if (!anchor) return;
    anchor.addEventListener('focus', () => setOutline(group, true));
    anchor.addEventListener('blur', () => setOutline(group, false));
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;

  function allMeshes() {
    return clickable.flatMap((c) => c.meshes.map((m) => ({ mesh: m, group: c })));
  }
  function updatePointer(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
  }
  function pickGroup() {
    raycaster.setFromCamera(pointer, camera);
    const entries = allMeshes();
    const hits = raycaster.intersectObjects(
      entries.map((e) => e.mesh),
      false,
    );
    if (!hits.length) return null;
    return entries.find((e) => e.mesh === hits[0].object)?.group || null;
  }

  renderer.domElement.addEventListener('mousemove', (e) => {
    updatePointer(e.clientX, e.clientY);
    const group = pickGroup();
    if (group !== hovered) {
      if (hovered) setOutline(hovered, false);
      hovered = group;
      mount.classList.toggle('hovering', !!group);
      renderer.domElement.style.cursor = group ? 'pointer' : 'grab';
      if (group) setOutline(group, true);
      const badge = document.getElementById('atelier-tag');
      if (group?.name === 'obj_escalier') {
        const rect = mount.getBoundingClientRect();
        badge.textContent = 'Escalier inox';
        badge.style.left = e.clientX - rect.left + 'px';
        badge.style.top = e.clientY - rect.top + 'px';
        badge.style.zIndex = '5';
        badge.classList.add('is-visible');
      } else badge.classList.remove('is-visible');
    }
  });

  renderer.domElement.addEventListener('mouseleave', () => {
    document.getElementById('atelier-tag').classList.remove('is-visible');
    if (hovered) setOutline(hovered, false);
    hovered = null;
  });
  let downPos = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downPos) return;
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (moved > 6) return; // c'était un glissé (rotation), pas un clic
    updatePointer(e.clientX, e.clientY);
    const group = pickGroup();
    if (group) anchors[group.name].click(); // même lien réel que le mode 2D/clavier
  });

  function animate() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(mount);
  animate();
  mount.parentElement.classList.add('atelier-3d-active');
})()
  .catch((err) => {
    console.warn('Établi 3D indisponible, retour à la vue 2D', err);
    if (mount) mount.hidden = true;
    renderer?.dispose();
  })
  .finally(() => {
    clearTimeout(atelierTimeout);
    document.documentElement.classList.remove('atelier-loading');
  });
