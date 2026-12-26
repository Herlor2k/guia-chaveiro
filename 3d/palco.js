/* ============ PALCO 3D ============
   Monta uma cena do Three.js em cada elemento com data-cena="nome".
   A cena fica em 3d/cenas/nome.js (use exemplo.js como modelo).

   O que estiver dentro do elemento é a imagem de reserva. Ela aparece até a
   cena ficar pronta e continua lá se o aparelho não abrir 3D. */

const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

function abre3d() {
  if (navigator.connection?.saveData) return false; // modo de economia de dados
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

async function montar(el) {
  const [THREE, modulo] = await Promise.all([
    import("./three.min.js"),
    import(`./cenas/${el.dataset.cena}.js`),
  ]);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 6;

  // Luz de estúdio. Sem ela, metal fica preto.
  function iluminar() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    cena.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  iluminar();

  const obra = (await modulo.default({ THREE, cena, camera, renderer, el })) || {};

  let tempo = 0;
  let antes = 0;
  function desenhar(agora = 0) {
    // Depois de uma pausa, a animação continua de onde parou.
    const passo = antes && agora ? Math.min((agora - antes) / 1000, 0.05) : 0;
    antes = agora;
    tempo += passo;
    const r = el.getBoundingClientRect();
    // 0 quando o elemento entra por baixo da tela, 1 quando sai por cima.
    const rolagem = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    obra.animar?.({ tempo, passo, rolagem });
    renderer.render(cena, camera);
  }

  function ajustar() {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    obra.ajustar?.(w, h);
    camera.updateProjectionMatrix();
    desenhar(antes);
  }

  const tela = renderer.domElement;
  tela.setAttribute("aria-hidden", "true");
  // O celular pode desligar o 3D para poupar memória. A reserva volta nesse tempo.
  tela.addEventListener("webglcontextlost", () => el.classList.remove("cena-ok"));
  tela.addEventListener("webglcontextrestored", () => {
    iluminar();
    ajustar();
    el.classList.add("cena-ok");
  });

  ajustar();
  el.append(tela);
  el.classList.add("cena-ok");
  new ResizeObserver(ajustar).observe(el);

  // Quem pede menos movimento vê a cena parada.
  if (poucoMovimento) return;
  // Fora da tela, a animação pausa para não gastar bateria.
  new IntersectionObserver(([en]) => {
    antes = 0;
    renderer.setAnimationLoop(en.isIntersecting ? desenhar : null);
  }).observe(el);
}

function iniciar() {
  if (!abre3d()) return;
  const io = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        montar(en.target).catch((erro) => console.warn("Cena 3D não abriu:", erro));
      }),
    { rootMargin: "600px" }
  );
  document.querySelectorAll("[data-cena]").forEach((el) => io.observe(el));
}

// O 3D só começa depois que a página inteira carregou.
document.readyState === "complete" ? iniciar() : addEventListener("load", iniciar, { once: true });
