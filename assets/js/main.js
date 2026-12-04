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
    x: 59.9,
    y: 21.5,
    descricao:
      "Credenciamento, entrega de crachás e distribuição do mapa do evento. Abertura da recepção às 18h.",
  },
  {
    id: "auditorio",
    nome: "Auditório",
    x: 49.8,
    y: 59.1,
    descricao:
      "Palestra de abertura às 19h e mesas-redondas sobre sustentabilidade e inovação durante toda a semana.",
  },
  {
    id: "nucleo-alimentos",
    nome: "Núcleo de Alimentos",
    x: 54.4,
    y: 52.8,
    descricao:
      "Oficina de aproveitamento integral de alimentos, seguida de degustação de produtos feitos pelos alunos.",
  },
  {
    id: "ifemac",
    nome: "IFEMAC Jr",
    x: 47.4,
    y: 43.5,
    descricao:
      "Apresentação de projetos da empresa júnior e atendimento gratuito de consultoria para pequenos produtores.",
  },
  {
    id: "espaco-maker",
    nome: "Espaço Maker",
    x: 33.3,
    y: 47.8,
    descricao:
      "Oficina de impressão 3D com material reciclado e exposição de protótipos sustentáveis.",
  },
  {
    id: "coetagri",
    nome: "Coetagri",
    x: 38.5,
    y: 68.0,
    descricao:
      "Feira da cooperativa-escola, com venda de produtos cultivados e processados pelos estudantes.",
  },
  {
    id: "fadema",
    nome: "FADEMA",
    x: 58.9,
    y: 78.2,
    descricao:
      "Roda de conversa sobre educação ambiental e apresentação de projetos de extensão com a comunidade.",
  },
  {
    id: "gepes",
    nome: "GEPES",
    x: 13.0,
    y: 28.0,
    descricao:
      "Exposição de pôsteres e pesquisas de iniciação científica, com os autores presentes para conversar.",
  },
  {
    id: "gena",
    nome: "GENA",
    x: 15.3,
    y: 34.1,
    descricao:
      "Mostra sobre nutrição animal sustentável, com demonstrações práticas e bate-papo com pesquisadores.",
  },

  {
    id: "pavilhao",
    nome: "Pavilhão de Exposições",
    x: 62.6,
    y: 72.9,
    descricao:
      "Exposição de trabalhos dos cursos e estandes dos parceiros e patrocinadores do evento.",
  },
  {
    id: "feira-organicos",
    nome: "Feira de Orgânicos",
    x: 59.6,
    y: 64.7,
    descricao:
      "Feira ao ar livre com produtos orgânicos, mudas, doces caseiros e artesanato local.",
  },
  {
    id: "horta",
    nome: "Horta Agroecológica",
    x: 74.6,
    y: 29.7,
    descricao:
      "Visita guiada pela horta, com oficina de compostagem e dicas de cultivo para quem tem pouco espaço.",
  },
  {
    id: "viveiro",
    nome: "Viveiro de Mudas",
    x: 26.9,
    y: 40.0,
    descricao:
      "Oficina de plantio e distribuição de mudas de árvores nativas para os visitantes levarem para casa.",
  },
  {
    id: "trilha",
    nome: "Trilha Ecológica",
    x: 76.8,
    y: 71.4,
    descricao:
      "Caminhada guiada de uma hora pela mata do campus, com observação de aves. Saídas às 8h e às 14h.",
  },
  {
    id: "lago",
    nome: "Lago do Campus",
    x: 90.4,
    y: 59.1,
    descricao:
      "Ponto de observação de aves e roda de conversa sobre recursos hídricos e preservação de nascentes.",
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