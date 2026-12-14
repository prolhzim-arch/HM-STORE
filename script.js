
let carrinho = JSON.parse(localStorage.getItem("hmCarrinho") || "[]");
let produtosDisponiveis = [];

async function carregarProdutos() {
    const lista = document.getElementById("listaProdutos");

    if (!lista) return;

    lista.innerHTML = "<p>Carregando produtos...</p>";

    try {
        const { data: produtos, error } = await supabaseClient
            .from("produtos")
            .select("*")
            .eq("ativo", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        produtosDisponiveis = produtos || [];
        lista.innerHTML = "";

        if (produtosDisponiveis.length === 0) {
            lista.innerHTML = "<p>Nenhum produto disponível no momento.</p>";
            return;
        }

        produtosDisponiveis.forEach(produto => {
            const preco = Number(produto.preco) || 0;
            const desconto = Math.min(99, Math.max(0, Number(produto.desconto) || 0));
            const precoFinal = preco * (1 - desconto / 100);

            const card = document.createElement("div");
            card.className = "product-card";

            if (produto.imagem) {
                const imagem = document.createElement("img");
                imagem.src = produto.imagem;
                imagem.alt = produto.nome || "Produto";
                card.appendChild(imagem);
            }

            const titulo = document.createElement("h3");
            titulo.textContent = produto.nome || "";
            card.appendChild(titulo);

            const descricao = document.createElement("p");
            descricao.textContent = produto.descricao || "";
            card.appendChild(descricao);

            const categoria = document.createElement("p");
            categoria.textContent = produto.categoria || "";
            card.appendChild(categoria);

            if (desconto > 0) {
                const oferta = document.createElement("strong");
                oferta.textContent = "🔥 OFERTA " + desconto + "% OFF";
                oferta.style.color = "#ff5252";
                card.appendChild(oferta);

                const antigo = document.createElement("p");
                antigo.innerHTML = "<del>R$ " + preco.toFixed(2).replace(".", ",") + "</del>";
                card.appendChild(antigo);
            }

            const valor = document.createElement("h3");
            valor.textContent = "R$ " + precoFinal.toFixed(2).replace(".", ",");
            card.appendChild(valor);

            const detalhes = document.createElement("button");
            detalhes.textContent = "Ver detalhes";
            detalhes.onclick = () => verDetalhes(produto.id);
            card.appendChild(detalhes);

            const adicionar = document.createElement("button");
            adicionar.textContent = "Adicionar ao carrinho";
            adicionar.onclick = () => adicionarCarrinho(produto.id);
            card.appendChild(adicionar);

            lista.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
        lista.innerHTML = "<p>Não foi possível carregar os produtos. Tente novamente.</p>";
    }

    atualizarCarrinho();
}

function salvarCarrinho() {
    localStorage.setItem("hmCarrinho", JSON.stringify(carrinho));
}

function adicionarCarrinho(id) {
    const produto = produtosDisponiveis.find(p => String(p.id) === String(id));

    if (!produto) return;

    carrinho.push(produto);
    salvarCarrinho();
    atualizarCarrinho();
    abrirCarrinho();
}

function atualizarCarrinho() {
    const itens = document.getElementById("itensCarrinho");
    const total = document.getElementById("totalCarrinho");
    const quantidade = document.getElementById("quantidade");

    if (!itens || !total) return;

    itens.innerHTML = "";
    let soma = 0;

    carrinho.forEach((produto, indice) => {
        const preco = Number(produto.preco) || 0;
        const desconto = Math.min(99, Math.max(0, Number(produto.desconto) || 0));
        const precoFinal = preco * (1 - desconto / 100);

        soma += precoFinal;

        const linha = document.createElement("div");
        linha.style.margin = "12px 0";

        const nome = document.createElement("span");
        nome.textContent = (produto.nome || "Produto") + " — R$ " +
            precoFinal.toFixed(2).replace(".", ",");
        linha.appendChild(nome);

        const remover = document.createElement("button");
        remover.textContent = "Remover";
        remover.onclick = () => removerCarrinho(indice);
        linha.appendChild(remover);

        itens.appendChild(linha);
    });

    total.textContent = "Total: R$ " + soma.toFixed(2).replace(".", ",");

    if (quantidade) {
        quantidade.textContent = carrinho.length;
    }

    configurarBotaoCheckout();
}

function configurarBotaoCheckout() {
    const modal = document.getElementById("carrinhoModal");
    if (!modal) return;

    let botao = document.getElementById("finalizarCompraBtn");

    if (!botao) {
        botao = document.createElement("button");
        botao.id = "finalizarCompraBtn";
        botao.textContent = "Finalizar compra";
        botao.style.background = "#7c3cff";
        botao.style.color = "white";
        botao.style.padding = "12px 20px";
        botao.style.margin = "12px";
        botao.style.border = "none";
        botao.style.borderRadius = "8px";
        botao.style.cursor = "pointer";

        const conteudo = modal.querySelector(".modal-content") || modal;
        conteudo.appendChild(botao);
    }

    botao.style.display = carrinho.length > 0 ? "block" : "none";
    botao.onclick = () => {
        window.location.href = "checkout.html";
    };
}

function removerCarrinho(indice) {
    carrinho.splice(indice, 1);
    salvarCarrinho();
    atualizarCarrinho();
}

function abrirCarrinho() {
    const modal = document.getElementById("carrinhoModal");
    configurarBotaoCheckout();
    if (modal) modal.style.display = "flex";
}

function fecharCarrinho() {
    const modal = document.getElementById("carrinhoModal");
    if (modal) modal.style.display = "none";
}

function verDetalhes(id) {
    window.location.href = "produto.html?id=" + encodeURIComponent(id);
}

document.addEventListener("DOMContentLoaded", () => {
    atualizarCarrinho();
    carregarProdutos();
});
