/* Bodega en 3D para la guía de tamaños (estilo "persiana"). Usa three.js (licencia MIT, THREE-LICENSE.txt).
   Medidas en metros. Origen en el centro del piso; la puerta queda hacia +z.
   iniciar(visor, tams, opciones) devuelve { tam(i), vista(v) }. */
import * as THREE from "./three.module.min.js";

const ALTO = 2.4;
const ACENTO = 0xf2c200;

function texturaLamina() {
  // Lámina corrugada: franjas verticales con luz y sombra
  const c = document.createElement("canvas"); c.width = 64; c.height = 8;
  const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, "#a9b1ba"); gr.addColorStop(0.22, "#eef1f4"); gr.addColorStop(0.5, "#f7f8fa");
  gr.addColorStop(0.72, "#c9d0d7"); gr.addColorStop(1, "#a9b1ba");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 8);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function mat(color, extra) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.78, metalness: 0 }, extra || {})); }

const M = {
  carton: mat(0xd2a36a), cartonOsc: mat(0xbf8f57), cinta: mat(0xe7c896, { roughness: 0.5 }),
  madera: mat(0x8a5a3c, { roughness: 0.6 }), maderaOsc: mat(0x6e4529, { roughness: 0.6 }), maderaClara: mat(0xb88456, { roughness: 0.6 }),
  tela: mat(0xd5d8dc, { roughness: 0.95 }), telaOsc: mat(0xb9bdc3, { roughness: 0.95 }),
  blanco: mat(0xf3f4f5, { roughness: 0.35 }), gris: mat(0x6b7480, { roughness: 0.45, metalness: 0.4 }),
  negro: mat(0x1d2127, { roughness: 0.6 }), llanta: mat(0x202328, { roughness: 0.85 }),
  azul: mat(0x3d6fb0, { roughness: 0.35, metalness: 0.25 }), acento: mat(ACENTO, { roughness: 0.4, metalness: 0.2 }),
  colchon: mat(0xeef1f5, { roughness: 0.9 }), tapete: mat(0x9c4a3a, { roughness: 0.95 }), maleta: mat(0x2f3b4c, { roughness: 0.45 }),
  vidrio: mat(0x23272d, { roughness: 0.2, metalness: 0.3 }), metal: mat(0x9aa3ad, { roughness: 0.35, metalness: 0.6 })
};

function caja(w, h, d, m) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.castShadow = true; me.receiveShadow = true; return me;
}
function cil(r1, r2, h, m, seg) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 20), m);
  me.castShadow = true; me.receiveShadow = true; return me;
}
function tubo(a, b, r, m) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va);
  const me = cil(r, r, dir.length(), m, 10);
  me.position.copy(va).add(vb).multiplyScalar(0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return me;
}
function en(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

/* Muebles y objetos. Cada uno se apoya en y = 0 y está centrado en x/z. */
const OBJ = {
  carton(w, h, d) {
    const g = new THREE.Group(), tono = Math.random() < 0.4 ? M.cartonOsc : M.carton;
    g.add(en(caja(w, h, d, tono), 0, h / 2, 0));
    g.add(en(caja(w * 0.16, 0.004, d + 0.004, M.cinta), 0, h + 0.002, 0));
    g.add(en(caja(w * 0.16, h * 0.28, 0.004, M.cinta), 0, h - h * 0.14, d / 2 + 0.002));
    return g;
  },
  pila(n, w, h, d) {
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const c = OBJ.carton(w * (1 - i * 0.04), h, d * (1 - i * 0.04));
      c.position.y = i * h; c.rotation.y = (Math.random() - 0.5) * 0.12; g.add(c);
    }
    return g;
  },
  ropero() {
    const g = new THREE.Group(), w = 0.8, h = 1.95, d = 0.55;
    g.add(en(caja(w, h, d, M.madera), 0, h / 2, 0));
    for (const s of [-1, 1]) {
      g.add(en(caja(w / 2 - 0.03, h - 0.12, 0.012, M.maderaClara), s * w / 4, h / 2 + 0.02, d / 2 + 0.006));
      g.add(en(caja(0.015, 0.12, 0.02, M.metal), s * 0.03, h * 0.55, d / 2 + 0.02));
    }
    g.add(en(caja(w + 0.02, 0.04, d + 0.02, M.maderaOsc), 0, h, 0));
    return g;
  },
  sofa(largo) {
    const g = new THREE.Group(), d = 0.85;
    g.add(en(caja(largo, 0.22, d, M.telaOsc), 0, 0.2, 0));
    const n = largo > 1.4 ? 3 : (largo > 1 ? 2 : 1), cw = (largo - 0.3) / n;
    for (let i = 0; i < n; i++) g.add(en(caja(cw - 0.02, 0.14, d - 0.22, M.tela), -largo / 2 + 0.15 + cw / 2 + i * cw, 0.38, 0.08));
    g.add(en(caja(largo, 0.5, 0.2, M.tela), 0, 0.55, -d / 2 + 0.1));
    for (const s of [-1, 1]) g.add(en(caja(0.15, 0.34, d, M.tela), s * (largo / 2 - 0.075), 0.42, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(cil(0.025, 0.02, 0.1, M.maderaOsc), sx * (largo / 2 - 0.08), 0.05, sz * (d / 2 - 0.08)));
    return g;
  },
  bici() {
    const g = new THREE.Group(), R = 0.33, rx = -0.5, fx = 0.5, y = R;
    for (const x of [rx, fx]) {
      const llanta = new THREE.Mesh(new THREE.TorusGeometry(R, 0.028, 10, 40), M.llanta);
      llanta.position.set(x, y, 0); llanta.castShadow = true; g.add(llanta);
      const rin = new THREE.Mesh(new THREE.TorusGeometry(R - 0.035, 0.008, 6, 40), M.metal);
      rin.position.set(x, y, 0); g.add(rin);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI;
        g.add(tubo([x - Math.cos(a) * (R - 0.04), y - Math.sin(a) * (R - 0.04), 0], [x + Math.cos(a) * (R - 0.04), y + Math.sin(a) * (R - 0.04), 0], 0.003, M.metal));
      }
      const eje = en(cil(0.03, 0.03, 0.08, M.metal), x, y, 0); eje.rotation.x = Math.PI / 2; g.add(eje);
    }
    const B = [-0.06, 0.3, 0], S = [-0.2, 0.82, 0], H = [0.36, 0.84, 0], Rr = [rx, y, 0], F = [fx, y, 0];
    for (const [a, b] of [[B, S], [S, H], [H, B], [S, Rr], [B, Rr]]) g.add(tubo(a, b, 0.018, M.azul));
    g.add(tubo(H, F, 0.016, M.azul));
    g.add(tubo(S, [-0.24, 0.94, 0], 0.012, M.metal));
    g.add(en(caja(0.24, 0.05, 0.1, M.negro), -0.25, 0.96, 0));
    g.add(tubo(H, [0.33, 1.0, 0], 0.014, M.metal));
    g.add(tubo([0.33, 1.0, -0.24], [0.33, 1.0, 0.24], 0.013, M.negro));
    const plato = en(cil(0.06, 0.06, 0.02, M.metal), B[0], B[1], 0.05); plato.rotation.x = Math.PI / 2; g.add(plato);
    return g;
  },
  colchon() {
    const g = new THREE.Group(), m = caja(1.35, 1.9, 0.2, M.colchon);
    m.position.set(0, 0.95, 0); m.rotation.x = -0.1; g.add(m);
    return g;
  },
  nevera() {
    const g = new THREE.Group();
    g.add(en(caja(0.68, 1.75, 0.66, M.blanco), 0, 0.875, 0));
    g.add(en(caja(0.67, 0.008, 0.01, M.gris), 0, 1.15, 0.335));
    g.add(en(caja(0.025, 0.4, 0.04, M.metal), 0.27, 1.4, 0.35));
    g.add(en(caja(0.025, 0.3, 0.04, M.metal), 0.27, 0.85, 0.35));
    return g;
  },
  lavadora() {
    const g = new THREE.Group();
    g.add(en(caja(0.6, 0.85, 0.6, M.blanco), 0, 0.425, 0));
    const p = cil(0.19, 0.19, 0.03, M.vidrio, 32); p.rotation.x = Math.PI / 2; p.position.set(0, 0.42, 0.3); g.add(p);
    g.add(en(caja(0.58, 0.1, 0.01, M.telaOsc), 0, 0.77, 0.3));
    return g;
  },
  mesa() {
    const g = new THREE.Group(), w = 1.2, d = 0.8;
    g.add(en(caja(w, 0.04, d, M.maderaClara), 0, 0.74, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(caja(0.05, 0.72, 0.05, M.madera), sx * (w / 2 - 0.06), 0.36, sz * (d / 2 - 0.06)));
    return g;
  },
  silla() {
    const g = new THREE.Group();
    g.add(en(caja(0.42, 0.04, 0.42, M.maderaClara), 0, 0.45, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(caja(0.035, 0.45, 0.035, M.madera), sx * 0.18, 0.225, sz * 0.18));
    g.add(en(caja(0.42, 0.42, 0.035, M.maderaClara), 0, 0.7, -0.19));
    return g;
  },
  estante(largo) {
    const g = new THREE.Group(), d = 0.45, h = 1.8;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(caja(0.035, h, 0.035, M.gris), sx * (largo / 2 - 0.02), h / 2, sz * (d / 2 - 0.02)));
    for (let k = 0; k < 4; k++) {
      const yy = 0.12 + k * 0.55;
      g.add(en(caja(largo, 0.025, d, M.metal), 0, yy, 0));
      let x = -largo / 2 + 0.05;
      while (x < largo / 2 - 0.35) {
        const cw = 0.28 + Math.random() * 0.12, ch = 0.2 + Math.random() * 0.18;
        if (k < 3 && Math.random() < 0.85) { const c = OBJ.carton(cw, ch, d * 0.8); c.position.set(x + cw / 2, yy + 0.0125, 0); g.add(c); }
        x += cw + 0.04;
      }
    }
    return g;
  },
  lampara() {
    const g = new THREE.Group();
    g.add(en(cil(0.14, 0.16, 0.03, M.negro), 0, 0.015, 0));
    g.add(en(cil(0.012, 0.012, 1.45, M.negro), 0, 0.74, 0));
    g.add(en(cil(0.13, 0.2, 0.26, M.colchon, 24), 0, 1.5, 0));
    return g;
  },
  maleta() {
    const g = new THREE.Group();
    g.add(en(caja(0.42, 0.62, 0.25, M.maleta), 0, 0.33, 0));
    g.add(tubo([-0.1, 0.64, 0], [-0.1, 0.8, 0], 0.01, M.metal));
    g.add(tubo([0.1, 0.64, 0], [0.1, 0.8, 0], 0.01, M.metal));
    g.add(tubo([-0.1, 0.8, 0], [0.1, 0.8, 0], 0.015, M.negro));
    for (const s of [-1, 1]) { const r = en(cil(0.025, 0.025, 0.03, M.negro), s * 0.16, 0.025, 0); r.rotation.z = Math.PI / 2; g.add(r); }
    return g;
  },
  tabla() {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat(0x8cc3d1, { roughness: 0.3 }));
    m.scale.set(0.24, 0.92, 0.035); m.castShadow = true; m.position.set(0, 0.96, 0); m.rotation.x = -0.14; g.add(m);
    return g;
  },
  tapete() {
    const g = new THREE.Group(), t = cil(0.12, 0.12, 1.7, M.tapete, 24);
    t.rotation.z = Math.PI / 2; t.position.y = 0.12; g.add(t);
    return g;
  },
  matera() {
    const g = new THREE.Group();
    g.add(en(cil(0.17, 0.13, 0.32, M.maderaClara, 24), 0, 0.16, 0));
    const hoja = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), mat(0x5f7d55, { roughness: 0.9, flatShading: true }));
    hoja.position.y = 0.58; hoja.scale.set(1, 1.15, 1); hoja.castShadow = true; g.add(hoja);
    return g;
  }
};

/* Cómo queda llena cada bodega: [objeto, x, z, giro (rad), argumentos] */
function contenido(i) {
  const P = (n, w, h, d) => ["pila", [n, w, h, d]];
  return [
    [ // Pequeña 1,5 × 1,5
      [P(3, 0.5, 0.38, 0.45), -0.48, -0.36, 0.05], [P(2, 0.48, 0.36, 0.42), 0.48, -0.38, -0.04],
      [["tabla", []], 0.0, -0.6, 0], [["bici", []], 0.0, 0.42, 0, 0.84]
    ],
    [ // Mediana 1,5 × 3
      [["ropero", []], -0.33, -1.17, 0], [["sofa", [0.85]], 0.36, -1.0, -Math.PI / 2],
      [P(3, 0.5, 0.4, 0.45), -0.46, -0.32, 0.04], [P(2, 0.48, 0.36, 0.42), -0.46, 0.22, -0.05],
      [P(2, 0.46, 0.38, 0.42), 0.44, 0.25, 0.06], [["maleta", []], 0.45, -0.32, 0.15],
      [["bici", []], 0.0, 0.95, 0, 0.86]
    ],
    [ // Grande 3 × 3
      [["ropero", []], -1.0, -1.18, 0], [["sofa", [1.9]], 0.45, -1.02, 0], [["lampara", []], -0.35, -1.25, 0],
      [["nevera", []], -1.1, -0.38, Math.PI / 2], [["lavadora", []], -1.15, 0.36, Math.PI / 2],
      [["mesa", []], 0.25, 0.1, 0], [["silla", []], 0.25, 0.68, Math.PI], [["silla", []], 0.25, -0.48, 0],
      [["colchon", []], 1.37, 0.0, -Math.PI / 2], [P(3, 0.52, 0.4, 0.46), 1.08, 1.12, 0.05], [P(2, 0.5, 0.4, 0.44), 0.52, 1.14, -0.06],
      [["bici", []], -0.5, 1.12, 0, 1]
    ],
    [ // Extra grande 3 × 6
      [["ropero", []], -1.0, -2.7, 0], [["sofa", [1.9]], 0.45, -2.52, 0], [["lampara", []], -0.35, -2.75, 0],
      [["nevera", []], -1.1, -1.85, Math.PI / 2], [["lavadora", []], -1.15, -1.12, Math.PI / 2],
      [["mesa", []], 0.3, -1.25, Math.PI / 2], [["silla", []], -0.3, -1.25, Math.PI / 2], [["silla", []], 0.9, -1.25, -Math.PI / 2],
      [["colchon", []], 1.37, -0.2, -Math.PI / 2],
      [["estante", [1.5]], -1.18, 0.35, Math.PI / 2], [["estante", [1.5]], -1.18, 2.05, Math.PI / 2],
      [P(3, 0.52, 0.42, 0.46), 1.1, 1.0, 0.04], [P(3, 0.5, 0.42, 0.46), 1.1, 1.58, -0.05], [P(2, 0.5, 0.4, 0.44), 0.52, 1.3, 0.08],
      [P(2, 0.5, 0.4, 0.44), 1.1, 2.18, 0], [["tapete", []], 0.1, 0.55, 0.1], [["matera", []], 0.55, -0.35, 0],
      [["bici", []], 0.0, 2.6, 0, 1], [["maleta", []], -0.25, 1.75, 0.3]
    ]
  ][i];
}

export function iniciar(visor, tams, op) {
  const num = (x) => String(x).replace(".", ",");
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const lienzo = renderer.domElement; lienzo.className = "g-3d";
  visor.insertBefore(lienzo, visor.firstChild);

  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  escena.add(new THREE.HemisphereLight(0xffffff, 0xd6dbe1, 1.25));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3);
  sol.position.set(2.5, 11, 4.5); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  escena.add(sol);
  const relleno = new THREE.DirectionalLight(0xfff4e0, 0.5); relleno.position.set(-5, 4, 3); escena.add(relleno);

  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.13 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.06; suelo.receiveShadow = true; escena.add(suelo);

  const lamina = texturaLamina();
  let unidad = null, objetos = [], paredes = [], W = 1.5, D = 3;

  function construir(i) {
    if (unidad) { escena.remove(unidad); unidad.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const s = tams[i]; W = s.ancho; D = s.fondo;
    unidad = new THREE.Group(); escena.add(unidad);
    // Piso
    const piso = caja(W + 0.12, 0.06, D + 0.12, mat(0xe6e9ec, { roughness: 0.9 }));
    piso.position.y = -0.03; unidad.add(piso);
    // Paredes de lámina (se vuelven transparentes si tapan la vista)
    paredes = [];
    const pared = (ancho, nx, nz, x, z, ry) => {
      const t = lamina.clone(); t.needsUpdate = true; t.repeat.set(ancho / 0.14, 1);
      const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.2, roughness: 0.42, metalness: 0.35, transparent: true, side: THREE.DoubleSide });
      const me = new THREE.Mesh(new THREE.BoxGeometry(ancho, ALTO, 0.025), m);
      me.position.set(x, ALTO / 2, z); me.rotation.y = ry; me.castShadow = true; me.receiveShadow = true;
      me.userData.n = new THREE.Vector3(nx, 0, nz); unidad.add(me); paredes.push(me);
    };
    pared(W, 0, -1, 0, -D / 2, 0);
    pared(D, -1, 0, -W / 2, 0, Math.PI / 2);
    pared(D, 1, 0, W / 2, 0, Math.PI / 2);
    // Marco de la puerta, rieles de arriba y la persiana enrollada
    const marco = mat(0x7b848f, { roughness: 0.4, metalness: 0.5 }), g = 0.07;
    for (const sx of [-1, 1]) unidad.add(en(caja(g, ALTO + 0.04, g, marco), sx * (W / 2), ALTO / 2, D / 2));
    unidad.add(en(caja(W + g, g, g, marco), 0, ALTO, D / 2));
    unidad.add(en(caja(W + g, g * 0.7, g * 0.7, marco), 0, ALTO, -D / 2));
    for (const sx of [-1, 1]) unidad.add(en(caja(g * 0.7, g * 0.7, D, marco), sx * (W / 2), ALTO, 0));
    const rollo = cil(0.13, 0.13, W - 0.04, M.acento, 32); rollo.rotation.z = Math.PI / 2; rollo.position.set(0, ALTO - 0.16, D / 2 - 0.12); unidad.add(rollo);
    unidad.add(en(caja(W - 0.04, 0.3, 0.02, mat(0xd9a900, { roughness: 0.5 })), 0, ALTO - 0.15, D / 2 - 0.25));
    // Contenido
    objetos = [];
    let vol = 0;
    for (const [[tipo, args], x, z, ry, esc] of contenido(i)) {
      const o = OBJ[tipo](...args);
      o.position.set(x, 0, z); o.rotation.y = ry || 0; if (esc) o.scale.setScalar(esc);
      unidad.add(o);
      const bb = new THREE.Box3().setFromObject(o), t = bb.getSize(new THREE.Vector3());
      vol += t.x * t.y * t.z * (tipo === "bici" ? 0.35 : tipo === "estante" || tipo === "mesa" || tipo === "silla" ? 0.6 : 0.9);
      o.userData.y0 = 0; objetos.push(o);
    }
    // Entrada: cada objeto cae en su sitio, uno tras otro
    const t0 = performance.now();
    objetos.forEach((o, k) => { o.userData.t = t0 + 120 + k * 70; if (!quieto) { o.position.y = 1.2; o.scale.multiplyScalar(0.001); } o.userData.esc = o.scale.x / (quieto ? 1 : 0.001); });
    const pct = Math.max(5, Math.round((vol / (W * D * ALTO)) * 100));
    if (op.uso) op.uso.textContent = "Ocupa cerca del " + pct + " % del volumen";
    if (op.ancho) op.ancho.textContent = num(W) + " m de ancho";
    if (op.fondo) op.fondo.textContent = num(D) + " m de fondo";
    distMeta = encuadre();
    animando = performance.now() + 2000;
  }

  // Cámara en órbita alrededor del centro de la bodega
  const VISTAS = [[0.5, 1.12], [0.0001, 0.05], [0.0, 1.38]];
  let th = VISTAS[0][0], ph = VISTAS[0][1], thM = th, phM = ph, dist = 9, distMeta = 9, animando = 0;
  function encuadre() {
    const r = 0.5 * Math.sqrt(W * W + D * D + ALTO * ALTO) + 0.25, asp = cam.aspect || 1;
    const fv = (cam.fov * Math.PI) / 180, fh = 2 * Math.atan(Math.tan(fv / 2) * asp);
    return r / Math.sin(Math.min(fv, fh) / 2) * 1.02;
  }
  function tamCanvas() {
    const r = visor.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    lienzo.style.width = r.width + "px"; lienzo.style.height = r.height + "px";
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    distMeta = encuadre(); animando = performance.now() + 600;
  }

  const objetivo = new THREE.Vector3(0, ALTO * 0.38, 0), tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  const etiquetas = [[op.alto, () => tmp.set(-W / 2, ALTO + 0.05, -D / 2)], [op.fondo, () => tmp.set(W / 2 + 0.05, 0.05, D * 0.12)], [op.ancho, () => tmp.set(W * 0.2, 0.05, D / 2 + 0.05)]];
  function cuadro(ahora) {
    const k = quieto ? 1 : 0.12;
    th += (thM - th) * k; ph += (phM - ph) * k; dist += (distMeta - dist) * k;
    cam.position.set(objetivo.x + dist * Math.sin(ph) * Math.sin(th), objetivo.y + dist * Math.cos(ph), objetivo.z + dist * Math.sin(ph) * Math.cos(th));
    cam.lookAt(objetivo);
    // Paredes que quedan entre la cámara y el contenido: casi transparentes
    camDir.copy(cam.position).sub(objetivo).setY(0).normalize();
    for (const p of paredes) {
      const meta = p.userData.n.dot(camDir) > 0.15 && ph > 0.2 ? 0.08 : 1;
      p.material.opacity += (meta - p.material.opacity) * (quieto ? 1 : 0.15);
      p.material.depthWrite = p.material.opacity > 0.9;
    }
    for (const o of objetos) {
      const u = Math.min(1, Math.max(0, (ahora - o.userData.t) / 520));
      if (u <= 0 || quieto) continue;
      const e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); // sale con un pequeño rebote
      o.position.y = (1 - u) * (1 - u) * 1.2;
      o.scale.setScalar(o.userData.esc * Math.max(0.001, Math.min(1.08, e)));
    }
    renderer.render(escena, cam);
    if (!visor.classList.contains("gl")) visor.classList.add("gl");
    const r = lienzo.clientWidth, h = lienzo.clientHeight;
    for (const [el, punto] of etiquetas) {
      if (!el) continue;
      const v = punto().applyMatrix4(unidad.matrixWorld).project(cam);
      const x = Math.max(70, Math.min(r - 70, (v.x * 0.5 + 0.5) * r)), y = Math.max(60, Math.min(h - 80, (-v.y * 0.5 + 0.5) * h));
      el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%)";
      el.style.opacity = ph < 0.2 && el === op.alto ? "0" : "1";
    }
  }

  let visible = false, arr = null;
  function bucle(ahora) {
    if (!visible) return;
    if (arr || ahora < animando || Math.abs(thM - th) > 0.0005 || Math.abs(phM - ph) > 0.0005 || Math.abs(distMeta - dist) > 0.001) cuadro(ahora);
    requestAnimationFrame(bucle);
  }
  new IntersectionObserver((e) => {
    const antes = visible; visible = e[0].isIntersecting;
    if (visible && !antes) { animando = Math.max(animando, performance.now() + 300); requestAnimationFrame(bucle); }
  }, { rootMargin: "100px" }).observe(visor);
  new ResizeObserver(tamCanvas).observe(visor);

  // Arrastrar para girar
  lienzo.addEventListener("pointerdown", (e) => { arr = { x: e.clientX, y: e.clientY, th: thM, ph: phM }; lienzo.setPointerCapture(e.pointerId); visor.classList.add("arrastra"); });
  lienzo.addEventListener("pointermove", (e) => {
    if (!arr) return;
    thM = arr.th - (e.clientX - arr.x) * 0.008;
    phM = Math.max(0.05, Math.min(1.42, arr.ph - (e.clientY - arr.y) * 0.006));
    animando = performance.now() + 400;
  });
  const soltar = () => { arr = null; visor.classList.remove("arrastra"); };
  lienzo.addEventListener("pointerup", soltar); lienzo.addEventListener("pointercancel", soltar);

  tamCanvas();
  return {
    tam(i) { construir(i); },
    vista(v) {
      // Gira por el camino corto hacia la vista escogida
      let t = VISTAS[v][0]; while (t - thM > Math.PI) t -= 2 * Math.PI; while (thM - t > Math.PI) t += 2 * Math.PI;
      thM = t; phM = VISTAS[v][1]; animando = performance.now() + 1500;
    }
  };
}
