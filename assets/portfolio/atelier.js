import { makeSteps } from './escalier.js';
// Même lien dans le décor 3D, dans l'image de repli et au clavier.
const loading = () => document.documentElement.classList.contains('atelier-loading');
const mount = document.getElementById('atelier3d-mount');
let renderer;
(async () => {
  const wrap = document.querySelector('.scene');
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
  wrap.querySelectorAll('.objet[data-hotspot]').forEach((a) => {
    anchors['obj_' + a.dataset.hotspot] = a;
  });

  const [THREE, { OrbitControls }, { GLTFLoader }] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/loaders/GLTFLoader.js'),
  ]);
  if (!loading()) return; // Le délai a expiré, conserver la vue 2D.
  const gltf = await new GLTFLoader().loadAsync('assets/atelier3d/atelier_scene.glb?v=3d3');
  if (!loading()) return;
  renderer = new THREE.WebGLRenderer({ antialias: true });

  const scene = new THREE.Scene();
  const BG = 0x1c1712; // même brun que le fond de la page : pas de coupure visible
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 5, 15);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100);
  // Cadrage un peu plus proche sur grand écran, avec de la place pour les marches.
  const etroit = window.innerWidth / window.innerHeight < 0.8;
  camera.position.set(0, etroit ? 3.1 : 3.05, etroit ? 6.5 : 5.3);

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
  controls.update();
  controls.saveState();

  // La vue est propre à l'onglet. Elle ne contient aucune donnée du visiteur.
  const cle = 'atelier:camera:v2';
  function memoriser() {
    try {
      sessionStorage.setItem(
        cle,
        JSON.stringify([...camera.position.toArray(), ...controls.target.toArray()]),
      );
    } catch {
      /* Stockage désactivé : la visite reste possible. */
    }
  }
  if (
    location.hash === '#atelier' ||
    performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  ) {
    try {
      const position = JSON.parse(sessionStorage.getItem(cle));
      if (Array.isArray(position) && position.length === 6 && position.every(Number.isFinite)) {
        camera.position.fromArray(position);
        controls.target.fromArray(position, 3);
        controls.update();
      }
    } catch {
      /* Le cadrage par défaut convient aussi. */
    }
  }
  window.addEventListener('pagehide', memoriser);
  const recentre = document.getElementById('recentre');
  recentre.addEventListener('click', () => {
    controls.reset();
    requestRender();
  });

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
  const OUTLINE_SCALE = 1.055;
  function setOutline(group, on) {
    requestRender();
    if (on) {
      if (group.outlineMeshes) return;
      group.outlineMeshes = group.meshes.map((m) => {
        const o = new THREE.Mesh(m.geometry, OUTLINE_MAT);
        if (m.parent.name === 'solder') {
          // Un contour régulier le long de la silhouette très allongée.
          o.scale.set(1.026, 1.11, 1.2);
          o.position.y = -0.006;
        } else o.scale.setScalar(OUTLINE_SCALE);
        m.add(o);
        return o;
      });
    } else if (group.outlineMeshes) {
      group.outlineMeshes.forEach((o) => o.parent && o.parent.remove(o));
      group.outlineMeshes = null;
    }
  }

  // Les points d'ancrage et le décor restent ceux de la scène d'origine.
  // La feuille Matra sert de repli au stylo. Le Nerf garde son écran.
  // Une ressource manquante conserve l'objet de base du GLB.
  const placements = {
    matra: [0.9, -0.29],
    am25: [0.72, 0.31],
    cardashboard: [0.39, -0.36],
    robafis: [0.47, 0.55],
    tn06: [0.53, -0.44],
    training: [0.35, 0.29],
  };
  try {
    const { buildModel } = await import('./modeles/index.js?v=stylo1');
    await Promise.all(
      Object.entries(placements).map(async ([name, [scale, angle]]) => {
        const anchor = gltf.scene.getObjectByName('obj_' + name);
        const id = anchors['obj_' + name]?.dataset.id;
        if (!anchor || !id) return;
        try {
          const model = await buildModel(id, true);
          model.scale.setScalar(scale);
          model.rotation.y = angle;
          if (id === 'robafis') anchor.position.x = 0.225;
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
  for (const name of [...Object.keys(placements), 'nerf']) {
    const anchor = gltf.scene.getObjectByName('obj_' + name);
    if (!anchor) continue;
    const stylo = name === 'matra' && anchor.getObjectByName('solder');
    if (name === 'matra' && !stylo) continue;
    let plane;
    if (stylo) {
      // La longueur du modèle normalisé vaut 1. Garder une ombre de contact
      // sur tout le fût et réserver les bords du dégradé aux extrémités.
      const longueur = stylo.scale.x;
      plane = new THREE.PlaneGeometry(1.13 * longueur, 0.21 * longueur, 10);
      const uv = plane.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        if (uv.getX(i) > 0 && uv.getX(i) < 1) uv.setX(i, 0.5);
      }
    } else {
      const size = new THREE.Box3().setFromObject(anchor).getSize(new THREE.Vector3());
      plane = new THREE.PlaneGeometry(size.x * 1.35, size.z * 1.35);
    }
    const shadow = new THREE.Mesh(plane, shade);
    shadow.rotation.set(-Math.PI / 2, stylo ? stylo.rotation.y : 0, 0, 'YXZ');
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
  if (clickable.length !== Object.keys(anchors).length)
    throw new Error('un objet interactif manque dans le modèle');

  // Dimensionner le canevas avant le premier rendu.
  mount.hidden = false;
  resize();

  const badge = document.getElementById('atelier-tag');
  // Placer le nom au-dessus de l’objet et laisser le dessin ou l’écran entièrement visible.
  const projection = new THREE.Matrix4();
  const bounds = new THREE.Box3();
  function label(group) {
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    bounds.setFromObject(group.root).applyMatrix4(projection);
    const x = ((bounds.min.x + bounds.max.x + 2) * mount.clientWidth) / 4;
    const y = ((1 - bounds.max.y) * mount.clientHeight) / 2;
    badge.textContent = anchors[group.name].getAttribute('aria-label');
    const margin = 10 + badge.offsetWidth / 2;
    badge.style.left = Math.max(margin, Math.min(innerWidth - margin, x)) + 'px';
    badge.style.top = Math.min(innerHeight - 8, Math.max(60, y)) + 'px';
    badge.classList.add('is-visible');
  }
  clickable.forEach((group) => {
    const link = anchors[group.name];
    link.addEventListener('focus', () => {
      if (!link.matches(':focus-visible')) return;
      setOutline(group, true);
      label(group);
    });
    link.addEventListener('blur', () => {
      setOutline(group, false);
      badge.classList.remove('is-visible');
    });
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

  // Sur téléphone, les petits objets peuvent n'occuper que quelques pixels.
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

  function clearHover() {
    badge.classList.remove('is-visible');
    if (hovered) setOutline(hovered, false);
    hovered = null;
    renderer.domElement.style.cursor = '';
  }
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || e.buttons) return;
    const group = pickNear(e.clientX, e.clientY);
    if (group !== hovered) {
      clearHover();
      if (group) {
        hovered = group;
        renderer.domElement.style.cursor = 'pointer';
        setOutline(group, true);
        label(group);
      }
    }
  });
  renderer.domElement.addEventListener('pointerleave', clearHover);
  controls.addEventListener('start', clearHover);
  window.addEventListener('pageshow', clearHover);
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
  document.body.classList.add('atelier-3d-active');
  recentre.hidden = false;
  renderer.domElement.addEventListener(
    'webglcontextlost',
    () => {
      clearHover();
      mount.hidden = recentre.hidden = true;
      document.body.classList.remove('atelier-3d-active');
      ro.disconnect();
    },
    { once: true },
  );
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
