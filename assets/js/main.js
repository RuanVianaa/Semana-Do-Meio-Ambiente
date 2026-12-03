import * as prismic from "https://esm.sh/@prismicio/client@7";
const REPOSITORY = "semana-meio-ambiente-if";
const LINK_INSCRICAO = "";
const FUSO = "America/Sao_Paulo";

const client = prismic.createClient(REPOSITORY);
const container = document.getElementById("cards-container");
const hero = document.querySelector(".hero");

const prefereMenosMovimento = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const temMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function formatarData(data) {
  const dia = data.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    timeZone: FUSO,
  });
  const hora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: FUSO,
  });
  return `${dia} · ${hora}`;
}

function criarCard(doc) {
  const { titulo, inicio, descricao, local } = doc.data;

  const card = document.createElement("article");
  card.className = "card";

  const badge = document.createElement("span");
  badge.className = "data-badge";
  const data = prismic.asDate(inicio);
  badge.textContent = data ? formatarData(data) : "Data a definir";

  const h3 = document.createElement("h3");
  h3.textContent = titulo || "Sem título";

  const p = document.createElement("p");
  p.textContent = [descricao, local].filter(Boolean).join(" · ");

  card.append(badge, h3, p);
  return card;
}

function mostrarMensagem(texto) {
  const p = document.createElement("p");
  p.className = "loading-text";
  p.textContent = texto;
  container.replaceChildren(p);
}

function mostrarErro() {
  const p = document.createElement("p");
  p.className = "loading-text";
  p.textContent = "Não foi possível carregar a programação.";

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-primary";
  botao.textContent = "Tentar de novo";
  botao.addEventListener("click", () => {
    mostrarMensagem("Carregando programação...");
    carregarProgramacao();
  });

  container.replaceChildren(p, botao);
}

async function carregarProgramacao() {
  try {
    const atividades = await client.getAllByType("atividade", {
      orderings: { field: "my.atividade.inicio", direction: "asc" },
    });

    if (atividades.length === 0) {
      mostrarMensagem("Programação em breve.");
      return;
    }

    container.replaceChildren(...atividades.map(criarCard));
  } catch (erro) {
    console.error("Erro ao carregar programação:", erro);
    mostrarErro();
  }
}

if (container) {
  container.setAttribute("aria-live", "polite");
  carregarProgramacao();
}


function configurarVideo() {
  const video = hero?.querySelector(".hero-video");
  if (!video) return;


  if (prefereMenosMovimento) {
    video.pause();
    return;
  }

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "hero-pause";

  function atualizar() {
    const tocando = !video.paused;
    botao.textContent = tocando ? "Pausar vídeo" : "Reproduzir vídeo";
    botao.setAttribute(
      "aria-label",
      tocando ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo",
    );
  }

  botao.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });

  video.addEventListener("play", atualizar);
  video.addEventListener("pause", atualizar);

  hero.append(botao);
  atualizar();
}

configurarVideo();



if (hero && temMouse && !prefereMenosMovimento) {
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
    hero.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}


function configurarInscricao() {
  if (!LINK_INSCRICAO) return;

  const botao = document.querySelector(".hero-buttons .btn-secondary");
  if (!botao) return;

  botao.href = LINK_INSCRICAO;
  botao.target = "_blank";
  botao.rel = "noopener";
}

configurarInscricao();

function configurarMenuAtivo() {
  if (!("IntersectionObserver" in window)) return;

  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const linkPorSecao = new Map();

  links.forEach((link) => {
    const secao = document.querySelector(link.getAttribute("href"));
    if (secao) linkPorSecao.set(secao, link);
  });

  if (linkPorSecao.size === 0) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;

        links.forEach((l) => l.removeAttribute("aria-current"));


        const link = linkPorSecao.get(entrada.target);
        if (link) link.setAttribute("aria-current", "location");
      });
    },

    { rootMargin: "-45% 0px -50% 0px" },
  );

  document.querySelectorAll("section[id]").forEach((secao) => {
    observador.observe(secao);
  });
}

configurarMenuAtivo();

// Faixa de patrocinadores: botão de pausar
function configurarFaixa() {
  const faixa = document.querySelector(".patrocinadores-faixa");
  const trilha = faixa?.querySelector(".faixa-track");
  if (!trilha) return;

  // Com "menos movimento", o CSS já deixa a faixa parada
  if (prefereMenosMovimento) return;

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "faixa-pause";
  botao.textContent = "Pausar";
  botao.setAttribute("aria-label", "Pausar faixa de patrocinadores");
  botao.setAttribute("aria-pressed", "false");

  botao.addEventListener("click", () => {
    const pausada = trilha.classList.toggle("pausada");
    botao.textContent = pausada ? "Continuar" : "Pausar";
    botao.setAttribute(
      "aria-label",
      pausada
        ? "Continuar faixa de patrocinadores"
        : "Pausar faixa de patrocinadores",
    );
    botao.setAttribute("aria-pressed", String(pausada));
  });

  faixa.append(botao);
}

configurarFaixa();


// Galeria: ampliar foto

function configurarGaleria() {
  const modal = document.getElementById("galeria-modal");
  const itens = document.querySelectorAll(".galeria-item");
  if (!modal || itens.length === 0) return;

  const imagem = modal.querySelector("img");
  const fechar = modal.querySelector(".galeria-fechar");

  itens.forEach((item) => {
    item.addEventListener("click", () => {
      const miniatura = item.querySelector("img");
      imagem.src = miniatura.currentSrc || miniatura.src;
      imagem.alt = miniatura.alt;
      modal.showModal();
    });
  });

  fechar.addEventListener("click", () => modal.close());

  // Clicar fora da foto também fecha (Esc fecha sozinho)
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
}

configurarGaleria();

// ==========================================
// MAPA DO CAMPUS (estilo mapa de festival)
// ==========================================

const LOCAIS_CAMPUS = [
  {
    id: "portaria",
    nome: "Entrada do campus",
    x: 57.1,
    y: 19.6,
    descricao: "Portaria e acesso pela Rodovia Machado - Paraguaçu.",
  },
  {
    id: "auditorio",
    nome: "Auditório",
    x: 47.4,
    y: 60.5,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "nucleo-alimentos",
    nome: "Núcleo de Alimentos",
    x: 51.9,
    y: 53.7,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "ifemac",
    nome: "IFEMAC Jr",
    x: 45.1,
    y: 43.6,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "espaco-maker",
    nome: "Espaço Maker",
    x: 31.7,
    y: 48.3,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "coetagri",
    nome: "Coetagri",
    x: 36.6,
    y: 70.3,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "fadema",
    nome: "FADEMA",
    x: 56.1,
    y: 81.4,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "gepes",
    nome: "GEPES",
    x: 12.3,
    y: 26.7,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
  {
    id: "gena",
    nome: "GENA",
    x: 14.4,
    y: 33.3,
    descricao: "Atividades deste local serão divulgadas em breve.",
  },
];

function configurarMapaCampus() {
  const imagem = document.getElementById("mapa-imagem");
  const legenda = document.getElementById("mapa-legenda");
  const detalhes = document.getElementById("mapa-detalhes");
  if (!imagem || !legenda || !detalhes) return;

  const pins = new Map();
  const botoes = new Map();

  function selecionar(id) {
    const local = LOCAIS_CAMPUS.find((l) => l.id === id);
    if (!local) return;

    pins.forEach((pin, chave) => pin.classList.toggle("ativo", chave === id));
    botoes.forEach((botao, chave) =>
      botao.setAttribute("aria-pressed", String(chave === id)),
    );

    const titulo = document.createElement("h3");
    titulo.textContent = local.nome;

    const texto = document.createElement("p");
    texto.textContent = local.descricao;

    detalhes.replaceChildren(titulo, texto);
  }

  LOCAIS_CAMPUS.forEach((local, indice) => {
    const numero = indice + 1;

    // Pin sobre a imagem (para mouse e toque). Teclado e leitores de tela
    // usam a lista abaixo, por isso o pin fica fora da ordem de tabulação.
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "mapa-pin";
    pin.textContent = numero;
    pin.style.left = `${local.x}%`;
    pin.style.top = `${local.y}%`;
    pin.tabIndex = -1;
    pin.setAttribute("aria-hidden", "true");
    pin.addEventListener("click", () => selecionar(local.id));
    imagem.append(pin);
    pins.set(local.id, pin);

    // Item da legenda
    const item = document.createElement("li");
    const botao = document.createElement("button");
    botao.type = "button";
    botao.setAttribute("aria-pressed", "false");

    const rotulo = document.createElement("span");
    rotulo.className = "numero";
    rotulo.textContent = numero;

    const nome = document.createElement("span");
    nome.textContent = local.nome;

    botao.append(rotulo, nome);
    botao.addEventListener("click", () => selecionar(local.id));
    item.append(botao);
    legenda.append(item);
    botoes.set(local.id, botao);
  });

  // Modo de calibragem: clique na imagem e copie x e y do console
  if (window.location.hash === "#calibrar") {
    imagem.addEventListener("click", (e) => {
      if (e.target.closest(".mapa-pin")) return;
      const r = imagem.getBoundingClientRect();
      const x = (((e.clientX - r.left) / r.width) * 100).toFixed(1);
      const y = (((e.clientY - r.top) / r.height) * 100).toFixed(1);
      console.log(`x: ${x}, y: ${y}`);
    });
  }
}

configurarMapaCampus();