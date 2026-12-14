
let carrinho = JSON.parse(localStorage.getItem("hmCarrinho") || "[]");
let produtosDisponiveis = [];

async function carregarProdutos() {
    const lista = document.getElementById("listaProdutos");

    if (!lista) {
        console.error("Elemento listaProdutos não encontrado.");
        return;
    }

    lista.innerHTML = "<p>Carregando produtos...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("produtos")
            .select("*")
            .eq("ativo", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        produtosDisponiveis = data || [];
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
            }

            const valor = document.createElement("h3");
            valor.textContent = "R$ " + precoFinal.toFixed(2).replace(".", ",");
            card.appendChild(valor);

            // BOTÃO VER DETALHES
            const detalhes = document.createElement("button");
            detalhes.textContent = "Ver detalhes";
            detalhes.onclick = () => {
                window.location.href = "produto.html?id=" + encodeURIComponent(produto.id);
            };
            card.appendChild(detalhes);

            // BOTÃO ADICIONAR AO CARRINHO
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
}

function removerCarrinho(indice) {
    carrinho.splice(indice, 1);
    salvarCarrinho();
    atualizarCarrinho();
}

function abrirCarrinho() {
    const modal = document.getElementById("carrinhoModal");
    if (modal) modal.style.display = "flex";
}

function fecharCarrinho() {
    const modal = document.getElementById("carrinhoModal");
    if (modal) modal.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    atualizarCarrinho();
    carregarProdutos();
});
