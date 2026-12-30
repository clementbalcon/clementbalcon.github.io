import { makeSteps } from './escalier.js';
import { buildModel } from './modeles/index.js?v=stylo1';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const views = {
  'meuble-vin': [-0.38, 0.27, -1],
  vestiaire: [-0.34, 0.19, -1],
  servante: [-0.59, 0.7, 1],
  solder: [0.26, 0.39, 1],
  taipei: [0.45, 0.18, 1],
  pendule: [0.38, 0.29, 1],
  dashboard: [0.34, 0.2, 1],
  training: [-0.35, 0.25, 1],
  robafis: [-0.85, 0.62, 1],
  cric: [-0.45, 0.47, 1],
  escalier: [0.9, 0.78, 1.16],
};
function mobilier(id) {
  return id === 'meuble-vin' || id === 'vestiaire' || id === 'servante';
}
async function chargerModele(id) {
  if (id === 'escalier') return makeSteps(T, true);
  if (mobilier(id)) {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const url = new URL('../maison/' + id + '.glb', import.meta.url);
    const modele = await new GLTFLoader().loadAsync(url.href);
    return modele.scene;
  }
  return buildModel(id);
}

// L’exemple de Fusion ouvre la troisième rangée à gauche et la cinquième à droite.
function pivotsDuVestiaire(object) {
  const portes = [];
  object.traverse((noeud) => {
    const n = noeud.userData.abattant;
    if (Number.isInteger(n)) portes[n] = noeud;
  });
  return (ouverture) => {
    portes[2].rotation.x = -Math.PI / 2 * ouverture;
    portes[10].rotation.x = T.MathUtils.degToRad(-55) * ouverture;
  };
}

function commandeAbattants(appliquer, draw, pause, preference) {
  const bouton = document.querySelector('#abattants');
  let ouverture = 1, cible = 1, frame = 0;
  function afficher(t) {
    ouverture = t;
    appliquer(t);
    draw();
  }
  function libelle() {
    const action = cible ? 'Fermer' : 'Ouvrir';
    bouton.firstElementChild.textContent = action;
    bouton.setAttribute('aria-label', action + ' les abattants');
  }
  bouton.hidden = false;
  libelle();
  bouton.onclick = () => {
    pause();
    cancelAnimationFrame(frame);
    cible = 1 - cible;
    libelle();
    if (preference.matches || ouverture === cible) return afficher(cible);
    const depart = ouverture, debut = performance.now();
    function animer(temps) {
      const t = T.MathUtils.smoothstep(temps - debut, 0, 480 * Math.abs(cible - depart));
      afficher(T.MathUtils.lerp(depart, cible, t));
      if (t < 1) frame = requestAnimationFrame(animer);
    }
    frame = requestAnimationFrame(animer);
  };
  preference.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    afficher(cible);
  });
}

// La course de 460 mm est celle simulée dans Fusion. Les grilles et les bacs
// sont enfants des tiroirs, donc la translation s'applique à l'ensemble.
function glissieres(object, bounds) {
  const tiroirs = new Map();
  object.traverse((noeud) => {
    const n = noeud.userData.tiroir;
    if (!Number.isInteger(n)) return;
    const ferme = noeud.position.z;
    const placer = (fraction) => {
      noeud.position.z = ferme + 0.46 * fraction;
    };
    placer(1);
    bounds.expandByObject(noeud);
    placer(n === 2 ? 1 : 0);
    tiroirs.set(n, placer);
  });
  return tiroirs;
}

function commandeTiroirs(tiroirs, object, canvas, camera, draw, pause, preference) {
  const groupe = document.querySelector('#tiroirs');
  const boutons = groupe.querySelectorAll('button');
  let actif = 2, cible = 2, ouverture = 1, frame = 0;
  function annoncer() {
    for (const bouton of boutons)
      bouton.setAttribute('aria-pressed', Number(bouton.dataset.tiroir) === cible);
  }
  function placer(t) {
    ouverture = t;
    tiroirs.get(actif)(t);
    draw();
  }
  function terminer() {
    cancelAnimationFrame(frame);
    tiroirs.get(actif)(0);
    if (cible) actif = cible;
    placer(cible ? 1 : 0);
  }
  function choisir(n) {
    pause();
    cancelAnimationFrame(frame);
    cible = n === cible ? 0 : n;
    annoncer();
    if (preference.matches) return terminer();
    // Fermer le tiroir en cours avant d'en ouvrir un autre, même après un clic rapide.
    function coulisser(fin) {
      const depart = ouverture, debut = performance.now(), duree = 340 * Math.abs(fin - depart);
      function animer(temps) {
        const t = duree ? T.MathUtils.smoothstep(temps - debut, 0, duree) : 1;
        placer(T.MathUtils.lerp(depart, fin, t));
        if (t < 1) frame = requestAnimationFrame(animer);
        else if (!fin && cible) {
          actif = cible;
          coulisser(1);
        }
      }
      frame = requestAnimationFrame(animer);
    }
    coulisser(cible === actif ? 1 : 0);
  }
  for (const bouton of boutons) bouton.onclick = () => choisir(Number(bouton.dataset.tiroir));
  annoncer();
  groupe.hidden = false;
  preference.addEventListener('change', terminer);

  // Ne retenir qu'un appui simple sur la première surface visible. Un glissement
  // ou un pincement à deux doigts reste réservé à la caméra.
  let depart;
  canvas.addEventListener('pointerdown', (e) => {
    depart = e.isPrimary && e.button === 0 ? e : null;
  });
  canvas.addEventListener('pointercancel', () => { depart = null; });
  canvas.addEventListener('pointermove', (e) => {
    if (depart && Math.hypot(e.clientX - depart.clientX, e.clientY - depart.clientY) > 5) depart = null;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!depart || depart.pointerId !== e.pointerId) return;
    const deplacement = Math.hypot(e.clientX - depart.clientX, e.clientY - depart.clientY);
    depart = null;
    if (deplacement > 5) return;
    const rayon = new T.Raycaster();
    rayon.setFromCamera({ x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight }, camera);
    let objet = rayon.intersectObject(object, true)[0]?.object;
    while (objet && !tiroirs.has(objet.userData.tiroir)) objet = objet.parent;
    if (objet) choisir(objet.userData.tiroir);
  });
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
  const tournant = id === 'solder' || mobilier(id);
  scene.add(object, new T.HemisphereLight(0xfffcf8, 0xb4b6c4, 1.55));
  const bounds = new T.Box3().setFromObject(object);
  const abattants = id === 'vestiaire' ? pivotsDuVestiaire(object) : null;
  const tiroirs = id === 'servante' ? glissieres(object, bounds) : null;
  if (tiroirs) document.body.classList.add('servante');
  if (abattants) {
    // Conserver le même centre et le même cadrage, ouvert ou fermé.
    abattants(1);
    bounds.expandByObject(object);
  }
  const center = bounds.getCenter(new T.Vector3());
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
      tan = Math.tan((camera.fov * Math.PI) / 360) * (tiroirs ? 1 : abattants ? 0.94 : 0.84);
    let distance = 0;
    function cadrer() {
      point.sub(center);
      distance = Math.max(
        distance,
        point.dot(direction) +
          Math.max(Math.abs(point.dot(right)) / camera.aspect, Math.abs(point.dot(up))) / tan,
      );
    }
    if (abattants || tiroirs) {
      // Garder les parties mobiles dans le cadre pendant un tour complet.
      const rayon = Math.hypot(bounds.max.x - center.x, bounds.max.z - center.z);
      for (let i = 0; i < 32; i++) {
        const angle = (i * Math.PI) / 16;
        for (const y of [bounds.min.y, bounds.max.y]) {
          point.set(center.x + rayon * Math.cos(angle), y, center.z + rayon * Math.sin(angle));
          cadrer();
        }
      }
    } else if (id === 'meuble-vin') {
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
    const bas = abattants || tiroirs ? 48 : id === 'meuble-vin' && innerHeight < 460 ? 42 : 0;
    camera.aspect = innerWidth / (innerHeight - bas);
    if (mobilier(id)) camera.setViewOffset(innerWidth, innerHeight - bas, 0, 0, innerWidth, innerHeight);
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
      if (tiroirs && controls.autoRotate && !active) button.hidden = false;
      controls.autoRotate = active;
      rotation.classList.toggle('en-rotation', active);
      rotation.textContent = active ? 'Pause' : 'Rotation';
      rotation.setAttribute('aria-label', active ? 'Mettre la rotation en pause' : 'Lancer la rotation');
      sync();
    }
    function pause() {
      play(false);
    }
    if (abattants) commandeAbattants(abattants, draw, pause, preference);
    if (tiroirs) commandeTiroirs(tiroirs, object, canvas, camera, draw, pause, preference);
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
