/* Chave de latão entre o topo e a seção "Veja por dentro".
   Gira devagar o tempo todo. Rolar a página para baixo acelera o giro. */

const INCLINACAO = 50; // graus: 0 = chave em pé, 90 = chave deitada
const GIRO = 0.65; // velocidade normal, em radianos por segundo (uma volta em 10 s)
const GIRO_MAXIMO = 12; // velocidade no auge da rolagem
const FORCA = 0.01; // quanto cada pixel por segundo de rolagem soma ao giro
const ANGULO_INICIAL = -0.5; // o mesmo da imagem de reserva, img/20-chave-3d.webp

const MODELO = new URL("../modelos/chave.glb", import.meta.url).href;

/* Estúdio que o metal reflete. A luz muda conforme o ângulo do giro: claro de
   frente, faixas fortes dos lados. É isso que faz o brilho correr pela chave. */
export function ambiente(THREE) {
  const i = THREE.MathUtils.degToRad(INCLINACAO);
  const eixo = new THREE.Vector3(-Math.sin(i), Math.cos(i), 0);
  const lado = new THREE.Vector3(Math.cos(i), Math.sin(i), 0);
  // Faixa de luz com miolo cheio e borda definida, como um painel de estúdio.
  const faixa = (x, centro, largura) => Math.exp(-(((x - centro) / largura) ** 4));

  const esfera = new THREE.SphereGeometry(10, 96, 64);
  const pos = esfera.attributes.position;
  const cores = new Float32Array(pos.count * 3);
  const d = new THREE.Vector3();
  for (let k = 0; k < pos.count; k++) {
    d.fromBufferAttribute(pos, k).normalize();
    const f = Math.atan2(d.dot(lado), d.z); // 0 = frente, ±π = fundo
    const q = d.dot(eixo);
    const quente =
      0.2 + 0.75 * faixa(f, 0.05, 0.62) + 6 * faixa(f, 1.15, 0.14) + 0.7 * faixa(f, 1.75, 0.3) + 1.3 * faixa(f, 2.5, 0.22) + 0.35 * faixa(Math.abs(f), Math.PI, 0.5) +
      1.7 * faixa(q + f * 0.55, 0.1, 0.085) * faixa(f, 0, 0.95); // reflexo diagonal na face
    const frio = 3.4 * faixa(f, -1.2, 0.16) + 0.55 * faixa(f, -1.8, 0.35) + 1.1 * faixa(f, -2.5, 0.2);
    const luz = 0.75 + 0.75 * q;
    cores[k * 3] = (quente + frio * 0.86) * luz;
    // De perfil, o metal reflete o fundo sem dourar. Por isso o fundo já é dourado.
    const fundo = faixa(Math.abs(f), Math.PI, 1.25);
    cores[k * 3 + 1] = (quente * 0.96 + frio * 0.95) * luz * (1 - 0.3 * fundo);
    cores[k * 3 + 2] = (quente * 0.88 + frio) * luz * (1 - 0.68 * fundo);
  }
  esfera.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  const sala = new THREE.Scene();
  sala.add(new THREE.Mesh(esfera, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  return sala;
}

/* Riscos finos de metal escovado. É um mapa de relevo: some sozinho quando a
   chave aparece pequena, em vez de virar serrilhado. */
function escovado(THREE) {
  const n = 256;
  const altura = new Float32Array(n * n);
  let semente = 7;
  const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 1500; k++) {
    const x = Math.floor(acaso() * n);
    const y = Math.floor(acaso() * n);
    const comprimento = 20 + acaso() * 120;
    const fundo = acaso() - 0.5;
    for (let j = 0; j < comprimento; j++) altura[y * n + ((x + j) % n)] += fundo;
  }
  const dados = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const k = y * n + x;
      const inclina = altura[((y + 1) % n) * n + x] - altura[k];
      dados.set([128, 128 + Math.max(-60, Math.min(60, inclina * 34)), 250, 255], k * 4);
    }
  }
  const t = new THREE.DataTexture(dados, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export default async function ({ THREE, cena, camera, renderer }) {
  const { scene: chave } = await new THREE.GLTFLoader().loadAsync(MODELO);
  const riscos = escovado(THREE);
  chave.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) uv.set([p.getX(k), p.getY(k)], k * 2);
    o.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const canaleta = o.material.name === "canaleta";
    o.material = new THREE.MeshStandardMaterial({
      color: canaleta ? 0x7a4715 : 0xffab48,
      metalness: 1,
      roughness: canaleta ? 0.42 : 0.22,
      normalMap: canaleta ? null : riscos,
      normalScale: new THREE.Vector2(0.55, 0.55),
    });
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const i = THREE.MathUtils.degToRad(INCLINACAO);
  const eixo = new THREE.Group();
  eixo.rotation.z = i;
  eixo.add(chave);
  cena.add(eixo);

  // Espaço que a chave ocupa em uma volta inteira, já inclinada.
  const lim = { x0: 0, x1: 0, y0: 0, y1: 0 };
  chave.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  chave.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position;
    const escala = o.getWorldScale(v).x;
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k).multiplyScalar(escala);
      const r = Math.hypot(v.x, v.z);
      lim.x0 = Math.min(lim.x0, -v.y * Math.sin(i) - r * Math.cos(i));
      lim.x1 = Math.max(lim.x1, -v.y * Math.sin(i) + r * Math.cos(i));
      lim.y0 = Math.min(lim.y0, v.y * Math.cos(i) - r * Math.sin(i));
      lim.y1 = Math.max(lim.y1, v.y * Math.cos(i) + r * Math.sin(i));
    }
  });
  eixo.position.set(-(lim.x0 + lim.x1) / 2, -(lim.y0 + lim.y1) / 2, 0);

  camera.fov = 26;
  let giro = 0; // sai do repouso
  let angulo = ANGULO_INICIAL;
  let topo = scrollY;

  return {
    ajustar(w, h) {
      // Afasta a câmera até a volta inteira caber no quadro, com uma folga.
      const meia = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const altura = Math.max(lim.y1 - lim.y0, (lim.x1 - lim.x0) / (w / h));
      camera.position.z = (altura * 1.03) / 2 / meia + 0.4;
    },
    animar({ passo }) {
      // passo 0: primeiro quadro depois de uma pausa. Não conta como rolagem.
      const descida = passo ? Math.max(0, scrollY - topo) / passo : 0;
      topo = scrollY;
      const alvo = Math.min(GIRO + descida * FORCA, GIRO_MAXIMO);
      // Acelera rápido e volta ao normal devagar, como algo pesado girando.
      giro += (alvo - giro) * (1 - Math.exp(-passo * (alvo > giro ? 9 : 1.2)));
      angulo = (angulo + giro * passo) % (Math.PI * 2);
      chave.rotation.y = angulo;
    },
  };
}
