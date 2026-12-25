/* ============ CONFIGURAÇÃO ============ */
const CONFIG = {
  // Link de pagamento usado nos botões de compra.
  checkout: "https://pay.wiapy.com/8HoEJsjBb_z",
  // Preço enviado ao Pixel. Se mudar o preço na página, mude aqui também.
  preco: 14.9,
};

/* ---------- Links de pagamento ----------
   O clique avisa o Pixel (InitiateCheckout) e só então abre o checkout. */
let saindo = false;
window.addEventListener("pageshow", () => (saindo = false));

function irParaCheckout(e) {
  if (saindo) return e.preventDefault(); // clique repetido
  if (typeof fbq !== "function") return; // sem Pixel, segue o link normal
  fbq("track", "InitiateCheckout", {
    value: CONFIG.preco,
    currency: "BRL",
    content_name: "Profissão Chaveiro",
    num_items: 1,
  });
  if (e.ctrlKey || e.metaKey || e.shiftKey) return; // abriu em outra aba
  e.preventDefault();
  saindo = true;
  // Tempo curto para o aviso sair antes de trocar de página.
  setTimeout(() => (location.href = CONFIG.checkout), 300);
}

document.querySelectorAll("[data-checkout]").forEach((a) => {
  if (CONFIG.checkout) {
    a.href = CONFIG.checkout;
    a.addEventListener("click", irParaCheckout);
    return;
  }
  a.addEventListener("click", (e) => {
    e.preventDefault();
    if (a.nextElementSibling?.classList.contains("pay-note")) return;
    const note = document.createElement("p");
    note.className = "pay-note";
    note.setAttribute("role", "status");
    note.textContent = "O pagamento ainda não foi liberado. Volte em breve.";
    a.after(note);
  });
});

/* ---------- Espaços de imagem ----------
   Cada .slot procura img/<nome>.webp, depois .png e .jpg.
   Se nenhum existir, aparece o aviso com o nome e o tamanho da imagem. */
const ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 17 5-4.5 3.5 3L16 12l4.5 4.5"/></svg>';

function showEmpty(slot) {
  // Depoimento que ainda não existe não aparece para o visitante.
  if (slot.closest("[data-auto]")) return slot.closest("li").remove();
  const n = slot.dataset.img.split("-")[0];
  const ph = document.createElement("div");
  ph.className = "slot-ph";
  ph.innerHTML = `${ICON}<b>Imagem ${n}</b><span></span><small>${slot.dataset.img} · ${slot.dataset.size} px</small>`;
  ph.querySelector("span").textContent = slot.dataset.label;
  slot.append(ph);
}

function loadSlot(slot) {
  const exts = ["webp", "png", "jpg"];
  const next = () => {
    const ext = exts.shift();
    if (!ext) return showEmpty(slot);
    const img = new Image();
    img.alt = slot.dataset.alt || "";
    img.decoding = "async";
    img.onload = () => {
      slot.append(img);
      slot.classList.add("ok");
      const auto = slot.closest("[data-auto][hidden]");
      if (auto) {
        // O primeiro depoimento existe: mostra a seção e procura os outros.
        auto.hidden = false;
        auto.querySelectorAll(".slot:not(.ok)").forEach(loadSlot);
      }
    };
    img.onerror = next;
    img.src = `img/${slot.dataset.img}.${ext}`;
  };
  next();
}

const slots = [...document.querySelectorAll(".slot")];
const slotIO = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting || en.target.dataset.pedida) return;
      // Na galeria que arrasta para o lado, carrega todas as fotos juntas.
      const galeria = en.target.closest(".places");
      (galeria ? galeria.querySelectorAll(".slot") : [en.target]).forEach((s) => {
        s.dataset.pedida = "1";
        slotIO.unobserve(s);
        loadSlot(s);
      });
    }),
  { rootMargin: "900px" }
);
slots.forEach((s) => {
  const auto = s.closest("[data-auto]");
  // Depoimentos: procura só o primeiro. Os outros vêm depois, se ele existir.
  if (auto) return s === auto.querySelector(".slot") && loadSlot(s);
  // O topo carrega na hora. Aba fechada também, porque não entra na tela.
  s.closest(".hero, [hidden]") ? loadSlot(s) : slotIO.observe(s);
});

/* ---------- Comparador ---------- */
const ba = document.querySelector(".ba");
ba.querySelector("input").addEventListener("input", (e) =>
  ba.style.setProperty("--x", `${e.target.value}%`)
);

/* ---------- Abas ---------- */
const tabs = [...document.querySelectorAll("[role=tab]")];
function openTab(tab, focus) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => openTab(t));
  t.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) openTab(tabs[(i + step + tabs.length) % tabs.length], true);
  });
});

/* ---------- Consulta rápida (demonstração) ---------- */
const ANSWERS = [
  [
    "Teste com a chave reserva. Se ela gira, o problema é a cópia gasta, não a fechadura.",
    "Teste com a porta aberta. Se girar, a porta está desalinhada com o batente.",
    "Só depois disso pense em trocar o cilindro.",
  ],
  [
    "Não empurre o pedaço com outra chave. Ele entra mais fundo.",
    "Veja se a ponta ficou para fora e se o cilindro está na posição de retirar a chave.",
    "Guarde as duas partes. Juntas, elas servem de modelo para a chave nova.",
  ],
  [
    "Se a chave ainda liga o carro, o chip está bom. O defeito é só no controle.",
    "Troque a bateria primeiro, pelo mesmo modelo gravado nela.",
    "Não resolveu? Abra a carcaça e confira os botões e os contatos da bateria.",
  ],
];
const askBtns = [...document.querySelectorAll(".ask button")];
const answerList = document.querySelector("[data-answer]");
askBtns.forEach((b, i) =>
  b.addEventListener("click", () => {
    askBtns.forEach((x) => x.setAttribute("aria-pressed", x === b));
    answerList.replaceChildren(
      ...ANSWERS[i].map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      })
    );
  })
);

/* ---------- Módulos no celular ---------- */
document.querySelector(".more").addEventListener("click", () =>
  document.querySelector(".mods").classList.add("all")
);

/* ---------- Conta de serviços ---------- */
const qtd = document.getElementById("qtd");
const valor = document.getElementById("valor");
const brl = (n) => `R$ ${n.toLocaleString("pt-BR")}`;
function calc() {
  [qtd, valor].forEach((r) =>
    r.style.setProperty("--p", `${((r.value - r.min) / (r.max - r.min)) * 100}%`)
  );
  document.getElementById("qtd-v").textContent = qtd.value;
  document.getElementById("valor-v").textContent = brl(+valor.value);
  document.getElementById("total").textContent = brl(qtd.value * valor.value * 4);
}
[qtd, valor].forEach((r) => r.addEventListener("input", calc));
calc();

/* ---------- Botão fixo no celular ----------
   Aparece depois do topo e some quando outro botão já está na tela. */
const sticky = document.querySelector(".sticky");
const seen = new Set();
const stickyIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
  sticky.classList.toggle("on", seen.size === 0);
});
document.querySelectorAll(".hero, #oferta, main .btn").forEach((el) => stickyIO.observe(el));
