export function makeSteps(T, closeUp = false) {
  const base = new T.Group(),
    stairs = new T.Group();
  stairs.name = 'obj_escalier';
  base.add(stairs);
  const unit = 0.001;
  // Dimensions en mm. Les patins circulaires suivent la réalisation photographiée.
  const metal = (color, specular = 0x9ca5af, shininess = 34) =>
    new T.MeshPhongMaterial({ color, specular, shininess, emissive: closeUp ? 0x000000 : 0x151719 });
  const steel = metal(0x747e85),
    edges = metal(0xbdc7cb),
    feet = metal(0x505961),
    thread = metal(0xb9c0c6);
  const surface = document.createElement('canvas');
  surface.width = surface.height = 256;
  const g = surface.getContext('2d');
  g.fillStyle = '#a1acb4';
  g.fillRect(0, 0, 256, 256);
  for (let y = 64; y < 256; y += 128)
    for (let x = 64; x < 256; x += 128) {
      g.save();
      g.translate(x, y);
      g.rotate(x === y ? Math.PI / 4 : -Math.PI / 4);
      for (let i = -2; i <= 2; i++) {
        const a = i * 20,
          gr = g.createLinearGradient(a - 7, 0, a + 7, 0);
        gr.addColorStop(0, '#4a5057');
        gr.addColorStop(0.32, '#626b71');
        gr.addColorStop(0.61, '#f9fafa');
        gr.addColorStop(1, '#bcc6cc');
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(a, 0, 7, 44, 0, 0, 2 * Math.PI);
        g.fill();
      }
      g.restore();
    }
  const tread = new T.CanvasTexture(surface);
  tread.colorSpace = T.SRGBColorSpace;
  tread.wrapS = tread.wrapT = T.RepeatWrapping;
  tread.repeat.set(10, 3.8);
  tread.anisotropy = 4;
  const plate = metal(0xffffff, 0x848994, 21);
  plate.map = tread;
  const put = (shape, mat, x, y, z) => {
    const o = new T.Mesh(shape, mat);
    o.position.set(x * unit, y * unit, z * unit);
    stairs.add(o);
    return o;
  };
  const box = (x, y, z, w, h, d, m) => put(new T.BoxGeometry(w * unit, h * unit, d * unit), m, x, y, z);
  const round = (x, y, z, r, h, m, n = 24) =>
    put(new T.CylinderGeometry(r * unit, r * unit, h * unit, n), m, x, y, z);
  for (const [z, h] of [
    [149, 207],
    [-149, 347],
  ]) {
    box(0, h - 3, z, 820, 6, 310, [edges, edges, plate, steel, edges, edges]);
    for (const s of [-1, 1]) {
      box(0, h - 21, z + s * 148.5, 800, 30, 3, steel);
      box(0, h - 7.5, z + s * 135, 800, 3, 30, edges);
      box(s * 398.5, h - 21, z, 3, 30, 294, steel);
      box(s * 385, h - 7.5, z, 30, 3, 240, edges);
      const x = s * 384,
        p = z + 131;
      box(x, (h - 36 + 28) / 2, p, 25, h - 36 - 28, 25, steel);
      round(x, 6, p, 25, 12, feet);
      round(x, 12, p, 23, 2, edges);
      round(x, 20, p, 4, 16, thread, 12);
      round(x, 23, p, 7.5, 6.5, steel, 6);
    }
  }
  // Ombre de contact sur le sol, indépendante du maillage cliquable.
  const cv = document.createElement('canvas');
  cv.width = 480;
  cv.height = 400;
  const s = cv.getContext('2d');
  s.fillStyle = '#000';
  s.filter = 'blur(19px)';
  s.globalAlpha = 0.42;
  s.fillRect(78, 84, 334, 240);
  s.globalAlpha = 0.85;
  s.filter = 'blur(5px)';
  for (const x of [86, 394])
    for (const y of [187, 312]) {
      s.beginPath();
      s.ellipse(x, y, 15, 12, 0, 0, Math.PI * 2);
      s.fill();
    }
  const floor = new T.Mesh(
    new T.PlaneGeometry(1.2, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(cv),
      transparent: true,
      opacity: 0.81,
      depthWrite: false,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.0006;
  base.add(floor);
  return base;
}
