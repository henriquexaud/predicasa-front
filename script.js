// Front-end do PrediCasa: envia o formulário para a API e mostra o resultado.

// Endereço da API (repositório predicasa). Ela precisa estar rodando.
const API_URL = "http://127.0.0.1:5000";

const NOMES_FAIXAS = { economico: "Econômico", medio: "Médio", alto: "Alto" };

// Três imóveis para a demonstração, um em cada faixa. Conferidos no modelo:
// cada um continua na mesma faixa mesmo mudando área, condomínio ou IPTU em 20%.
const EXEMPLOS = {
  economico: {
    cidade: "Porto Alegre", area: 45, quartos: 1, banheiros: 1, vagas: 0, andar: 3,
    condominio: 280, iptu: 30, pet: false, mobiliado: false,
  },
  medio: {
    cidade: "São Paulo", area: 70, quartos: 2, banheiros: 2, vagas: 1, andar: 8,
    condominio: 900, iptu: 150, pet: true, mobiliado: false,
  },
  alto: {
    cidade: "São Paulo", area: 180, quartos: 3, banheiros: 4, vagas: 3, andar: 12,
    condominio: 2500, iptu: 900, pet: true, mobiliado: true,
  },
};

const formulario = document.getElementById("formulario");
const caixaErro = document.getElementById("erro");
const botoesExemplo = document.querySelectorAll("[data-exemplo]");

function formatarReais(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function descreverIntervalo({ min, max }) {
  if (min === null) return `Aluguel de até ${formatarReais(max)}`;
  if (max === null) return `Aluguel acima de ${formatarReais(min)}`;
  return `Aluguel de ${formatarReais(min)} a ${formatarReais(max)}`;
}

function lerFormulario() {
  const dados = new FormData(formulario);
  const imovel = { cidade: dados.get("cidade") };
  for (const campo of ["area", "quartos", "banheiros", "vagas", "andar", "condominio", "iptu"]) {
    const valor = dados.get(campo);
    imovel[campo] = valor === "" ? null : Number(valor);
  }
  imovel.pet = formulario.elements.pet.checked ? 1 : 0;
  imovel.mobiliado = formulario.elements.mobiliado.checked ? 1 : 0;
  return imovel;
}

function marcarExemplo(nome) {
  botoesExemplo.forEach((botao) => {
    botao.setAttribute("aria-pressed", String(botao.dataset.exemplo === nome));
  });
}

function preencherExemplo(nome) {
  for (const [campo, valor] of Object.entries(EXEMPLOS[nome])) {
    const elemento = formulario.elements[campo];
    if (elemento.type === "checkbox") elemento.checked = valor;
    else elemento.value = valor;
  }
  marcarExemplo(nome);
  mostrarErro("");
  limparResultado();
}

function mostrarErro(mensagem) {
  caixaErro.textContent = mensagem;
  caixaErro.hidden = !mensagem;
}

function marcarRegua(faixa) {
  document.querySelectorAll(".regua li").forEach((item) => {
    item.classList.toggle("ativa", item.dataset.faixa === faixa);
  });
}

function limparResultado() {
  document.getElementById("vazio").hidden = false;
  document.getElementById("previsao").hidden = true;
  marcarRegua(null);
}

function mostrarResultado(resultado) {
  document.getElementById("selo").textContent = NOMES_FAIXAS[resultado.faixa];
  document.getElementById("intervalo").textContent = descreverIntervalo(resultado.intervalo);
  document.getElementById("vazio").hidden = true;
  document.getElementById("previsao").hidden = false;
  marcarRegua(resultado.faixa);

  // No celular o resultado fica abaixo do formulário: rola até ele.
  if (window.matchMedia("(max-width: 860px)").matches) {
    document.getElementById("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function classificar(evento) {
  evento.preventDefault();
  mostrarErro("");
  const botao = formulario.querySelector("button[type=submit]");
  botao.disabled = true;
  botao.textContent = "Classificando…";

  try {
    const resposta = await fetch(`${API_URL}/api/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lerFormulario()),
    });
    const corpo = await resposta.json();
    if (!resposta.ok) {
      limparResultado();
      mostrarErro(corpo.erro || "Não foi possível classificar o imóvel.");
      return;
    }
    mostrarResultado(corpo);
  } catch (erro) {
    mostrarErro("Não foi possível falar com o servidor. A API está rodando?");
  } finally {
    botao.disabled = false;
    botao.textContent = "Classificar";
  }
}

async function carregarInfoModelo() {
  try {
    const resposta = await fetch(`${API_URL}/api/health`);
    const info = await resposta.json();
    const acuracia = Math.round(info.metricas_teste.acuracia * 100);
    document.getElementById("info-modelo").textContent =
      `Modelo ${info.algoritmo} · ${acuracia}% de acerto em imóveis que ele não viu`;
  } catch (erro) {
    // A informação do modelo é opcional; a página funciona sem ela.
  }
}

formulario.addEventListener("submit", classificar);
// Se a pessoa mexer em algum campo, o exemplo deixa de estar marcado.
formulario.addEventListener("input", (evento) => {
  if (!evento.target.closest(".exemplos")) marcarExemplo(null);
});
botoesExemplo.forEach((botao) => {
  botao.setAttribute("aria-pressed", "false");
  botao.addEventListener("click", () => preencherExemplo(botao.dataset.exemplo));
});
carregarInfoModelo();
