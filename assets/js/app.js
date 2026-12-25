//app js - mponta o site a partir do config e do json

// atlho pega um elemento do html pelo id

function pegar(id) {
  return document.getElementById(id);
}

function aplicarCores() {
  const raiz = document.documentElement;
  raiz.style.setProperty("--cor-principal", CONFIG.cores.principal);
  raiz.style.setProperty("--cor-fundo", CONFIG.cores.fundo);
  raiz.style.setProperty("--cor-destaque", CONFIG.cores.destaque);
  raiz.style.setProperty("--cor-escura", CONFIG.cores.escuro);
}

// ---------- 2. LANDING ----------
function montarLanding() {
  // Cabeçalho
  pegar("logo").src = CONFIG.icone;
  pegar("logo").alt = CONFIG.nome;
  pegar("nome-loja").textContent = CONFIG.nome;
  pegar("nome-loja-cardapio").textContent = CONFIG.nome;

  // Topo com foto
  pegar("hero").style.backgroundImage = `url("${CONFIG.hero.imagem}")`;
  pegar("hero-chamada").textContent = CONFIG.hero.chamada;
  pegar("hero-titulo").textContent = CONFIG.hero.titulo;
  pegar("hero-texto").textContent = CONFIG.hero.texto;

  // Sobre nós
  pegar("sobre-imagem").src = CONFIG.sobre.imagem;
  pegar("sobre-imagem").alt = CONFIG.nome;
  pegar("sobre-titulo").textContent = CONFIG.sobre.titulo;
  pegar("sobre-texto").textContent = CONFIG.sobre.texto;
  pegar("sobre-desde").textContent = CONFIG.sobre.desde;

  // Diferenciais: cria um <li> para cada item da lista
  const listaDiferenciais = pegar("diferenciais");
  CONFIG.diferenciais.forEach(function (item) {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${item.titulo}</strong><span>${item.texto}</span>`;
    listaDiferenciais.appendChild(li);
  });

  // onde estamos
  pegar("mapa").src = CONFIG.mapa;
  pegar("endereco").textContent = CONFIG.endereco;
  pegar("telefone").textContent = CONFIG.telefone;
  pegar("link-whatsapp").href = "https://wa.me/" + CONFIG.whatsapp;
  // Horários
  const listaHorarios = pegar("horarios");
  CONFIG.horarios.forEach(function (h) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${h.dias}</span><span>${h.horas}</span>`;
    listaHorarios.appendChild(li);
  });

  // Redes sociais: só aparecem as que estão preenchidas
  const redes = pegar("redes");
  if (CONFIG.redes.instagram) {
    redes.innerHTML += `<a href="${CONFIG.redes.instagram}" target="_blank" rel="noopener">Instagram</a>`;
  }
  if (CONFIG.redes.facebook) {
    redes.innerHTML += `<a href="${CONFIG.redes.facebook}" target="_blank" rel="noopener">Facebook</a>`;
  }

  // Rodapé com o ano atual automático
  const ano = new Date().getFullYear();
  pegar("copyright").textContent =
    `© ${ano} ${CONFIG.nome}. Todos os direitos reservados.`;
}
// ---------- 3. CARDÁPIO ----------
let dadosCardapio = null; // guarda o JSON depois de carregado

// Transforma número em dinheiro: 8 → "R$ 8,00"
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Busca o cardapio.json e monta tudo
async function carregarCardapio() {
  try {
    const resposta = await fetch("dados/cardapio.json");
    dadosCardapio = await resposta.json();
    montarDestaques();
    montarFiltros();
    montarProdutos("todos");
  } catch (erro) {
    console.error("Erro ao carregar o cardápio:", erro);
    pegar("produtos-lista").innerHTML =
      "<p>Não foi possível carregar o cardápio.</p>";
  }
}

// Destaques da landing: produtos com tag e disponíveis
function montarDestaques() {
  const lista = pegar("destaques-lista");
  const destaques = dadosCardapio.produtos.filter(function (p) {
    return p.tag && p.disponivel;
  });

  destaques.forEach(function (p) {
    lista.innerHTML += `
      <article class="destaque-card">
        <img src="${p.foto}" alt="${p.nome}" loading="lazy">
        <h3>${p.nome}</h3>
        <span>${p.tag}</span>
      </article>`;
  });
}

// Botões de filtro: "Todos" + um por categoria
function montarFiltros() {
  const filtros = pegar("filtros");
  const categorias = [{ id: "todos", nome: "Todos" }].concat(
    dadosCardapio.categorias,
  );

  categorias.forEach(function (cat) {
    const botao = document.createElement("button");
    botao.className = "filtro";
    botao.textContent = cat.nome;
    if (cat.id === "todos") {
      botao.classList.add("ativo");
    }

    botao.addEventListener("click", function () {
      document.querySelectorAll(".filtro").forEach(function (b) {
        b.classList.remove("ativo");
      });
      botao.classList.add("ativo");
      montarProdutos(cat.id);
    });

    filtros.appendChild(botao);
  });
}

// Cria o HTML de um cartão de produto
function criarCartao(p) {
  let precoTopo = "";
  let variacoes = "";

  if (p.variacoes) {
    // Produto com P / M / G: cria uma "pílula" para cada tamanho
    variacoes = '<ul class="produto-variacoes">';
    p.variacoes.forEach(function (v) {
      variacoes += `<li><span>${v.nome}</span><strong>${formatarPreco(v.preco)}</strong></li>`;
    });
    variacoes += "</ul>";
  } else {
    // Produto com preço único
    precoTopo = `<span class="produto-preco">${formatarPreco(p.preco)}</span>`;
  }

  const tag = p.tag ? `<span class="produto-tag">${p.tag}</span>` : "";
  const seloEsgotado = p.disponivel
    ? ""
    : `<span class="produto-esgotado">Esgotado</span>`;
  const classeEsgotado = p.disponivel ? "" : " esgotado";

  return `
    <article class="produto-card${classeEsgotado}">
      <div class="produto-foto">
        <img src="${p.foto}" alt="${p.nome}" loading="lazy">
        ${tag}
        ${seloEsgotado}
      </div>
      <div class="produto-info">
        <div class="produto-topo">
          <h3 class="produto-nome">${p.nome}</h3>
          ${precoTopo}
        </div>
        <p class="produto-descricao">${p.descricao}</p>
        ${variacoes}
      </div>
    </article>`;
}

// Mostra os produtos de uma categoria (ou todos)
function montarProdutos(categoria) {
  const lista = pegar("produtos-lista");
  let produtos = dadosCardapio.produtos;

  if (categoria !== "todos") {
    produtos = produtos.filter(function (p) {
      return p.categoria === categoria;
    });
  }

  lista.innerHTML = "";
  produtos.forEach(function (p) {
    lista.innerHTML += criarCartao(p);
  });
}

// ---------- 4. TROCA DE TELAS ----------
const telaInicio = pegar("tela-inicio");
const telaCardapio = pegar("tela-cardapio");
let posicaoLanding = 0; // lembra onde a landing estava
let trocando = false; // evita cliques durante a animação

function trocarTela(saindo, entrando, rolarPara) {
  if (trocando || entrando.classList.contains("ativa")) {
    return;
  }
  trocando = true;
  saindo.classList.add("saindo");

  // Espera a animação de saída terminar
  saindo.addEventListener(
    "animationend",
    function () {
      saindo.classList.remove("ativa", "saindo");
      entrando.classList.add("ativa");
      window.scrollTo(0, rolarPara);
      trocando = false;
    },
    { once: true },
  );
}

function mostrarCardapio() {
  posicaoLanding = window.scrollY;
  trocarTela(telaInicio, telaCardapio, 0);
}

function mostrarLanding() {
  trocarTela(telaCardapio, telaInicio, posicaoLanding);
}

function ligarBotoes() {
  // Botões "Ver cardápio"
  document.querySelectorAll(".btn-ver-cardapio").forEach(function (botao) {
    botao.addEventListener("click", function () {
      if (trocando) {
        return;
      }
      mostrarCardapio();
      history.pushState({ tela: "cardapio" }, "");
    });
  });

  // Botão "Voltar" usa o histórico, igual ao voltar do celular
  pegar("btn-voltar").addEventListener("click", function () {
    history.back();
  });

  // Voltar e avançar do navegador ou do celular
  window.addEventListener("popstate", function (evento) {
    if (evento.state && evento.state.tela === "cardapio") {
      mostrarCardapio();
    } else {
      mostrarLanding();
    }
  });
}

// ---------- INÍCIO ----------
aplicarCores();
montarLanding();
carregarCardapio();
ligarBotoes();
