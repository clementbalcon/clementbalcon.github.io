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

  let pending = false;
  function resize() {
    const w = mount.clientWidth,
      h = mount.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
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
    requestRender();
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

  // Les points d'ancrage et le décor restent ceux de la scène d'origine.
  // Une ressource manquante conserve l'objet de base du GLB.
  const placements = {
    am25: ['taipei', 0.72, 0.31],
    cardashboard: ['dashboard', 0.39, -0.36],
    matra: ['solder', 0.68, -0.42],
    nerf: ['nerf', 0.69, Math.PI - 0.35],
    robafis: ['robafis', 0.47, 0.55],
    tn06: ['cric', 0.53, -0.44],
    training: ['training', 0.35, 0.29],
  };
  try {
    const { buildModel } = await import('./modeles/index.js');
    await Promise.all(
      Object.entries(placements).map(async ([name, [id, scale, angle]]) => {
        const anchor = gltf.scene.getObjectByName('obj_' + name);
        if (!anchor) return;
        try {
          const model = await buildModel(id, true);
          model.scale.setScalar(scale);
          model.rotation.y = angle;
          if (id === 'nerf') anchor.position.x = -0.13;
          if (id === 'robafis') anchor.position.x = 0.225;
          if (id === 'solder') anchor.position.x = -0.635;
          anchor.clear().add(model);
        } catch (error) {
          console.warn('Objet de base conservé', name, error);
        }
      }),
    );
  } catch (error) {
    console.warn('Modèles de base conservés', error);
  }
  if (!loading()) return;
  // Ombres de contact sur le plateau, hors des zones cliquables.
  const texture = document.createElement('canvas');
  texture.width = texture.height = 128;
  const ctx = texture.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(23,16,10,.65)');
  gradient.addColorStop(0.6, 'rgba(23,16,10,.33)');
  gradient.addColorStop(1, 'rgba(23,16,10,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shade = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(texture),
    transparent: true,
    depthWrite: false,
  });
  for (const name of Object.keys(placements)) {
    const anchor = gltf.scene.getObjectByName('obj_' + name);
    if (!anchor) continue;
    const size = new THREE.Box3().setFromObject(anchor).getSize(new THREE.Vector3());
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.35, size.z * 1.35), shade);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.copy(anchor.position);
    shadow.position.y += 0.001;
    gltf.scene.add(shadow);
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

  const groups = new Map(clickable.flatMap((group) => group.meshes.map((mesh) => [mesh, group])));
  const meshes = [...groups.keys()];
  function updatePointer(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
  }
  function pickGroup() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    return hit ? groups.get(hit.object) : null;
  }

  // Sur téléphone, le stylo et l'antenne peuvent n'occuper que quelques pixels.
  function pickNear(x, y, touch = false) {
    updatePointer(x, y);
    const exact = pickGroup();
    if (exact) return exact;
    for (const radius of touch ? [5, 10, 15] : [3, 6]) {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        updatePointer(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
        const hit = pickGroup();
        if (hit) return hit;
      }
    }
    return null;
  }

  renderer.domElement.addEventListener('mousemove', (e) => {
    const group = pickNear(e.clientX, e.clientY);
    if (group !== hovered) {
      if (hovered) setOutline(hovered, false);
      hovered = group;
      mount.classList.toggle('hovering', !!group);
      renderer.domElement.style.cursor = group ? 'pointer' : 'grab';
      if (group) setOutline(group, true);
      const badge = document.getElementById('atelier-tag');
      if (group) {
        const rect = mount.getBoundingClientRect();
        badge.textContent = anchors[group.name].getAttribute('aria-label').split(/ — |,/)[0];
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
  // Un glissement ou un pincement ne doit jamais ouvrir une fiche.
  const canvas = renderer.domElement;
  let press = null;
  canvas.addEventListener('pointerdown', (event) => {
    press = event.isPrimary && event.button === 0 ? event : null;
  });
  function cancelDrag(event) {
    if (!press) return;
    const distance = Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY);
    if (distance > (press.pointerType === 'touch' ? 12 : 6)) press = null;
  }
  canvas.addEventListener('pointermove', cancelDrag);
  canvas.addEventListener('pointercancel', () => {
    press = null;
  });
  canvas.addEventListener('pointerup', (event) => {
    cancelDrag(event);
    if (!press || event.pointerId !== press.pointerId) return;
    const group = pickNear(press.clientX, press.clientY, press.pointerType === 'touch');
    press = null;
    if (group) anchors[group.name].click();
  });

  // Le rendu se poursuit pendant l’inertie, puis s’arrête tant que la vue ne change pas.

  function requestRender() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(animate);
  }
  function animate() {
    pending = false;
    controls.update();
    renderer.render(scene, camera);
  }
  controls.addEventListener('change', requestRender);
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
