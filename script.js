const CHAVE_STORAGE = "prioriza_projetos";

let projetos = [];
let proximoId = 1;
let filtroAtual = "todos";
let modoEdicao = false;
let projetoEmEdicaoId = null;

const modalProjeto = document.getElementById("modalProjeto");
const listaProjetos = document.getElementById("listaProjetos");

function projetosIniciais() {
    return [
        {
            id: 1,
            nome: "terminar curso java",
            descricao: "finalizar o curso de java até o final do mês",
            status: "andamento",
            progresso: 0,

            impacto: 5,
            importancia: 5,
            urgencia: 4,
            alinhamento: 5,
            esforco: 3
        },
        {
            id: 2,
            nome: "melhorar github",
            descricao: "melhorar o perfil do github",
            status: "andamento",
            progresso: 0,

            impacto: 5,
            importancia: 5,
            urgencia: 4,
            alinhamento: 5,
            esforco: 3
        },
        {
            id: 3,
            nome: "criar projeto com IA",
            descricao: "criar um projeto usando inteligência artificial",
            status: "andamento",
            progresso: 0,

            impacto: 5,
            importancia: 5,
            urgencia: 4,
            alinhamento: 5,
            esforco: 3
        }
    ];
}

function calcularPrioridade(projeto) {
    const prioridade = (projeto.impacto * 2) + projeto.urgencia + projeto.importancia + projeto.alinhamento - projeto.esforco;

    return prioridade;
}

function salvarProjetos() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(projetos));
}

function carregarProjetos() {
    const salvos = localStorage.getItem(CHAVE_STORAGE);

    if (salvos) {
        try {
            const dados = JSON.parse(salvos);
            if (Array.isArray(dados)) {
                proximoId = Math.max(...dados.map(p => p.id), 0) + 1;
                return dados;
            }
        } catch (erro) {
            console.error("Não foi possível ler os projetos salvos:", erro);
        }
    }

    const iniciais = projetosIniciais();
    proximoId = Math.max(...iniciais.map(p => p.id), 0) + 1;
    return iniciais;
}

function atribuirPrioridades() {
    projetos.forEach(function (projeto) {
        projeto.prioridade = calcularPrioridade(projeto);
    });
}

function rotuloStatus(status) {
    if (status === "andamento") return "Em andamento";
    if (status === "concluido") return "Concluído";
    return "Backlog";
}

function classeEtiquetaStatus(status) {
    if (status === "andamento") return "etiqueta--em-andamento";
    if (status === "concluido") return "etiqueta--concluido";
    return "";
}

function statusParaAtributo(status) {
    if (status === "andamento") return "em-andamento";
    return status;
}

function criarEtiqueta(status) {
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta " + classeEtiquetaStatus(status);
    etiqueta.textContent = rotuloStatus(status);
    return etiqueta;
}

function criarBarraProgresso(progresso) {
    const barra = document.createElement("span");
    barra.className = "barra barra--meta";

    const preenchimento = document.createElement("span");
    preenchimento.className = "barra__preenchimento";
    preenchimento.style.width = progresso + "%";

    barra.appendChild(preenchimento);
    return barra;
}

function criarBotaoAcao(acao, rotulo, perigo) {
    const botao = document.createElement("button");
    botao.className = "texto-botao" + (perigo ? " texto-botao--perigo" : "");
    botao.type = "button";
    botao.dataset.acao = acao;
    botao.textContent = rotulo;
    return botao;
}

function criarCard(projeto, indice) {
    const card = document.createElement("article");
    card.className = "card-projeto";
    card.dataset.id = projeto.id;
    card.dataset.status = statusParaAtributo(projeto.status);

    const indiceEl = document.createElement("div");
    indiceEl.className = "card-projeto__indice";
    indiceEl.textContent = String(indice + 1).padStart(2, "0");

    const info = document.createElement("div");
    info.className = "card-projeto__info";

    const nome = document.createElement("h3");
    nome.className = "card-projeto__nome";
    nome.textContent = projeto.nome;
    info.appendChild(nome);

    const meta = document.createElement("div");
    meta.className = "card-projeto__meta";
    meta.appendChild(criarEtiqueta(projeto.status));

    if (projeto.progresso > 0) {
        meta.appendChild(criarBarraProgresso(projeto.progresso));

        const percentual = document.createElement("span");
        percentual.className = "card-projeto__percentual";
        percentual.textContent = projeto.progresso + "%";
        meta.appendChild(percentual);
    }

    info.appendChild(meta);

    const acoes = document.createElement("div");
    acoes.className = "card-projeto__acoes";
    acoes.appendChild(criarBotaoAcao("priorizar", "Priorizar"));
    acoes.appendChild(criarBotaoAcao("editar", "Editar"));
    acoes.appendChild(criarBotaoAcao("excluir", "Excluir", true));
    info.appendChild(acoes);

    const score = document.createElement("div");
    score.className = "card-projeto__score";

    const scoreRotulo = document.createElement("span");
    scoreRotulo.className = "card-projeto__score-rotulo";
    scoreRotulo.textContent = "Prioridade";

    const scoreValor = document.createElement("strong");
    scoreValor.className = "card-projeto__score-valor";
    scoreValor.textContent = projeto.prioridade;

    score.appendChild(scoreRotulo);
    score.appendChild(scoreValor);

    card.appendChild(indiceEl);
    card.appendChild(info);
    card.appendChild(score);

    return card;
}

function renderizarDestaque() {
    const destaque = document.getElementById("projetoPrioritario");
    const vazio = document.getElementById("projetoPrioritarioEmpty");

    if (projetos.length === 0) {
        destaque.hidden = true;
        vazio.hidden = false;
        return;
    }

    const prioritario = projetos.reduce(function (maior, projeto) {
        return projeto.prioridade > maior.prioridade ? projeto : maior;
    });

    vazio.hidden = true;
    destaque.hidden = false;
    destaque.dataset.id = prioritario.id;

    const etiqueta = document.getElementById("prioritarioStatus");
    etiqueta.className = "etiqueta " + classeEtiquetaStatus(prioritario.status);
    etiqueta.textContent = rotuloStatus(prioritario.status);

    document.getElementById("prioritarioScore").textContent = prioritario.prioridade;
    document.getElementById("prioritarioNome").textContent = prioritario.nome;
    document.getElementById("prioritarioDescricao").textContent = prioritario.descricao || "Sem descrição.";

    const barra = document.getElementById("prioritarioProgresso");
    barra.style.width = prioritario.progresso + "%";

    document.getElementById("prioritarioPercentual").textContent = prioritario.progresso + "%";

    const botaoContinuar = destaque.querySelector("[data-acao='continuar']");
    botaoContinuar.hidden = prioritario.status === "concluido";
}

function renderizarLista() {
    listaProjetos.innerHTML = "";

    const filtrados = projetos.filter(function (projeto) {
        if (filtroAtual === "todos") return true;
        if (filtroAtual === "em-andamento") return projeto.status === "andamento";
        return projeto.status === filtroAtual;
    });

    const ordenados = filtrados.slice().sort(function (a, b) {
        return b.prioridade - a.prioridade;
    });

    ordenados.forEach(function (projeto, indice) {
        listaProjetos.appendChild(criarCard(projeto, indice));
    });

    document.getElementById("estadoVazio").hidden = projetos.length !== 0;
}

function atualizarResumo() {
    const total = projetos.length;
    const emAndamento = projetos.filter(p => p.status === "andamento").length;
    const concluidos = projetos.filter(p => p.status === "concluido").length;
    const backlog = projetos.filter(p => p.status === "backlog").length;

    document.getElementById("totalProjetos").textContent = total;
    document.getElementById("totalEmAndamento").textContent = emAndamento;
    document.getElementById("totalConcluidos").textContent = concluidos;
    document.getElementById("totalBacklog").textContent = backlog;
}

function renderizarTudo() {
    atribuirPrioridades();
    atualizarResumo();
    renderizarDestaque();
    renderizarLista();
}

function abrirModal() {
    modoEdicao = false;
    projetoEmEdicaoId = null;

    document.getElementById("modalTitulo").textContent = "Novo projeto";
    document.getElementById("formProjeto").reset();

    document.getElementById("campoProgresso").hidden = true;
    document.getElementById("campoStatus").hidden = true;

    modalProjeto.hidden = false;
    modalProjeto.setAttribute("aria-hidden", "false");
    document.getElementById("inputNome").focus();
}

function abrirModalEdicao(id) {
    const projeto = projetos.find(p => p.id === id);
    if (!projeto) return;

    modoEdicao = true;
    projetoEmEdicaoId = id;

    document.getElementById("modalTitulo").textContent = "Editar projeto";
    document.getElementById("inputNome").value = projeto.nome;
    document.getElementById("inputDescricao").value = projeto.descricao;
    document.getElementById("inputImpacto").value = projeto.impacto;
    document.getElementById("inputImportancia").value = projeto.importancia;
    document.getElementById("inputUrgencia").value = projeto.urgencia;
    document.getElementById("inputAlinhamento").value = projeto.alinhamento;
    document.getElementById("inputEsforco").value = projeto.esforco;
    document.getElementById("inputProgresso").value = projeto.progresso;
    document.getElementById("selectStatus").value = projeto.status;

    document.getElementById("campoProgresso").hidden = false;
    document.getElementById("campoStatus").hidden = false;

    modalProjeto.hidden = false;
    modalProjeto.setAttribute("aria-hidden", "false");
    document.getElementById("inputNome").focus();
}

function fecharModal() {
    modalProjeto.hidden = true;
    modalProjeto.setAttribute("aria-hidden", "true");
    modoEdicao = false;
    projetoEmEdicaoId = null;
}

function contarEmAndamento(excetoId) {
    return projetos.filter(p => p.status === "andamento" && p.id !== excetoId).length;
}

function podeEntrarEmAndamento(excetoId) {
    return contarEmAndamento(excetoId) < 3;
}

function alertarLimiteEmAndamento() {
    alert("Você já tem 3 projetos em andamento. Conclua ou tire um deles de andamento antes.");
}

function criarProjeto(dados) {
    const novoProjeto = {
        id: proximoId,
        nome: dados.nome,
        descricao: dados.descricao,
        status: "backlog",
        progresso: 0,

        impacto: dados.impacto,
        importancia: dados.importancia,
        urgencia: dados.urgencia,
        alinhamento: dados.alinhamento,
        esforco: dados.esforco
    };

    proximoId = proximoId + 1;
    projetos.push(novoProjeto);
    salvarProjetos();
    fecharModal();
    renderizarTudo();
}

function editarProjeto(dados) {
    const projeto = projetos.find(p => p.id === projetoEmEdicaoId);
    if (!projeto) return;

    let statusNovo = dados.status;
    if (dados.progresso >= 100) {
        statusNovo = "concluido";
    }

    if (statusNovo === "andamento" && !podeEntrarEmAndamento(projeto.id)) {
        alertarLimiteEmAndamento();
        return;
    }

    projeto.nome = dados.nome;
    projeto.descricao = dados.descricao;
    projeto.impacto = dados.impacto;
    projeto.importancia = dados.importancia;
    projeto.urgencia = dados.urgencia;
    projeto.alinhamento = dados.alinhamento;
    projeto.esforco = dados.esforco;
    projeto.progresso = dados.progresso;
    projeto.status = statusNovo;

    salvarProjetos();
    fecharModal();
    renderizarTudo();
}

function tratarEnvioFormulario(event) {
    event.preventDefault();

    const dados = {
        nome: document.getElementById("inputNome").value.trim(),
        descricao: document.getElementById("inputDescricao").value.trim(),
        impacto: Number(document.getElementById("inputImpacto").value),
        importancia: Number(document.getElementById("inputImportancia").value),
        urgencia: Number(document.getElementById("inputUrgencia").value),
        alinhamento: Number(document.getElementById("inputAlinhamento").value),
        esforco: Number(document.getElementById("inputEsforco").value),
        progresso: Number(document.getElementById("inputProgresso").value),
        status: document.getElementById("selectStatus").value
    };

    if (modoEdicao) {
        editarProjeto(dados);
    } else {
        criarProjeto(dados);
    }
}

function excluirProjeto(id) {
    const projeto = projetos.find(p => p.id === id);
    if (!projeto) return;

    if (!confirm('Excluir o projeto "' + projeto.nome + '"?')) return;

    projetos = projetos.filter(p => p.id !== id);
    salvarProjetos();
    renderizarTudo();
}

function priorizarProjeto(id) {
    const projeto = projetos.find(p => p.id === id);
    if (!projeto) return;
    if (projeto.status === "andamento") return;

    if (!podeEntrarEmAndamento(id)) {
        alertarLimiteEmAndamento();
        return;
    }

    projeto.status = "andamento";
    salvarProjetos();
    renderizarTudo();
}

function continuarProjeto() {
    const destaque = document.getElementById("projetoPrioritario");
    const id = Number(destaque.dataset.id);
    const projeto = projetos.find(p => p.id === id);
    if (!projeto) return;

    projeto.progresso = Math.min(100, projeto.progresso + 25);
    if (projeto.progresso >= 100) {
        projeto.status = "concluido";
    }

    salvarProjetos();
    renderizarTudo();
}

function configurarEventos() {
    document.getElementById("btnAbrirModal").addEventListener("click", abrirModal);
    document.getElementById("btnAbrirModalVazio").addEventListener("click", abrirModal);
    document.getElementById("btnFecharModal").addEventListener("click", fecharModal);
    document.getElementById("btnCancelarModal").addEventListener("click", fecharModal);
    document.getElementById("formProjeto").addEventListener("submit", tratarEnvioFormulario);

    modalProjeto.addEventListener("click", function (event) {
        if (event.target === modalProjeto) {
            fecharModal();
        }
    });

    listaProjetos.addEventListener("click", function (event) {
        const botao = event.target.closest("[data-acao]");
        if (!botao) return;

        const card = botao.closest(".card-projeto");
        const id = Number(card.dataset.id);
        const acao = botao.dataset.acao;

        if (acao === "editar") abrirModalEdicao(id);
        if (acao === "excluir") excluirProjeto(id);
        if (acao === "priorizar") priorizarProjeto(id);
    });

    document.querySelector("#projetoPrioritario [data-acao='continuar']")
        .addEventListener("click", continuarProjeto);

    document.getElementById("filtros").addEventListener("click", function (event) {
        const botao = event.target.closest("[data-filtro]");
        if (!botao) return;

        document.querySelectorAll(".filtro").forEach(function (filtro) {
            filtro.classList.remove("is-active");
        });
        botao.classList.add("is-active");

        filtroAtual = botao.dataset.filtro;
        renderizarLista();
    });
}

projetos = carregarProjetos();
configurarEventos();
renderizarTudo();