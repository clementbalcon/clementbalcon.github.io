import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ombres } from './ombres.js';
import { boite } from './boite.js';
import { buildModel } from '../portfolio/modeles/index.js';
import { parId } from './projets.js?v=facom1';

const V = T.Vector3,
  rad = T.MathUtils.degToRad,
  clamp = T.MathUtils.clamp;
const couches = [
  ['jardin', 'toit', 'combles', 'cloisons', 'rdc', 'marches', 'murs', 'cave'],
  ['combles', 'cloisons', 'rdc', 'marches', 'murs', 'cave'],
  ['cloisons', 'rdc', 'marches', 'murs', 'cave'],
  ['murs', 'marches', 'cave'],
];
const face = [
  [20, 36],
  [17, 46],
  [12, 61],
  [11, 61],
  [40, 50],
];

// Ces textures procédurales suivent les surfaces du modèle, même pendant la rotation.
function finition(mat, nom) {
  const motifs = {
    ardoise: `
      vec3 n = normalize(cross(dFdx(vPoint),dFdy(vPoint)));
      vec3 axe = normalize(vec3(n.z,0.,-n.x));
      vec2 uv = vec2(dot(vPoint,axe)/.27,vPoint.y/.115);
      uv.x += .5*mod(floor(uv.y),2.);
      float tuile = grain(floor(uv));
      vec2 bord = smoothstep(vec2(0.),fwidth(uv)+.043,fract(uv));
      diffuseColor.rgb *= (.89+.22*tuile)*mix(.91,1.,bord.x*bord.y);
    `,
    pelouse: `
      float brin = grain(floor(vPoint.xz*36.));
      float zone = mix(.96,1.04,smoothstep(-.4,.4,sin(vPoint.x*1.35+vPoint.z*.9)));
      diffuseColor.rgb *= (.93+.14*brin)*zone;
    `,
    parquet: `
      vec2 uv = vPoint.xz / vec2(1.38,.165);
      uv.x += grain(vec2(floor(uv.y),1.));
      diffuseColor.rgb *= .91+.16*grain(floor(uv))+.035*grain(floor(uv*vec2(4.,24.)));
    `,
  };
  if (!motifs[nom]) return;
  mat.customProgramCacheKey = () => nom;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vPoint;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPoint=position;');
    shader.fragmentShader =
      'varying vec3 vPoint;\nfloat grain(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' + motifs[nom],
      );
  };
}

export async function scene3D(zone, ui) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 240);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const rendre = ombres(renderer, scene, camera);
  const canvas = renderer.domElement;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  zone.append(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.zoomToCursor = true;
  controls.rotateSpeed = 0.64;
  controls.minPolarAngle = rad(2);
  controls.maxPolarAngle = rad(83);
  controls.screenSpacePanning = true;
  const soleil = new T.DirectionalLight(0xffe5c4, 2.4);
  soleil.castShadow = true;
  const resolution = Math.min(renderer.capabilities.maxTextureSize, innerWidth < 850 ? 1536 : 3072);
  soleil.shadow.mapSize.set(resolution, resolution);
  soleil.shadow.bias = -0.00013;
  soleil.shadow.normalBias = 0.018;
  soleil.shadow.camera.far = 115;
  const retour = new T.DirectionalLight(0xffedd7, 0.52);
  retour.position.set(6, 4, -8);
  const ambiance = new T.HemisphereLight(0xf8f5ff, 0xdac0a6, 1.82);
  scene.add(soleil, soleil.target, ambiance, retour);

  const lots = [];
  function ajouter(racine, niveau, action) {
    scene.add(racine);
    racine.traverse((m) => {
      if (!m.isMesh) return;
      const d = m.userData;
      if (niveau) Object.assign(d, { niveau, action });
      const mat = m.material;
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      if (d.surface === 'verre') mat.depthWrite = false;
      m.geometry.computeBoundingBox();
      m.castShadow = d.surface !== 'verre';
      m.receiveShadow = true;
      mat.shadowSide = T.DoubleSide;
      finition(mat, d.surface);
      lots.push(m);
    });
  }
  const [modele, stylo, robot, tour] = await Promise.all([
    fetch(new URL('./maison.glb?v=palissade7', import.meta.url))
      .then((r) => r.arrayBuffer())
      .then((buf) => new GLTFLoader().parseAsync(buf, '')),
    buildModel('solder', true),
    buildModel('robafis', true),
    buildModel('taipei', true),
  ]);
  ajouter(modele.scene);
  // L’export Archicad assure le cadrage et le clic. En gros plan, seules les
  // pièces du meuble visible sont chargées, à la même échelle que sur sa fiche.
  const pieces = [];
  const frustum = new T.Frustum();
  const projection = new T.Matrix4();
  const meubles = ['meuble-vin', 'vestiaire', 'servante'].map((id) => {
    const base = lots.find((m) => m.userData.action === id);
    if (!base) return null;
    return { id, base, boite: new T.Box3().setFromObject(base), detail: null, demande: false };
  }).filter(Boolean);
  function afficherDetails() {
    const proche = etage === 3 && camera.zoom > 95;
    if (proche) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    }
    for (const meuble of meubles) {
      const montrer = proche && meuble.base.visible && frustum.intersectsBox(meuble.boite);
      if (montrer && !meuble.demande) {
        meuble.demande = true;
        new GLTFLoader().load(
          new URL('./' + meuble.id + '.glb', import.meta.url).href,
          ({ scene: objet }) => {
            if (meuble.id === 'servante') {
              // Le pivot Fusion est à la verticale du centre du plateau.
              objet.position.fromArray(parId.servante.positions[3]);
              objet.rotation.y = rad(parId.servante.orientation);
            } else meuble.boite.getCenter(objet.position);
            objet.position.y = meuble.boite.min.y;
            objet.traverse((m) => {
              if (!m.isMesh) return;
              m.castShadow = m.receiveShadow = true;
              m.userData.action = meuble.id;
              if (!pieces.some((p) => p.material === m.material)) {
                pieces.push(m);
                eclairer(m, actif);
              }
            });
            objet.visible = false;
            scene.add(objet);
            meuble.detail = objet;
            raf();
          },
          undefined,
          () => console.warn('Vue rapprochée indisponible, meuble Archicad conservé.', meuble.id),
        );
      }
      if (meuble.detail && meuble.detail.visible !== montrer) {
        meuble.detail.visible = montrer;
        renderer.shadowMap.needsUpdate = true;
      }
    }
  }
  const boiteAuxLettres = boite();
  boiteAuxLettres.position.set(18.33, -1.2, 2.455);
  boiteAuxLettres.rotation.y = Math.atan2(0.928, 0.372);
  ajouter(boiteAuxLettres, 'jardin', 'contact');
  for (const [obj, lieu, echelle, angle, niveau, id] of [
    [stylo, [-11.55, -1.452, 0.57], 0.67, Math.PI / 4, 'cave', 'solder'],
    [robot, [-9.253, -1.452, 2.529], 0.52, Math.PI / 4, 'cave', 'robafis'],
    [tour, [-9.422, 0.803, 4.862], 0.78, Math.PI / 4, 'rdc', 'taipei'],
  ]) {
    obj.position.set(...lieu);
    obj.rotation.y = angle;
    obj.scale.setScalar(echelle);
    ajouter(obj, niveau, id);
  }
  scene.updateMatrixWorld(true);
  let w,
    h,
    etage = 0,
    atelier = false,
    visible = [],
    cibles = [],
    anim = null,
    frame = 0,
    drag = null,
    actif = '';
  const ray = new T.Raycaster(),
    souris = new T.Vector2(),
    point = new V();
  const petite = matchMedia('(max-width:850px),(max-aspect-ratio:1/1)');
  const paysage = matchMedia('(max-height:540px) and (orientation:landscape)');
  const immobile = matchMedia('(prefers-reduced-motion:reduce)');

  // Le mur entre la buanderie et l’atelier est à 45° par rapport au garage.
  const limiteAtelier = new T.Plane(new V(-1, 0, 1), -3.22).normalize();
  function afficher(niveau) {
    renderer.clippingPlanes = atelier ? [limiteAtelier] : [];
    etage = niveau;
    for (const m of lots) {
      const d = m.userData;
      m.visible =
        couches[niveau].includes(d.niveau) &&
        (!atelier || !d.action || parId[d.action]?.positions[3]?.[0] < -3.5);
      // Coupe de présentation. Le modèle d’origine reste à sa hauteur réelle.
      if (d.niveau === 'cloisons' || d.niveau === 'murs') {
        const rdc = d.niveau === 'cloisons';
        const couper = rdc ? niveau === 2 : niveau === 3;
        if (!d.original) {
          d.original = m.geometry;
          d.coupe = m.geometry.clone();
          const pos = d.coupe.attributes.position;
          const limite = rdc ? 1.39 : -0.89;
          for (let j = 0; j < pos.count; j++) {
            const y = pos.getY(j);
            if (y > limite) pos.setY(j, limite + 0.031 * (y - limite));
          }
          d.coupe.computeVertexNormals();
        }
        m.geometry = couper ? d.coupe : d.original;
      }
    }
    visible = lots.filter((m) => m.visible);
    cibles = visible.filter((m) => parId[m.userData.action]?.positions[niveau]);
    const portee = niveau === 0 ? 30 : 15;
    const light = soleil.shadow.camera;
    Object.assign(light, { left: -portee, right: portee, top: portee, bottom: -portee });
    light.updateProjectionMatrix();
    soleil.shadow.normalBias = niveau === 0 ? 0.025 : 0.009;
    soleil.target.position.set(niveau ? -2 : 1, 0, niveau ? 0 : 4);
    soleil.position
      .copy(soleil.target.position)
      .add(niveau === 0 ? new V(-23, 31, 24) : new V(-15, 36, 13));
    soleil.intensity = niveau === 0 ? 2.42 : 1.63;
    ambiance.intensity = niveau === 0 ? 1.72 : 1.94;

    renderer.shadowMap.needsUpdate = true;
    scene.updateMatrixWorld(true);
  }

  // Ajuster la silhouette réelle dans l’espace libre autour des commandes.
  function cadre() {
    const mobile = petite.matches && !paysage.matches;
    const gauche = mobile || paysage.matches ? 0 : clamp(w * 0.15, 191, 225);
    const bas = mobile ? 154 : paysage.matches ? 58 : 86;
    const haut = mobile ? 78 : paysage.matches ? 58 : 85;
    const dx = gauche / 2,
      dy = (haut - bas) / 2;
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.setViewOffset(w, h, -dx, -dy, w, h);
    let [angle, elevation] = face[atelier ? 4 : etage];
    if (mobile && !atelier && etage !== 0) angle += 65;
    if (mobile && !atelier && etage === 0) {
      angle = 73;
      elevation = 51;
    }
    const dir = new V().setFromSphericalCoords(1, rad(90 - elevation), rad(angle));
    const horizontal = new V().crossVectors(camera.up, dir).normalize();
    const vertical = new V().crossVectors(dir, horizontal).normalize();
    const centre = atelier
      ? new V(-8.14, -1.56, 1.12)
      : new V(
          ...[
            [1, 0, 4],
            [-2, 1.5, 0.4],
            [-2, 0.4, 0.4],
            [-2, -1.45, 0.4],
          ][etage],
        );
    let xmin = Infinity,
      xmax = -Infinity,
      ymin = Infinity,
      ymax = -Infinity;
    for (const m of visible) {
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        if (atelier && limiteAtelier.distanceToPoint(point) < 0) continue;
        point.sub(centre);
        const x = point.dot(horizontal),
          y = point.dot(vertical);
        xmin = Math.min(xmin, x);
        xmax = Math.max(xmax, x);
        ymin = Math.min(ymin, y);
        ymax = Math.max(ymax, y);
      }
    }
    centre.addScaledVector(horizontal, (xmin + xmax) / 2).addScaledVector(vertical, (ymin + ymax) / 2);
    const largeur = (w - gauche) * (mobile ? 0.94 : 0.915);
    const hauteur = (h - haut - bas) * 0.94;
    const zoom = Math.min(largeur / (xmax - xmin), hauteur / (ymax - ymin));
    controls.minZoom = zoom * (atelier ? 0.235 : 0.52);
    controls.maxZoom = Math.max(zoom * 5, Math.min(w, h) * 0.86);
    return { centre, dir, zoom };
  }

  function position() {
    return {
      centre: controls.target.clone(),
      dir: camera.position.clone().sub(controls.target).normalize(),
      zoom: camera.zoom,
    };
  }
  function appliquer({ centre, dir, zoom }) {
    controls.target.copy(centre);
    camera.position.copy(centre).addScaledVector(dir, 77);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    controls.update();
  }
  function changer(niveau, focus = false, instant = false, retour = null) {
    const avant = position();
    atelier = focus && niveau === 3;
    survol('');
    afficher(niveau);
    const apres = cadre();
    reference = apres.zoom;
    if (retour) {
      apres.centre.fromArray(retour.centre);
      apres.dir.fromArray(retour.dir);
      apres.zoom = retour.zoom ?? apres.zoom * retour.ratio;
    }
    if (instant || immobile.matches) {
      anim = null;
      appliquer(apres);
    } else {
      anim = { avant, apres, t0: performance.now() };
    }
    raf();
  }
  let reference = 1;
  function memoriser() {
    const p = anim ? anim.apres : position();
    return { etage, atelier, centre: p.centre.toArray(), dir: p.dir.toArray(), ratio: p.zoom / reference };
  }
  // Depuis le jardin, l’escalier du cellier est caché par la maison.
  // Seuls le toit et les murs peuvent masquer son repère, pas le linge ou les branches.
  const vueCellier = new T.Raycaster(undefined, undefined, 0.005);
  const facades = lots.filter((m) => ['toit', 'cloisons'].includes(m.userData.niveau));
  function marchesMasquees(xyz) {
    vueCellier.ray.origin.set(...xyz);
    camera.getWorldDirection(vueCellier.ray.direction).negate();
    return vueCellier.intersectObjects(facades, false).length > 0;
  }
  function dessiner(temps) {
    frame = 0;
    if (anim) {
      const { avant, apres, t0 } = anim;
      const t = clamp((temps - t0) / 550, 0, 1);
      const u = t * t * (3 - 2 * t);
      const a = new T.Spherical().setFromVector3(avant.dir),
        b = new T.Spherical().setFromVector3(apres.dir);
      const delta = Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta));
      appliquer({
        centre: avant.centre.clone().lerp(apres.centre, u),
        dir: new V().setFromSphericalCoords(1, T.MathUtils.lerp(a.phi, b.phi, u), a.theta + delta * u),
        zoom: avant.zoom * Math.pow(apres.zoom / avant.zoom, u),
      });
      if (t < 1) raf();
      else anim = null;
    }
    afficherDetails();
    for (const m of meubles) if (m.detail?.visible) m.base.visible = false;
    rendre(etage);
    for (const m of meubles) if (m.detail?.visible) m.base.visible = true;
    ui.placer((xyz, id) => {
      if (id === 'escalier' && marchesMasquees(xyz)) return [-100, -100];
      point.set(...xyz).project(camera);
      return [((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2];
    });
  }
  function raf() {
    if (!frame) frame = requestAnimationFrame(dessiner);
  }
  function taille() {
    w = zone.clientWidth;
    h = zone.clientHeight;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(4e6 / (w * h))));
    renderer.setSize(w, h, false);
    changer(etage, atelier, true);
  }
  function zoom(facteur) {
    anim = null;
    camera.zoom = clamp(camera.zoom * facteur, controls.minZoom, controls.maxZoom);
    camera.updateProjectionMatrix();
    raf();
  }
  function eclairer(m, id) {
    const d = m.userData;
    if (!d.action || !m.material.emissive) return;
    if (!d.base) d.base = m.material.emissive.clone();
    if (d.action === id) m.material.emissive.set(0xd52c32).multiplyScalar(0.7);
    else m.material.emissive.copy(d.base);
  }
  function survol(id) {
    if (id === actif) return;
    for (const m of lots) eclairer(m, id);
    for (const m of pieces) eclairer(m, id);
    actif = id;
    raf();
  }
  function cible(ev) {
    souris.set((ev.clientX / w) * 2 - 1, 1 - (ev.clientY / h) * 2);
    ray.setFromCamera(souris, camera);
    // Tester le petit ensemble cliquable avant la maison entière.
    const devant = (k) =>
      k.object.userData.surface !== 'verre' && (!atelier || limiteAtelier.distanceToPoint(k.point) >= 0);
    const objet = ray.intersectObjects(cibles, false).find(devant);
    if (!objet) return '';
    ray.far = objet.distance + 0.002;
    const hit = ray.intersectObjects(visible, false).find(devant);
    ray.far = Infinity;
    return hit?.object.userData.action === objet.object.userData.action ? objet.object.userData.action : '';
  }
  let mouvement = 0;
  controls.addEventListener('change', raf);
  controls.addEventListener('start', () => {
    anim = null;
    ui.survol('');
    canvas.style.cursor = '';
  });
  canvas.addEventListener('pointerdown', (ev) => {
    cancelAnimationFrame(mouvement);
    if (!ev.isPrimary) {
      drag = null;
      return;
    }
    drag = [ev.clientX, ev.clientY];
  });
  canvas.addEventListener('pointercancel', () => {
    drag = null;
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (drag && Math.hypot(ev.clientX - drag[0], ev.clientY - drag[1]) > 5) drag = null;
    if (ev.buttons || ev.pointerType === 'touch' || anim) return;
    cancelAnimationFrame(mouvement);
    mouvement = requestAnimationFrame(() => {
      if (ev.target !== document.elementFromPoint(ev.clientX, ev.clientY)) return;
      const id = cible(ev);
      canvas.style.cursor = id ? 'pointer' : '';
      ui.survol(id, ev.clientX, ev.clientY);
    });
  });
  canvas.addEventListener('pointerleave', () => {
    cancelAnimationFrame(mouvement);
    ui.survol('');
  });
  canvas.addEventListener('pointerup', (ev) => {
    if (drag && ev.button === 0 && ev.isPrimary) {
      const id = cible(ev);
      if (id) ui.ouvrir(id);
    }
    drag = null;
  });
  controls.addEventListener('end', () => {
    canvas.style.cursor = '';
  });
  window.addEventListener('resize', taille);
  taille();
  return { changer, zoom, survol, memoriser, raf };
}
