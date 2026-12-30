document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll(".container button, #statusModal button, #importarModal button").forEach(function (btn) {
        if (!btn.getAttribute("type")) {
            btn.type = "button";
        }
    });

    // Referência ao hdfAcao no escopo para uso direto
    const hdfAcao = document.getElementById("hdfAcao");

    // Lógica para popular o select de push deep link.
    const selectIDElement = document.getElementById('ID');

    if (selectIDElement) {
        selectIDElement.innerHTML = '';

        const defaultOptionID = document.createElement('option');
        defaultOptionID.value = '';
        defaultOptionID.textContent = 'Carregando Opções...';
        selectIDElement.appendChild(defaultOptionID);

        // Chama o PageMethod para obter categorias
        // Verifica se PageMethods está disponível antes de chamar
        if (typeof PageMethods !== 'undefined' && PageMethods.ObterCategoriasDeepLink) {
            PageMethods.ObterCategoriasDeepLink(
                function (response) { // onSuccess callback
                    console.log("Resposta do PageMethod (Categorias para Popup):", response);
                    const result = JSON.parse(response);

                    selectIDElement.innerHTML = ''; // Limpa antes de popular
                    const placeholderOption = document.createElement('option');
                    placeholderOption.value = "";
                    placeholderOption.textContent = "Selecione uma categoria...";
                    selectIDElement.appendChild(placeholderOption);

                    if (result.success && Array.isArray(result.data) && result.data.length > 0) {
                        result.data.forEach(item => {
                            const option = document.createElement('option');
                            option.value = item.idCategoria;
                            option.textContent = item.descricaoCategoria;
                            selectIDElement.appendChild(option);
                        });
                        console.log("Select de categorias do Popup populado com sucesso.");
                    } else {
                        const noOptionsOption = document.createElement('option');
                        noOptionsOption.value = '';
                        noOptionsOption.textContent = result.message || 'Nenhuma categoria disponível.';
                        noOptionsOption.disabled = true;
                        selectIDElement.appendChild(noOptionsOption);
                        console.warn("Nenhum dado válido para popular o select de Push Deep Link do Popup.");
                    }
                },
                function (error) { // onFailure callback
                    console.error("Erro no PageMethod ObterCategoriasDeepLink (Popup):", error.get_message());
                    selectIDElement.innerHTML = ''; // Limpa tudo em caso de erro
                    const errorOption = document.createElement('option');
                    errorOption.value = '';
                    errorOption.textContent = `Erro ao carregar categorias: ${error.get_message()}`;
                    errorOption.disabled = true;
                    selectIDElement.appendChild(errorOption);
                }
            );
        } else {
            console.error("PageMethods.ObterCategoriasDeepLink não está disponível. Verifique ScriptManager e o atributo [WebMethod].");
            selectIDElement.innerHTML = '';
            const errorOption = document.createElement('option');
            errorOption.value = '';
            errorOption.textContent = 'Serviço de categorias não disponível.';
            errorOption.disabled = true;
            selectIDElement.appendChild(errorOption);
        }
    }

    let imagemPreview = "";
    let imagemFile = null;

    // Referências aos elementos do formulário de Popup
    const numeroAcaoInput = document.getElementById("numeroAcao");
    const imagemInput = document.getElementById("imagem");
    const selecionarLayoutSelect = document.getElementById("selecionarLayout");
    const tituloInput = document.getElementById("titulo");
    const corTituloInput = document.getElementById("corTitulo");
    const corTituloColorInput = document.getElementById("corTituloColor");
    const tamanhoTituloSelect = document.getElementById("tamanhoTitulo");
    const subtituloInput = document.getElementById("subtitulo");
    const corSubtituloInput = document.getElementById("corSubtitulo");
    const corSubtituloColorInput = document.getElementById("corSubtituloColor");
    const tamanhoSubtituloSelect = document.getElementById("tamanhoSubtitulo");
    const textoCTAInput = document.getElementById("textoCTA");
    const corTextoCTAInput = document.getElementById("corTextoCTA");
    const corTextoCTAColorInput = document.getElementById("corTextoCTAColor");
    const corFundoCTAInput = document.getElementById("corFundoCTA");
    const corFundoCTAColorInput = document.getElementById("corFundoCTAColor");
    const corBordaCTAInput = document.getElementById("corBordaCTA");
    const corBordaCTAColorInput = document.getElementById("corBordaCTAColor");
    const corInicioInput = document.getElementById("corInicio");
    const corInicioColorInput = document.getElementById("corInicioColor");
    const corFimInput = document.getElementById("corFim");
    const corFimColorInput = document.getElementById("corFimColor");
    const textoBtnFecharInput = document.getElementById("textoBtnFechar");
    const corBtnFecharInput = document.getElementById("corBtnFechar");
    const corBtnFecharColorInput = document.getElementById("corBtnFecharColor");
    const tipoLinkSelect = document.getElementById("tipoLink");
    const linkInput = document.getElementById("link");
    const codigoSelect = document.getElementById("codigo");
    const codigoManualInput = document.getElementById("codigoManual");
    const codigoManualContainer = document.getElementById("codigoManualContainer");
    const idSelect = document.getElementById("ID");
    const idManualInput = document.getElementById("IDManual");
    const idManualContainer = document.getElementById("IDManualContainer");
    const statusArquivo = document.getElementById("statusArquivo");
    const btnEnviarAPI = document.getElementById("btnEnviarAPI");

    // Elementos de Layout/Preview específicos do Popup
    const tituloSection = document.getElementById("tituloSection");
    const subtituloSection = document.getElementById("subtituloSection");
    const ctaSection = document.getElementById("ctaSection");
    const fundoSection = document.getElementById("fundoSection");
    const linkSection = document.getElementById("linkSection");

    // Layout 333: tamanhos de fonte e cores travados nos padrões de PADROES_333.
    // Os campos de tamanho e de cor (class="estiloEditavel" no HTML) somem do
    // formulário e o cadastro/script sai sempre com estes valores (também ao
    // importar um script 333 com outros valores).
    // Se a regra mudar, troque ESTILO_FIXO_333 para false: os campos voltam.
    const ESTILO_FIXO_333 = true;
    const PADROES_333 = {
        corInicio: "#ffffff",
        corFim: "#ffffff",
        corTitulo: "#000000",
        corSubtitulo: "#000000",
        corTextoCTA: "#ffffff",
        corFundoCTA: "#1E33DE",
        corBordaCTA: "#1E33DE",
        corBotaoFechar: "#1E33DE",
        tamanhoTitulo: "50",   // Médio -> TamanhoTitulo 2
        tamanhoSubtitulo: "22" // Pequeno -> TamanhoSubtitulo 1
    };

    function estiloTravado333() {
        return ESTILO_FIXO_333 && selecionarLayoutSelect.value === "333";
    }

    // Texto rico do layout 333 (só no subtítulo; o título é texto puro): o texto vai para o script
    // como está, com as tags abaixo, e o preview as renderiza. Outra tag (ou tag
    // com atributos) aparece como texto no preview e barra o cadastro/script.
    const TAGS_TEXTO_RICO = "<b>, <i>, <u> e <br>";
    const TAG_PERMITIDA = /^<\/?(b|strong|i|em|u)>$|^<br\s*\/?>$/i;

    function textoRicoParaHtml(texto) {
        return String(texto == null ? "" : texto)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/&lt;(\/?)(b|strong|i|em|u)&gt;/gi, "<$1$2>")
            .replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    }

    function tagsNaoPermitidas(texto) {
        return (String(texto == null ? "" : texto).match(/<\/?[a-z][^>]*>/gi) || [])
            .filter(function (tag) { return !TAG_PERMITIDA.test(tag); });
    }

    // Barras B / I / U / quebra de linha: envolvem a seleção do campo com a tag
    document.querySelectorAll(".richTextBar").forEach(function (barra) {
        const campo = document.getElementById(barra.dataset.alvo);
        barra.querySelectorAll(".richTextBtn").forEach(function (botao) {
            // mousedown sem foco: a seleção do campo não se perde
            botao.addEventListener("mousedown", function (e) { e.preventDefault(); });
            botao.addEventListener("click", function (e) {
                e.preventDefault();
                const abre = botao.dataset.abre || "";
                const fecha = botao.dataset.fecha || "";
                const valor = campo.value;
                const ini = campo.selectionStart == null ? valor.length : campo.selectionStart;
                const fim = campo.selectionEnd == null ? valor.length : campo.selectionEnd;
                campo.value = valor.slice(0, ini) + abre + valor.slice(ini, fim) + fecha + valor.slice(fim);
                campo.focus();
                campo.setSelectionRange(ini + abre.length, fim + abre.length);
                campo.dispatchEvent(new Event("input", { bubbles: true }));
            });
        });
    });

    // Campos exclusivos do layout 333 (Complemento.Icone / Complemento.TextoTag)
    const tagIconeSection = document.getElementById("tagIconeSection");
    const tagIconeCampos = document.getElementById("tagIconeCampos");
    const exibirTagCheckbox = document.getElementById("exibirTag");
    const iconeTagSelect = document.getElementById("iconeTag");
    const iconeTagManualInput = document.getElementById("iconeTagManual");
    const iconeTagManualContainer = document.getElementById("iconeTagManualContainer");
    const textoTagInput = document.getElementById("textoTag");

    // Biblioteca de ícones do layout 333: icones/icones.json (pasta ao lado desta página).
    // Para adicionar um ícone, coloque o .svg/.png em icones/ e acrescente uma entrada:
    //   { "nome": "ic_base_xxx.svg", "descricao": "Texto do select", "caminho": "ic_base_xxx.svg" }
    // - nome: valor gravado em Complemento.Icone (nome do arquivo na lib do app)
    // - caminho: imagem usada só no preview (relativa à pasta icones/, ou URL/caminho absoluto)
    const PASTA_ICONES = "icones/";
    const ICONE_PADRAO_333 = "ic_base_stethoscope.svg";
    let bibliotecaIcones = [];

    // Ícone digitado manualmente (fora da biblioteca): mostra um ícone genérico de imagem
    const ICONE_GENERICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';

    function resolverCaminhoIcone(caminho) {
        return /^(https?:|data:|\/)/i.test(caminho) ? caminho : PASTA_ICONES + caminho;
    }

    function carregarBibliotecaIcones() {
        const opcaoManual = iconeTagSelect.querySelector('option[value="manual"]');
        return fetch(PASTA_ICONES + "icones.json", { cache: "no-cache" })
            .then(function (resposta) {
                if (!resposta.ok) throw new Error("HTTP " + resposta.status);
                return resposta.json();
            })
            .then(function (lista) {
                bibliotecaIcones = (Array.isArray(lista) ? lista : [])
                    .filter(function (item) { return item && item.nome; })
                    .map(function (item) {
                        return {
                            nome: item.nome,
                            descricao: item.descricao || item.nome,
                            src: item.caminho ? resolverCaminhoIcone(item.caminho) : ""
                        };
                    });

                bibliotecaIcones.forEach(function (item) {
                    const opcao = document.createElement("option");
                    opcao.value = item.nome;
                    opcao.textContent = item.nome.replace(/\.(svg|png)$/i, "") + " - " + item.descricao;
                    iconeTagSelect.insertBefore(opcao, opcaoManual);
                });

                // Mantém o padrão anterior (estetoscópio) enquanto o usuário não escolheu outro
                if (iconeTagSelect.value === "" && !iconeTagSelect.dataset.alterado &&
                    bibliotecaIcones.some(function (item) { return item.nome === ICONE_PADRAO_333; })) {
                    iconeTagSelect.value = ICONE_PADRAO_333;
                }
            })
            .catch(function (erro) {
                console.error("Erro ao carregar a biblioteca de ícones (icones/icones.json):", erro);
                const opcaoErro = document.createElement("option");
                opcaoErro.disabled = true;
                opcaoErro.textContent = "Não foi possível carregar a biblioteca de ícones";
                iconeTagSelect.insertBefore(opcaoErro, opcaoManual);
            })
            .then(function () {
                updateTagVisibility();
            });
    }

    function htmlIconeTag(icone) {
        const item = bibliotecaIcones.find(function (i) { return i.nome === icone; });
        if (item && item.src) {
            const img = document.createElement("img");
            img.src = item.src;
            img.alt = "";
            return img.outerHTML;
        }
        return ICONE_GENERICO;
    }

    // Retorna o nome do arquivo do ícone escolhido ("" se a tag estiver desativada)
    function obterIconeTag() {
        if (!exibirTagCheckbox.checked) return "";
        let icone = iconeTagSelect.value === "manual" ? iconeTagManualInput.value.trim() : iconeTagSelect.value;
        // Sem extensão: assume .svg (padrão da lib de ícones do app)
        if (icone && !/\.(svg|png)$/i.test(icone)) {
            icone = `${icone}.svg`;
        }
        return icone;
    }

    function obterTextoTag() {
        return exibirTagCheckbox.checked ? textoTagInput.value.trim() : "";
    }
    const pushSection = document.getElementById("pushSection");

    const popupPreviewFull = document.getElementById("popupPreviewFull");
    const popupImageFull = document.getElementById("popupImageFull");
    const btnFecharFull = document.getElementById("btnFecharFull");
    const btnFecharTextoFull = document.getElementById("btnFecharTextoFull");

    const popupPreview333 = document.getElementById("popupPreview333");
    const popup333Sheet = document.getElementById("popup333Sheet");
    const popup333Image = document.getElementById("popup333Image");
    const popup333ImagePlaceholder = document.getElementById("popup333ImagePlaceholder");
    const popup333Tag = document.getElementById("popup333Tag");
    const popup333TagIcon = document.getElementById("popup333TagIcon");
    const popup333TagTexto = document.getElementById("popup333TagTexto");
    const btnFechar333 = document.getElementById("btnFechar333");
    const btnFecharTexto333 = document.getElementById("btnFecharTexto333");
    const popupTitle333 = document.getElementById("popupTitle333");
    const popupSubtitle333 = document.getElementById("popupSubtitle333");
    const popupCTA333 = document.getElementById("popupCTA333");

    const popupPreview334 = document.getElementById("popupPreview334");
    const popupImageMiddle = document.getElementById("popupImageMiddle");
    const btnFechar334 = document.getElementById("btnFechar334");
    const btnFecharTexto334 = document.getElementById("btnFecharTexto334");
    const popupTitle334 = document.getElementById("popupTitle334");
    const popupSubtitle334 = document.getElementById("popupSubtitle334");
    const popupCTA334 = document.getElementById("popupCTA334");

    const statusModal = document.getElementById("statusModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");
    const modalButton = document.getElementById("modalButton");

    // Funções auxiliares (showModal, toggleAccordion, etc. - mantidas como estão)
    function showModal(title, message, buttonText = "OK") {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalButton.textContent = buttonText;
        modalButton.type = "button";
        statusModal.style.display = "flex";
    }

    modalButton.addEventListener("click", function () {
        statusModal.style.display = "none";
    });

    const toggleAccordion = (section) => {
        const accordionContents = document.querySelectorAll(".accordionContent");
        const accordionIcons = document.querySelectorAll(".accordionIcon");
        const accordionHeaders = document.querySelectorAll(".accordionHeader");

        const content = document.getElementById(section);
        const header = document.querySelector(`[data-section="${section}"]`);
        const icon = header.querySelector(".accordionIcon");
        const isActive = header.classList.contains("active");

        accordionContents.forEach((content) => {
            content.style.display = "none";
        });

        accordionIcons.forEach((icon) => {
            icon.classList.remove("rotated");
        });

        accordionHeaders.forEach((header) => {
            header.classList.remove("active");
        });

        if (isActive) {
            return;
        }

        content.style.display = "block";
        icon.classList.add("rotated");
        header.classList.add("active");
    };

    document.querySelectorAll(".accordionHeader").forEach((header) => {
        header.addEventListener("click", function () {
            const section = this.getAttribute("data-section");
            toggleAccordion(section);
        });
    });

    // Adaptação da lógica de imagem para o fluxo do PageMethod
    imagemInput.addEventListener("change", async function (e) {
        const file = e.target.files[0];
        if (!file) {
            imagemFile = null;
            imagemPreview = "";
            atualizarImagemPreview(); // Limpa previews
            statusArquivo.textContent = "Nenhum arquivo selecionado";
            statusArquivo.style.color = "red";
            if (hdfAcao) hdfAcao.value = ''; // Limpa hdfAcao
            return;
        }

        imagemFile = file; // Atualiza a variável global/local

        try {
            // Verifica a resolução e tamanho da imagem antes de converter para Base64
            await verificarResolucaoImagem(file); // Agora espera a Promise resolver/rejeitar

            const reader = new FileReader();
            reader.onload = function (eventReader) {
                imagemPreview = eventReader.target.result;
                atualizarImagemPreview(); // Atualiza previews com a imagem carregada
                statusArquivo.textContent = `Arquivo selecionado: ${file.name}`;
                statusArquivo.style.color = "green";

                // Armazena a Base64 no HiddenField IMEDIATAMENTE.
                if (hdfAcao) {
                    hdfAcao.value = imagemPreview; // imagemPreview JÁ É o data URL (base64)
                    console.log("Imagem Base64 preenchida no hdfAcao (após seleção):", hdfAcao.value.substring(0, 50) + "...");
                }
            };
            reader.readAsDataURL(file); // Lê o arquivo como Data URL (Base64)

        } catch (error) {
            console.error("Erro na validação/conversão da imagem:", error);
            showModal("Erro", `Erro ao processar imagem: ${error.message}`);
            // Reseta tudo em caso de erro
            imagemFile = null;
            imagemPreview = "";
            atualizarImagemPreview();
            statusArquivo.textContent = "Erro no arquivo selecionado";
            statusArquivo.style.color = "red";
            if (hdfAcao) hdfAcao.value = '';
        }
    });

    // Cores e tamanhos em vigor: os do formulário, ou os padrões no 333 travado
    function estiloEfetivo() {
        if (estiloTravado333()) return PADROES_333;
        return {
            corInicio: corInicioInput.value,
            corFim: corFimInput.value,
            corTitulo: corTituloInput.value,
            corSubtitulo: corSubtituloInput.value,
            corTextoCTA: corTextoCTAInput.value,
            corFundoCTA: corFundoCTAInput.value,
            corBordaCTA: corBordaCTAInput.value,
            corBotaoFechar: corBtnFecharInput.value,
            tamanhoTitulo: tamanhoTituloSelect.value,
            tamanhoSubtitulo: tamanhoSubtituloSelect.value
        };
    }

    function updatePreview() {
        const tipoLayout = selecionarLayoutSelect.value;
        const e = estiloEfetivo(); // 333 travado: padrões, mesmo com campo escondido alterado

        // Esconde/mostra previews de acordo com o layout
        popupPreviewFull.style.display = tipoLayout === "335" ? "block" : "none";
        popupPreview333.style.display = tipoLayout === "333" ? "flex" : "none";
        popupPreview334.style.display = tipoLayout === "334" ? "flex" : "none";

        const gradiente = `linear-gradient(45deg, ${e.corInicio}, ${e.corFim})`;
        popup333Sheet.style.backgroundImage = tipoLayout === "333" ? gradiente : "none";
        popupPreview334.style.backgroundImage = tipoLayout === "334" ? gradiente : "none";

        // Texto e cor do botão fechar
        btnFecharTextoFull.textContent = textoBtnFecharInput.value;
        btnFecharTexto333.textContent = textoBtnFecharInput.value;
        btnFecharTexto334.textContent = textoBtnFecharInput.value;

        btnFecharFull.style.color = corBtnFecharInput.value;
        btnFechar334.style.color = corBtnFecharInput.value;

        // Lógica de tamanho de fonte
        const fontSizeTitle =
            e.tamanhoTitulo === "65" ? "20pt" :
                e.tamanhoTitulo === "50" ? "18pt" : "15pt";
        const fontSizeSubtitle =
            e.tamanhoSubtitulo === "32" ? "15pt" :
                e.tamanhoSubtitulo === "28" ? "14pt" : "13pt";

        // Layout 333: bottom sheet com tag, título, subtítulo, CTA e botão fechar contornado
        popupTitle333.textContent = tituloInput.value;
        popupTitle333.style.color = e.corTitulo || "#000000";
        popupTitle333.style.fontSize = fontSizeTitle;

        popupSubtitle333.innerHTML = textoRicoParaHtml(subtituloInput.value);
        popupSubtitle333.style.color = e.corSubtitulo || "#000000";
        popupSubtitle333.style.fontSize = fontSizeSubtitle;

        popupCTA333.textContent = textoCTAInput.value;
        popupCTA333.style.color = e.corTextoCTA;
        popupCTA333.style.backgroundColor = e.corFundoCTA;
        popupCTA333.style.border = `1px solid ${e.corBordaCTA || e.corFundoCTA}`;

        // Botão fechar com cor própria (BotaoLimpar.CorTexto): contornado, sem fundo
        const corFechar333 = e.corBotaoFechar || "#1E33DE";
        btnFechar333.style.color = corFechar333;
        btnFechar333.style.backgroundColor = "transparent";
        btnFechar333.style.border = `1px solid ${corFechar333}`;

        const icone = obterIconeTag();
        const textoTag = obterTextoTag();
        popup333TagIcon.innerHTML = icone ? htmlIconeTag(icone) : "";
        popup333TagTexto.textContent = textoTag;
        popup333Tag.style.display = icone || textoTag ? "inline-flex" : "none";

        // Layout 334
        popupTitle334.textContent = tituloInput.value;
        popupTitle334.style.color = corTituloInput.value;
        popupTitle334.style.fontSize = fontSizeTitle;

        popupSubtitle334.textContent = subtituloInput.value;
        popupSubtitle334.style.color = corSubtituloInput.value;
        popupSubtitle334.style.fontSize = fontSizeSubtitle;

        popupCTA334.textContent = textoCTAInput.value;
        popupCTA334.style.color = corTextoCTAInput.value;
        popupCTA334.style.backgroundColor = corFundoCTAInput.value;
        popupCTA334.style.border = `2px solid ${corBordaCTAInput.value}`;

        atualizarImagemPreview(); // Garante que a imagem esteja correta no preview
    }

    function atualizarImagemPreview() {
        if (imagemPreview) {
            popupImageFull.style.backgroundImage = `url(${imagemPreview})`;
            popupImageMiddle.style.backgroundImage = `url(${imagemPreview})`;
            popup333Image.src = imagemPreview;
            popup333Image.style.display = "block";
            popup333ImagePlaceholder.style.display = "none";
        } else {
            popupImageFull.style.backgroundImage = "none";
            popupImageMiddle.style.backgroundImage = "none";
            popup333Image.removeAttribute("src");
            popup333Image.style.display = "none";
            popup333ImagePlaceholder.style.display = "flex";
        }
    }

    // Regras da imagem por layout (mesmas do app React: PopupCreator.jsx)
    const LIMITE_IMAGEM_KB = 100;
    const REGRAS_IMAGEM_POPUP = {
        "335": { largura: 660, altura: 1267, exata: false }, // no máximo
        "334": { largura: 500, altura: 500, exata: false }, // no máximo
        "333": { largura: 603, altura: 339, exata: true } // exatamente
    };

    function descreverRegraImagem(layout) {
        const r = REGRAS_IMAGEM_POPUP[layout];
        const peso = `até ${LIMITE_IMAGEM_KB} KB`;
        if (!r) return peso;
        return `${r.exata ? "exatamente" : "até"} ${r.largura} × ${r.altura} px, ${peso}`;
    }

    // Mensagem de erro da imagem para o layout, ou "" se estiver dentro das regras
    function erroImagemPopup(layout, largura, altura, bytes) {
        const r = REGRAS_IMAGEM_POPUP[layout];
        if (r) {
            if (r.exata && (largura !== r.largura || altura !== r.altura)) {
                return `A imagem do layout ${layout} deve ter exatamente ${r.largura}x${r.altura} pixels (a selecionada tem ${largura}x${altura}).`;
            }
            if (!r.exata && (largura > r.largura || altura > r.altura)) {
                return `A resolução da imagem para o layout ${layout} não pode ultrapassar ${r.largura}x${r.altura} pixels (a selecionada tem ${largura}x${altura}).`;
            }
        }
        if (bytes > LIMITE_IMAGEM_KB * 1024) {
            return `O tamanho da imagem não pode ultrapassar ${LIMITE_IMAGEM_KB}KB (a selecionada tem ${Math.ceil(bytes / 1024)}KB).`;
        }
        return "";
    }

    const regraImagem = document.getElementById("regraImagem");
    function atualizarRegraImagem() {
        if (regraImagem) {
            regraImagem.textContent = `Layout ${selecionarLayoutSelect.value}: ${descreverRegraImagem(selecionarLayoutSelect.value)}`;
        }
    }
    atualizarRegraImagem();
    selecionarLayoutSelect.addEventListener("change", atualizarRegraImagem);

    function verificarResolucaoImagem(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error("Nenhum arquivo de imagem fornecido para verificação de resolução."));
                return;
            }

            const img = new Image();
            const tipoLayout = selecionarLayoutSelect.value;

            img.onload = () => {
                const erro = erroImagemPopup(tipoLayout, img.width, img.height, file.size);
                if (erro) {
                    showModal("Erro", erro);
                    statusArquivo.textContent = `Erro: ${erro}`;
                    statusArquivo.style.color = "red";
                    reject(new Error(erro));
                } else {
                    resolve();
                }
            };

            img.onerror = () => {
                showModal("Erro", "Erro ao carregar a imagem para verificação de resolução.");
                statusArquivo.textContent = "Erro ao carregar a imagem";
                statusArquivo.style.color = "red";
                reject(new Error("Erro ao carregar a imagem para verificação de resolução."));
            };

            img.src = URL.createObjectURL(file);
        });
    }

    function updateLayoutVisibility() {
        const tipoLayout = selecionarLayoutSelect.value;

        if (tipoLayout === "335") {
            tituloSection.style.display = "none";
            subtituloSection.style.display = "none";
            ctaSection.style.display = "none";
            fundoSection.style.display = "none";
        } else {
            tituloSection.style.display = "block";
            subtituloSection.style.display = "block";
            ctaSection.style.display = "block";
            fundoSection.style.display = "block";
        }

        // Layout 333: seção de tag/ícone
        tagIconeSection.style.display = tipoLayout === "333" ? "block" : "none";

        // Layout 333: campos de tamanho/cor escondidos (estilo travado) e texto rico
        const travado = estiloTravado333();
        document.querySelectorAll(".estiloEditavel").forEach(function (el) {
            if (el === fundoSection) return; // tratada abaixo (também some no 335)
            el.style.display = travado ? "none" : "";
        });
        if (travado) fundoSection.style.display = "none";
        document.querySelectorAll("#tituloSection .formGrid3, #subtituloSection .formGrid3").forEach(function (grid) {
            grid.classList.toggle("estiloTravado", travado);
        });
        document.getElementById("avisoEstilo333").style.display = travado ? "block" : "none";
        document.querySelectorAll(".richTextBar").forEach(function (barra) {
            barra.style.display = tipoLayout === "333" ? "flex" : "none";
        });

        updatePreview();
    }

    function updateTagVisibility() {
        tagIconeCampos.style.display = exibirTagCheckbox.checked ? "" : "none";
        iconeTagManualContainer.style.display = iconeTagSelect.value === "manual" ? "block" : "none";
        updatePreview();
    }

    function definirCor(campoTexto, campoColor, valor) {
        campoTexto.value = valor;
        campoColor.value = valor;
    }

    // Cores e tamanhos padrão do layout 333 (PADROES_333)
    function aplicarEstiloPadrao333() {
        definirCor(corInicioInput, corInicioColorInput, PADROES_333.corInicio);
        definirCor(corFimInput, corFimColorInput, PADROES_333.corFim);
        definirCor(corTituloInput, corTituloColorInput, PADROES_333.corTitulo);
        definirCor(corSubtituloInput, corSubtituloColorInput, PADROES_333.corSubtitulo);
        definirCor(corTextoCTAInput, corTextoCTAColorInput, PADROES_333.corTextoCTA);
        definirCor(corFundoCTAInput, corFundoCTAColorInput, PADROES_333.corFundoCTA);
        definirCor(corBordaCTAInput, corBordaCTAColorInput, PADROES_333.corBordaCTA);
        definirCor(corBtnFecharInput, corBtnFecharColorInput, PADROES_333.corBotaoFechar);
        tamanhoTituloSelect.value = PADROES_333.tamanhoTitulo;
        tamanhoSubtituloSelect.value = PADROES_333.tamanhoSubtitulo;
    }

    // Valores padrão do novo layout 333: fundo branco, textos escuros e CTA azul
    function aplicarPadroesLayout333() {
        aplicarEstiloPadrao333();
        textoBtnFecharInput.value = "Agora Não";
    }

    function updateLinkTypesVisibility() {
        const tipoLink = tipoLinkSelect.value;
        linkSection.style.display = tipoLink === "2" ? "block" : "none";
        pushSection.style.display = tipoLink === "3" ? "block" : "none";
    }

    function updateManualInputsVisibility() {
        codigoManualContainer.style.display = codigoSelect.value === "manual" ? "block" : "none";
        idManualContainer.style.display = idSelect.value === "manual" ? "block" : "none";
    }

    function validarFormatoHex(cor) {
        if (!cor || cor === "") return true;
        if (!cor.startsWith("#") || cor.length !== 7) return false;
        const hexRegex = /^#[0-9A-Fa-f]{6}$/;
        return hexRegex.test(cor);
    }

    function obterNomeAmigavel(idCampo) {
        const mapeamento = {
            corTitulo: "cor do título",
            corSubtitulo: "cor do subtítulo",
            corTextoCTA: "cor do texto da CTA",
            corInicio: "cor de início",
            corFim: "cor de fim",
            corFundoCTA: "cor de fundo da CTA",
            corBordaCTA: "cor da borda da CTA",
            corBtnFechar: "cor do botão fechar",
        };
        return mapeamento[idCampo] || idCampo;
    }

    function verificarComprimentoCor(cor, nomeCampo) {
        if (cor.length === 0) return true;
        if (!validarFormatoHex(cor)) {
            showModal("Erro", `A cor do campo ${nomeCampo} deve ser um valor hexadecimal válido (ex: #FF0000). Por favor, corrija!`);
            return false;
        }
        return true;
    }

    function verificarContrasteCores(corFundo, corTexto, tipoTexto) {
        if (!corFundo || !corTexto) return true;
        if (corFundo.toLowerCase() === corTexto.toLowerCase()) {
            showModal("Erro", `A cor de fundo e a cor do ${tipoTexto} não podem ser iguais, pois o texto ficará invisível.`);
            return false;
        }
        return true;
    }

    // Validação do formulário (preparada para ser chamada antes do AJAX)
    async function validarFormularioCompleto() { // Tornada async para esperar 'verificarResolucaoImagem'
        // Validação da imagem (tamanho e resolução)
        if (imagemFile) {
            try {
                await verificarResolucaoImagem(imagemFile); // Espera a validação da imagem
            } catch (error) {
                // Erro já foi exibido por verificarResolucaoImagem
                return false;
            }
        } else {
            showModal("Erro", "É necessário selecionar uma imagem.");
            return false;
        }

        // Validação de campos obrigatórios
        if (!numeroAcaoInput.value) {
            showModal("Erro", "É necessário informar o número de ação.");
            return false;
        }

        // Validações de comprimento e contraste de cores
        const tipoLayout = selecionarLayoutSelect.value;
        if (tipoLayout !== "335") { // Apenas para layouts que têm texto e cores editáveis
            if (tituloInput.value.length === 0) { // Título é obrigatório para layouts com texto
                showModal("Erro", "É necessário informar o título.");
                return false;
            }
            if (tituloInput.value.length > 50) { // MaxLength no HTML é 50
                showModal("Erro", "O título não pode ultrapassar 50 caracteres!");
                return false;
            }
            if (tipoLayout !== "333" && subtituloInput.value.length > 90) { // 333: sem limite
                showModal("Erro", "O subtítulo não pode ultrapassar 90 caracteres!");
                return false;
            }
            if (tipoLayout === "333") {
                // Texto rico só no subtítulo
                const invalidas = tagsNaoPermitidas(subtituloInput.value);
                if (invalidas.length) {
                    showModal("Erro", "O subtítulo tem tag HTML não permitida: " + invalidas.join(" ") + ". Use só " + TAGS_TEXTO_RICO + ".");
                    return false;
                }
            }
            if (textoCTAInput.value.length === 0) {
                showModal("Erro", "É necessário informar o texto do botão CTA.");
                return false;
            }
            if (tipoLayout === "333" && exibirTagCheckbox.checked && !obterIconeTag() && !obterTextoTag()) {
                showModal("Erro", "A tag está ativada, mas sem ícone e sem texto. Preencha ao menos um deles ou desmarque \"Exibir tag com ícone\".");
                return false;
            }
        }

        // As validações de cores e contraste devem ser feitas apenas se o layout não for 335
        if (tipoLayout !== "335") {
            const cores = [
                { valor: corTituloInput.value, nome: "corTitulo" },
                { valor: corSubtituloInput.value, nome: "corSubtitulo" },
                { valor: corTextoCTAInput.value, nome: "corTextoCTA" },
                { valor: corInicioInput.value, nome: "corInicio" },
                { valor: corFimInput.value, nome: "corFim" },
                { valor: corFundoCTAInput.value, nome: "corFundoCTA" },
                { valor: corBordaCTAInput.value, nome: "corBordaCTA" },
                { valor: corBtnFecharInput.value, nome: "corBtnFechar" },
            ];

            for (const cor of cores) {
                if (!verificarComprimentoCor(cor.valor, obterNomeAmigavel(cor.nome))) {
                    return false;
                }
            }

            if (!verificarContrasteCores(corInicioInput.value, corTituloInput.value, "título")) return false;
            if (!verificarContrasteCores(corFimInput.value, corTituloInput.value, "título")) return false;
            if (!verificarContrasteCores(corInicioInput.value, corSubtituloInput.value, "subtítulo")) return false;
            if (!verificarContrasteCores(corFimInput.value, corSubtituloInput.value, "subtítulo")) return false;
            if (!verificarContrasteCores(corFundoCTAInput.value, corTextoCTAInput.value, "texto CTA")) return false;
            if (!verificarContrasteCores(corInicioInput.value, corBtnFecharInput.value, "botão fechar")) return false;
        } else {
            // Para layout 335, o texto do botão fechar ainda pode ser relevante
            if (textoBtnFecharInput.value.length === 0) {
                showModal("Erro", "É necessário informar o texto do botão fechar.");
                return false;
            }
        }

        const tipoLink = tipoLinkSelect.value;
        if (tipoLink === "2") {
            if (!linkInput.value) {
                showModal("Erro", "É necessário informar um link de redirecionamento.");
                return false;
            }
        } else if (tipoLink === "3") {
            let idCAT = idSelect.value;
            if (idCAT === "manual") {
                idCAT = idManualInput.value;
            }
            if (!idCAT) { // Removido 'Selecione uma categoria...' pois PageMethods já trata nulos.
                showModal("Erro", "É necessário informar um ID de redirecionamento.");
                return false;
            }
        }
        return true;
    }

    function prepararDadosAPISync() {
        const tipoLayout = selecionarLayoutSelect.value;

        let tituloFinal = tipoLayout === "335" ? "" : tituloInput.value;
        let subtituloFinal = tipoLayout === "335" ? "" : subtituloInput.value;
        let textoCTAFinal = tipoLayout === "335" ? "" : textoCTAInput.value;
        let corTituloFinal = tipoLayout === "335" ? "" : corTituloInput.value;
        let corSubtituloFinal = tipoLayout === "335" ? "" : corSubtituloInput.value;
        let corTextoCTAFinal = tipoLayout === "335" ? "" : corTextoCTAInput.value;
        let corFundoCTAFinal = tipoLayout === "335" ? "" : corFundoCTAInput.value;
        let corBordaCTAFinal = tipoLayout === "335" ? "" : corBordaCTAInput.value;
        let corInicioFinal = tipoLayout === "335" ? "" : corInicioInput.value;
        let corFimFinal = tipoLayout === "335" ? "" : corFimInput.value;

        let tamanhoTituloForm = tamanhoTituloSelect.value;
        let tamanhoSubtituloForm = tamanhoSubtituloSelect.value;
        let corBotaoFecharFinal = corBtnFecharInput.value;

        // 333 com estilo travado: cores e tamanhos sempre os padrões
        if (estiloTravado333()) {
            corTituloFinal = PADROES_333.corTitulo;
            corSubtituloFinal = PADROES_333.corSubtitulo;
            corTextoCTAFinal = PADROES_333.corTextoCTA;
            corFundoCTAFinal = PADROES_333.corFundoCTA;
            corBordaCTAFinal = PADROES_333.corBordaCTA;
            corInicioFinal = PADROES_333.corInicio;
            corFimFinal = PADROES_333.corFim;
            corBotaoFecharFinal = PADROES_333.corBotaoFechar;
            tamanhoTituloForm = PADROES_333.tamanhoTitulo;
            tamanhoSubtituloForm = PADROES_333.tamanhoSubtitulo;
        }

        let setTamanhoTitulo = "1";
        if (tamanhoTituloForm === "50") setTamanhoTitulo = "2";
        else if (tamanhoTituloForm === "65") setTamanhoTitulo = "3";

        let setTamanhoSubtitulo = "1";
        if (tamanhoSubtituloForm === "28") setTamanhoSubtitulo = "2";
        else if (tamanhoSubtituloForm === "32") setTamanhoSubtitulo = "3";

        const tipoLink = tipoLinkSelect.value;
        let idCATFinal = "";
        let codigoFinal = "";
        let metodo = "";
        let linkValue = "";

        if (tipoLink === "1") {
            codigoFinal = "";
            idCATFinal = "0";
            metodo = "";
        } else if (tipoLink === "2") {
            idCATFinal = "0";
            metodo = "Link";
            linkValue = linkInput.value || "";
            if (codigoSelect.value === "manual") {
                codigoFinal = codigoManualInput.value;
            } else {
                codigoFinal = codigoSelect.value;
            }
        } else if (tipoLink === "3") {
            codigoFinal = "";
            metodo = "PshDpLink";
            if (idSelect.value === "manual") {
                idCATFinal = idManualInput.value;
            } else {
                idCATFinal = idSelect.value;
            }
        }

        function removerCaracteresIndesejados(texto) {
            if (!texto) return "";
            texto = texto.replace(/R\$(?=[\[\]'"`]\S)/g, "");
            return texto.replace(/[\[\]'"`]/g, "");
        }

        tituloFinal = removerCaracteresIndesejados(tituloFinal);
        subtituloFinal = removerCaracteresIndesejados(subtituloFinal);

        // Layout 333: ícone/tag no Complemento
        const iconeFinal = tipoLayout === "333" ? obterIconeTag() : "";
        const textoTagFinal = tipoLayout === "333" ? removerCaracteresIndesejados(obterTextoTag()) : "";

        const imagemBase64 = hdfAcao ? hdfAcao.value : ""; // Pega a imagem Base64 já convertida

        const dadosJSON = {
            TipoAcao: 0, // TipoAcao para Popup
            NumeroAcao: parseInt(numeroAcaoInput.value),
            ImagemBase64: imagemBase64,
            TipoLayout: parseInt(tipoLayout),
            Titulo: tituloFinal,
            Subtitulo: subtituloFinal,
            TextoCTA: textoCTAFinal,
            CorTitulo: corTituloFinal,
            CorSubtitulo: corSubtituloFinal,
            CorTextoCTA: corTextoCTAFinal,
            CorFundoCTA: corFundoCTAFinal,
            CorBordaCTA: corBordaCTAFinal,
            CorInicio: corInicioFinal,
            CorFim: corFimFinal,
            Metodo: metodo,
            Link: linkValue,
            Codigo: codigoFinal,
            IdCAT: parseInt(idCATFinal),
            TamanhoTitulo: setTamanhoTitulo,
            TamanhoSubtitulo: setTamanhoSubtitulo,
            TextoBotaoFechar: textoBtnFecharInput.value,
            CorBotaoFechar: corBotaoFecharFinal,
            Icone: iconeFinal,
            TextoTag: textoTagFinal
        };
        return dadosJSON;
    }

    // --- FUNÇÃO PRINCIPAL PARA ENVIAR DADOS DO POPUP VIA PAGEMETHOD ---
    async function enviarDadosPopup() {
        // Desabilita o botão e mostra o spinner
        if (btnEnviarAPI) {
            btnEnviarAPI.innerHTML = '<div class="loadingSpinner"></div> Enviando...';
            btnEnviarAPI.disabled = true;
            btnEnviarAPI.classList.add("btnLoading");
        }

        try {
            // Valida o formulário, aguardando a validação assíncrona da imagem.
            const isValid = await validarFormularioCompleto();
            if (!isValid) {
                // A validação já exibiu o modal de erro e reabilitou o botão no finally da validação.
                return;
            }

            const dadosParaEnviar = prepararDadosAPISync(); // Prepara o objeto JSON

            if (!dadosParaEnviar) {
                showModal("Erro", "Falha na preparação dos dados. Dados JSON nulos.");
                return;
            }

            const dadosJsonString = JSON.stringify(dadosParaEnviar);
            console.log("Chamando PageMethod para Popup com JSON:", dadosJsonString.substring(0, 100) + "...");

            // Verifica se PageMethods e o método específico estão disponíveis.
            if (typeof PageMethods === 'undefined' || !PageMethods.ProcessarDadosDoFormularioPopup) {
                console.error("PageMethods.ProcessarDadosDoFormularioPopup não está disponível.");
                showModal("Erro", "Erro interno: Serviço de comunicação com o servidor não encontrado para Popup.");
                return;
            }

            // Chamada ao PageMethod específico do Popup
            PageMethods.ProcessarDadosDoFormularioPopup(
                dadosJsonString,
                function (response) { // onSuccess callback
                    console.log("Resposta do PageMethod do Popup:", response);
                    try {
                        const result = JSON.parse(response);
                        if (result.success) {
                            showModal("Sucesso!", result.message || "Dados do Popup enviados com sucesso.");
                        } else {
                            showModal("Erro", result.message || "Ocorreu um erro ao enviar os dados do Popup.");
                        }
                    } catch (parseError) {
                        console.error("Erro ao analisar resposta JSON do PageMethod:", parseError, response);
                        showModal("Erro", "Erro ao processar resposta do servidor. Contate o suporte.");
                    }
                },
                function (error) { // onFailure callback
                    console.error("Erro no PageMethod ProcessarDadosDoFormularioPopup:", error.get_message());
                    showModal("Erro", `Erro no servidor ao enviar Popup: ${error.get_message()}`);
                }
            );

        } catch (error) {
            console.error("Erro inesperado na função enviarDadosPopup:", error);
            showModal("Erro", `Falha inesperada ao enviar dados do Popup: ${error.message}`);
        } finally {
            // Reabilita o botão após a conclusão (sucesso ou falha) da chamada AJAX.
            // Um pequeno atraso pode ser útil para o feedback visual.
            if (btnEnviarAPI) {
                setTimeout(() => {
                    btnEnviarAPI.innerHTML = "Enviar para API";
                    btnEnviarAPI.disabled = false;
                    btnEnviarAPI.classList.remove("btnLoading");
                }, 500);
            }
        }
    }

    // Event Listeners para os campos de cores
    corTituloColorInput.addEventListener("input", function () {
        corTituloInput.value = this.value;
        updatePreview();
    });

    corTituloInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corTituloColorInput.value = this.value;
            updatePreview();
        }
    });

    corSubtituloColorInput.addEventListener("input", function () {
        corSubtituloInput.value = this.value;
        updatePreview();
    });

    corSubtituloInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corSubtituloColorInput.value = this.value;
            updatePreview();
        }
    });

    corTextoCTAColorInput.addEventListener("input", function () {
        corTextoCTAInput.value = this.value;
        updatePreview();
    });

    corTextoCTAInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corTextoCTAColorInput.value = this.value;
            updatePreview();
        }
    });

    corFundoCTAColorInput.addEventListener("input", function () {
        corFundoCTAInput.value = this.value;
        updatePreview();
    });

    corFundoCTAInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corFundoCTAColorInput.value = this.value;
            updatePreview();
        }
    });

    corBordaCTAColorInput.addEventListener("input", function () {
        corBordaCTAInput.value = this.value;
        updatePreview();
    });

    corBordaCTAInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corBordaCTAColorInput.value = this.value;
            updatePreview();
        }
    });

    corInicioColorInput.addEventListener("input", function () {
        corInicioInput.value = this.value;
        updatePreview();
    });

    corInicioInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corInicioColorInput.value = this.value;
            updatePreview();
        }
    });

    corFimColorInput.addEventListener("input", function () {
        corFimInput.value = this.value;
        updatePreview();
    });

    corFimInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corFimColorInput.value = this.value;
            updatePreview();
        }
    });

    corBtnFecharColorInput.addEventListener("input", function () {
        corBtnFecharInput.value = this.value;
        updatePreview();
    });

    corBtnFecharInput.addEventListener("input", function () {
        if (validarFormatoHex(this.value)) {
            corBtnFecharColorInput.value = this.value;
            updatePreview();
        }
    });

    tituloInput.addEventListener("input", updatePreview);
    subtituloInput.addEventListener("input", updatePreview);
    textoCTAInput.addEventListener("input", updatePreview);
    textoBtnFecharInput.addEventListener("input", updatePreview);

    tamanhoTituloSelect.addEventListener("change", updatePreview);
    tamanhoSubtituloSelect.addEventListener("change", updatePreview);

    selecionarLayoutSelect.addEventListener("change", function () {
        if (this.value === "333") {
            aplicarPadroesLayout333();
        }
        updateLayoutVisibility();
        updatePreview();
    });

    exibirTagCheckbox.addEventListener("change", updateTagVisibility);
    iconeTagSelect.addEventListener("change", function () {
        iconeTagSelect.dataset.alterado = "1";
        updateTagVisibility();
    });
    iconeTagManualInput.addEventListener("input", updatePreview);
    textoTagInput.addEventListener("input", updatePreview);

    tipoLinkSelect.addEventListener("change", updateLinkTypesVisibility);

    codigoSelect.addEventListener("change", updateManualInputsVisibility);
    idSelect.addEventListener("change", updateManualInputsVisibility);

    // Associa o evento de clique do botão à nova função AJAX
    btnEnviarAPI.addEventListener("click", enviarDadosPopup);

    // ===== Baixar Script (SQL) =====
    // Mesmo modelo usado pelo app React (modeloPopUp.json); se ele mudar, atualize aqui também.
    const MODELO_SCRIPT = "-- substituindo ação PopUp cadastrada\n\nDELETE from INFORMAC_POPUP_ACO where NUM_ACA = ${numeroAcao}\n\n-- Cadastrando nova ação\n\n declare  @str varchar(max) = '${ImagemEmBase64}'\ndeclare @img varbinary(max) = (SELECT cast('' as xml).value('xs:base64Binary(sql:variable( \"@str\"))', 'varbinary(max)'))\n\nINSERT INTO INFORMAC_POPUP_ACO (\nNUM_ACA,\nIDT_TIP_MNU,\nIDT_RCU_ITF,\nIDT_FUN,\nIDT_PRX_PAS,\nCTD_IMG_ACA,\nDTA_GRV_REG,\nNOM_RCU_ACA_CMC )\n VALUES (\n${numeroAcao}, \n7, \n${tipoLayout}, \n0, \n0, \n@img, \ngetdate(), \n'{\"Titulo\":\"${titulo}\",\"Valor\":{\"ItemCard\":{\"IdTipoRecurso\":${tipoLayout},\"ProximoPasso\":0,\"IdentificadorAcao\":${numeroAcao},\"NumeroSequencialPessoa\":0,\"CodigoProduto\":0,\"IdentificadorMensagem\":\"\",\"BotaoLimpar\":{\"Texto\":\"${textoBotaoFechar}\",\"Icone\":\"aco_close_icon.png\",\"CorTexto\":\"${corBotaoFechar}\"},\"ImagemFundo\":{\"Imagem\":null,\"CorInicio\":\"${corInicio}\",\"CorFim\":\"${corFim}\",\"CorTitulo\":\"${corTitulo}\",\"CorSubTitulo\":\"${corSubtitulo}\",\"CorTextoCta\":\"${corTextoCTA}\",\"CorFundoCta\":\"${corFundoCTA}\",\"CorBordaCta\":\"${corBordaCTA}\"},\"Complemento\":{${complementoIcone}\"SubTitulo\":\"${subtitulo}\",\"TextoCta\":\"${textoCTA}\",\"TamanhoTitulo\":${tamanhotitulo},\"TamanhoSubtitulo\":${tamanhosubtitulo}},\"Navegacao\":{\"Metodo\":\"${metodo}\",\"Link\":\"${link}\",\"TituloPopUp\":\"\",\"CodMensagemAlerta\":\"${codigo}\",\"MensagemAlerta\":\"\",\"Payload\":{\"IdtCat\":${idCAT},\"CodPdt\":0,\"NumDnd\":0,\"NumCta\":0,\"NumPes\":0,\"ExibirAlertaErro\":true}}}},\"Visivel\":true}')";

    // Escapa um texto para dentro de uma string JSON que fica dentro de um literal SQL ('...').
    function escaparTextoScript(valor) {
        if (valor === null || valor === undefined) return "";
        return JSON.stringify(String(valor)).slice(1, -1).replace(/'/g, "''");
    }

    function numeroScript(valor) {
        const n = parseInt(valor, 10);
        return Number.isFinite(n) ? String(n) : "0";
    }

    function montarScriptSQL(valores) {
        return MODELO_SCRIPT.replace(/\$\{(\w+)\}/g, function (marcador, nome) {
            if (!Object.prototype.hasOwnProperty.call(valores, nome)) {
                throw new Error("Campo sem valor no modelo do script: " + nome);
            }
            return valores[nome];
        });
    }

    function baixarArquivoTexto(nomeArquivo, conteudo) {
        const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = nomeArquivo;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
    }

    // Gera o .txt com o SQL a partir dos mesmos dados enviados para a API
    async function baixarScriptPopup() {
        const isValid = await validarFormularioCompleto();
        if (!isValid) return;
        try {
            const dados = prepararDadosAPISync();
            // Complemento: no 333 leva Icone + TextoTag; nos demais, Icone vazio (como no app React)
            const complementoIcone = dados.TipoLayout === 333
                ? '"Icone":"' + escaparTextoScript(dados.Icone) + '","TextoTag":"' + escaparTextoScript(dados.TextoTag) + '",'
                : '"Icone":"",';
            const script = montarScriptSQL({
                ImagemEmBase64: (dados.ImagemBase64 || "").split(",").pop(),
                numeroAcao: numeroScript(dados.NumeroAcao),
                tipoLayout: numeroScript(dados.TipoLayout),
                titulo: escaparTextoScript(dados.Titulo),
                subtitulo: escaparTextoScript(dados.Subtitulo),
                textoCTA: escaparTextoScript(dados.TextoCTA),
                corTitulo: escaparTextoScript(dados.CorTitulo),
                corSubtitulo: escaparTextoScript(dados.CorSubtitulo),
                corTextoCTA: escaparTextoScript(dados.CorTextoCTA),
                corFundoCTA: escaparTextoScript(dados.CorFundoCTA),
                corBordaCTA: escaparTextoScript(dados.CorBordaCTA),
                corInicio: escaparTextoScript(dados.CorInicio),
                corFim: escaparTextoScript(dados.CorFim),
                metodo: escaparTextoScript(dados.Metodo),
                link: escaparTextoScript(dados.Link),
                codigo: escaparTextoScript(dados.Codigo),
                idCAT: numeroScript(dados.IdCAT),
                tamanhotitulo: numeroScript(dados.TamanhoTitulo),
                tamanhosubtitulo: numeroScript(dados.TamanhoSubtitulo),
                textoBotaoFechar: escaparTextoScript(dados.TextoBotaoFechar),
                corBotaoFechar: escaparTextoScript(dados.CorBotaoFechar),
                complementoIcone: complementoIcone
            });
            const nomeArquivo = "script_popup_" + dados.NumeroAcao + ".txt";
            baixarArquivoTexto(nomeArquivo, script);
            showModal("Script gerado", "Download do arquivo " + nomeArquivo + " iniciado.");
        } catch (error) {
            console.error("Erro ao gerar o script do popup:", error);
            showModal("Erro", "Falha ao gerar o script: " + error.message);
        }
    }

    const btnBaixarScript = document.getElementById("btnBaixarScript");
    if (btnBaixarScript) {
        btnBaixarScript.addEventListener("click", baixarScriptPopup);
    }

    // ===== Mockup iPhone 13: reduz o aparelho para caber na coluna =====
    (function iniciarMockupIphone13() {
        const outer = document.getElementById("iphone13Outer");
        const device = document.getElementById("iphone13Device");
        if (!outer || !device) return;

        const DEVICE_H = 876; // 844 de tela + bordas
        const LAYOUT_W = 428; // 422 do aparelho + botões laterais
        const MARGEM_VERTICAL = 32; // folga para o aparelho caber inteiro na janela
        const ALTURA_MINIMA = 420; // nunca reduz abaixo disso (janelas muito baixas rolam)

        function ajustarEscala() {
            const disponivel = outer.clientWidth;
            if (disponivel <= 0) return;
            // Também cabe na altura da janela (notebooks com escala 125%/150%)
            const alturaDisponivel = Math.max(window.innerHeight - MARGEM_VERTICAL, ALTURA_MINIMA);
            const escala = Math.min(1, disponivel / LAYOUT_W, alturaDisponivel / DEVICE_H);
            device.style.transform = `translateX(-50%) scale(${escala})`;
            outer.style.height = `${DEVICE_H * escala}px`;
        }

        ajustarEscala();
        if (typeof ResizeObserver !== "undefined") {
            new ResizeObserver(ajustarEscala).observe(outer);
        }
        window.addEventListener("resize", ajustarEscala);
    })();

    // Relógio da barra de status do mockup
    const phoneTime = document.getElementById("phoneTime");
    function updatePhoneTime() {
        if (!phoneTime) return;
        phoneTime.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }
    updatePhoneTime();
    setInterval(updatePhoneTime, 60000);

    // ===== Importar script (.txt) para edição =====
    // Lê um script já gerado (Baixar Script daqui ou do app React) e preenche o formulário;
    // o preview passa a mostrar a ação importada.
    // Mesma leitura do app React (components/scriptAcaoParser.js): se mudar lá, atualize aqui.
    const ImportarScriptAcao = (function () {
        function detectarTipo(texto) {
            if (/MENU_ACO_MBK/i.test(texto)) return "card";
            if (/INFORMAC_POPUP_ACO/i.test(texto)) return "popup";
            return null;
        }

        function extrairBase64(texto) {
            const match = texto.match(/@str\s+varchar\(max\)\s*=\s*'([^']+)'/i);
            return match ? match[1].replace(/\s+/g, "") : "";
        }

        // MIME pelo início do base64; "" se não for base64 válido (ex.: placeholder 'imagemembase64')
        function detectarMime(base64) {
            if (!base64) return "";
            if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0) return "";
            if (base64.indexOf("/9j/") === 0) return "image/jpeg";
            if (base64.indexOf("R0lGOD") === 0) return "image/gif";
            if (base64.indexOf("UklGR") === 0) return "image/webp";
            return "image/png";
        }

        // Corrige cores coladas com prefixo "hashtag" (ex.: "hashtag#ffffff") ou sem "#"
        function normalizarCor(valor, avisos) {
            if (typeof valor !== "string") return "";
            let cor = valor.trim();
            if (/^hashtag/i.test(cor)) {
                cor = cor.replace(/^hashtag/i, "");
                avisos.add('Cores com prefixo "hashtag#" foram corrigidas para "#".');
            }
            if (/^[0-9A-Fa-f]{6}$/.test(cor)) cor = "#" + cor;
            return cor;
        }

        function extrairJson(texto) {
            // Literal SQL '...{"Titulo"...}...': aceita espaços, aspas escapadas (\") e aspas do SQL ('')
            const match = texto.match(/'\s*(\{\s*\\?"Titulo[\s\S]*?\})\s*'(?!')/i);
            if (!match) throw new Error("Não consegui encontrar o JSON no script.");
            let json = match[1].replace(/''/g, "'");
            if (/^\{\s*\\"/.test(json)) json = json.replace(/\\"/g, '"');
            try {
                return JSON.parse(json);
            } catch (e) {
                throw new Error("JSON do script inválido: " + e.message);
            }
        }

        function texto(v) {
            return v === undefined || v === null ? "" : String(v);
        }

        // Retorna { tipo, dados, avisos }; lança Error se não conseguir ler
        function parse(conteudo) {
            const script = String(conteudo || "").trim();
            if (!script) throw new Error("Cole ou selecione o conteúdo do script gerado.");
            const tipo = detectarTipo(script);
            if (!tipo) throw new Error("Não consegui detectar se o script é de card ou popup.");

            const json = extrairJson(script);
            const itemCard = (json && json.Valor && json.Valor.ItemCard) || {};
            const imagemFundo = itemCard.ImagemFundo || {};
            const complemento = itemCard.Complemento || {};
            const navegacao = itemCard.Navegacao || {};
            const payload = navegacao.Payload || {};
            const botao = itemCard.BotaoLimpar || {};

            const avisos = new Set();
            const cor = function (v) { return normalizarCor(v, avisos); };
            const numero = script.match(/VALUES\s*\(\s*([0-9]+)/i);
            const layout = script.match(/VALUES\s*\(\s*[0-9]+\s*,\s*7\s*,\s*([0-9]+)/i);

            const base64 = extrairBase64(script);
            const mime = detectarMime(base64);
            if (!mime) avisos.add("A imagem do script não é um base64 válido; ela não foi carregada.");

            const dados = {
                numeroAcao: numero ? numero[1] : texto(itemCard.IdentificadorAcao),
                layout: layout ? layout[1] : texto(itemCard.IdTipoRecurso),
                imagemBase64: mime ? base64 : "",
                imagemMime: mime,
                imagemSrc: mime ? "data:" + mime + ";base64," + base64 : "",
                titulo: texto(json.Titulo),
                subtitulo: texto(complemento.SubTitulo),
                textoCTA: texto(complemento.TextoCta),
                icone: texto(complemento.Icone),
                textoTag: texto(complemento.TextoTag),
                tamanhoTitulo: texto(complemento.TamanhoTitulo),
                tamanhoSubtitulo: texto(complemento.TamanhoSubtitulo),
                corTitulo: cor(imagemFundo.CorTitulo),
                corSubtitulo: cor(imagemFundo.CorSubTitulo),
                corTextoCTA: cor(imagemFundo.CorTextoCta),
                corFundoCTA: cor(imagemFundo.CorFundoCta),
                corBordaCTA: cor(imagemFundo.CorBordaCta),
                corInicio: cor(imagemFundo.CorInicio),
                corFim: cor(imagemFundo.CorFim),
                metodo: texto(navegacao.Metodo),
                link: texto(navegacao.Link),
                codigo: texto(navegacao.CodMensagemAlerta),
                idCAT: payload.IdtCat !== undefined && payload.IdtCat !== null ? texto(payload.IdtCat) : "",
                textoBtnFechar: texto(botao.Texto),
                corBtnFechar: cor(botao.CorTexto)
            };
            return { tipo: tipo, dados: dados, avisos: Array.from(avisos) };
        }

        // base64 do script -> File (para as validações de imagem funcionarem como no upload)
        function base64ParaArquivo(base64, mime, nomeBase) {
            const binario = atob(base64);
            const bytes = new Uint8Array(binario.length);
            for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
            const extensao = (mime.split("/")[1] || "png").replace("jpeg", "jpg");
            return new File([bytes], nomeBase + "." + extensao, { type: mime });
        }

        return { parse: parse, base64ParaArquivo: base64ParaArquivo };
    })();

    // Preenche um campo de cor (texto + seletor); o seletor só aceita #RRGGBB
    function definirCorImportada(campoTexto, campoColor, valor) {
        campoTexto.value = valor;
        if (/^#[0-9A-Fa-f]{6}$/.test(valor)) campoColor.value = valor;
    }

    function existeOpcao(select, valor) {
        return Array.prototype.some.call(select.options, function (o) { return o.value === valor && !o.disabled; });
    }

    // Navegacao do script -> tipo de link e selects ("1" sem redirecionamento, "2" Link, "3" Push Deep Link).
    // Código fora das opções vai para o campo manual; ID fora das categorias vira uma opção extra.
    function aplicarNavegacaoImportada(d) {
        linkInput.value = "";
        codigoSelect.value = "";
        codigoManualInput.value = "";
        idSelect.value = "";
        idManualInput.value = "";
        if (d.metodo === "Link") {
            tipoLinkSelect.value = "2";
            linkInput.value = d.link;
            if (!d.codigo || existeOpcao(codigoSelect, d.codigo)) {
                codigoSelect.value = d.codigo;
            } else {
                codigoSelect.value = "manual";
                codigoManualInput.value = d.codigo;
            }
        } else if (d.metodo === "PshDpLink") {
            tipoLinkSelect.value = "3";
            if (!d.idCAT || existeOpcao(idSelect, d.idCAT)) {
                idSelect.value = d.idCAT;
            } else if (existeOpcao(idSelect, "manual")) {
                idSelect.value = "manual";
                idManualInput.value = d.idCAT;
            } else {
                // As categorias vêm da API e o select não tem opção manual:
                // acrescenta o ID do script para não perdê-lo
                const opcao = document.createElement("option");
                opcao.value = d.idCAT;
                opcao.textContent = d.idCAT + " (do script importado)";
                idSelect.appendChild(opcao);
                idSelect.value = d.idCAT;
            }
        } else {
            tipoLinkSelect.value = "1";
        }
    }

    function iniciarImportacaoScript(tipo, layoutsValidos, aplicar) {
        const NOMES = { card: "Card", popup: "Popup" };
        const modal = document.getElementById("importarModal");
        if (!modal) return;
        const faixaTexto = document.getElementById("importarFaixaTexto");
        const avisosBox = document.getElementById("importarAvisos");
        const dropzone = document.getElementById("importarDropzone");
        const dropzoneTexto = document.getElementById("importarDropzoneTexto");
        const inputArquivo = document.getElementById("importarArquivo");
        const conteudo = document.getElementById("importarConteudo");
        const erroBox = document.getElementById("importarErro");
        const btnConfirmar = document.getElementById("btnConfirmarImportar");
        const dropzoneTextoPadrao = dropzoneTexto.innerHTML;
        let nomeArquivo = "";

        function mostrarErro(mensagem, link) {
            erroBox.textContent = mensagem || "";
            if (link) {
                const a = document.createElement("a");
                a.href = link.href;
                a.textContent = link.texto;
                erroBox.appendChild(document.createTextNode(" "));
                erroBox.appendChild(a);
            }
            erroBox.style.display = mensagem ? "" : "none";
        }

        function atualizarBotao() {
            btnConfirmar.disabled = !conteudo.value.trim();
        }

        function abrir() {
            conteudo.value = "";
            nomeArquivo = "";
            dropzoneTexto.innerHTML = dropzoneTextoPadrao;
            mostrarErro("");
            atualizarBotao();
            modal.style.display = "flex";
            conteudo.focus();
        }

        function fechar() {
            modal.style.display = "none";
        }

        function lerArquivo(arquivo) {
            if (!arquivo) return;
            const leitor = new FileReader();
            leitor.onload = function () {
                conteudo.value = leitor.result;
                nomeArquivo = arquivo.name;
                dropzoneTexto.textContent = arquivo.name + " carregado. Clique para trocar.";
                mostrarErro("");
                atualizarBotao();
            };
            leitor.onerror = function () { mostrarErro("Não consegui ler o arquivo."); };
            leitor.readAsText(arquivo, "utf-8");
        }

        function importar() {
            let resultado;
            try {
                resultado = ImportarScriptAcao.parse(conteudo.value);
            } catch (e) {
                mostrarErro(e.message);
                return;
            }
            if (resultado.tipo !== tipo) {
                // Mesma página (Form.aspx ou index.html) na pasta do outro tipo
                const pagina = window.location.pathname.split("/").pop() || "Form.aspx";
                mostrarErro("Este script é de " + NOMES[resultado.tipo] + ", não de " + NOMES[tipo] + ".", {
                    href: "../" + NOMES[resultado.tipo] + "/" + pagina,
                    texto: "Abrir a tela de " + NOMES[resultado.tipo]
                });
                return;
            }
            const d = resultado.dados;
            if (layoutsValidos.indexOf(d.layout) === -1) {
                mostrarErro('Layout "' + (d.layout || "vazio") + '" não é suportado nesta tela (aceitos: ' + layoutsValidos.join(", ") + ").");
                return;
            }

            let avisos;
            try {
                avisos = resultado.avisos.concat(aplicar(d) || []);
            } catch (e) {
                console.error("Erro ao aplicar o script importado:", e);
                mostrarErro("Falha ao preencher o formulário: " + e.message);
                return;
            }

            faixaTexto.innerHTML = "";
            faixaTexto.appendChild(document.createTextNode("Editando o script da ação "));
            const forte = document.createElement("strong");
            forte.textContent = d.numeroAcao || "?";
            faixaTexto.appendChild(forte);
            faixaTexto.appendChild(document.createTextNode(" (layout " + d.layout + ") · "));
            const origem = document.createElement("span");
            origem.className = "importarOrigem";
            origem.textContent = nomeArquivo || "conteúdo colado";
            faixaTexto.appendChild(origem);
            document.getElementById("btnAbrirImportar").textContent = "Importar outro";

            avisosBox.innerHTML = "";
            avisos.forEach(function (aviso) {
                const linha = document.createElement("div");
                linha.textContent = "⚠ " + aviso;
                avisosBox.appendChild(linha);
            });
            avisosBox.style.display = avisos.length ? "" : "none";
            fechar();
        }

        document.getElementById("btnAbrirImportar").addEventListener("click", abrir);
        document.getElementById("btnFecharImportar").addEventListener("click", fechar);
        document.getElementById("btnCancelarImportar").addEventListener("click", fechar);
        btnConfirmar.addEventListener("click", importar);
        conteudo.addEventListener("input", function () {
            nomeArquivo = "";
            atualizarBotao();
        });
        modal.addEventListener("mousedown", function (e) {
            if (e.target === modal) fechar();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && modal.style.display === "flex") fechar();
        });
        dropzone.addEventListener("click", function () { inputArquivo.click(); });
        dropzone.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputArquivo.click();
            }
        });
        inputArquivo.addEventListener("click", function (e) { e.stopPropagation(); });
        inputArquivo.addEventListener("change", function () {
            lerArquivo(inputArquivo.files && inputArquivo.files[0]);
            inputArquivo.value = "";
        });
        dropzone.addEventListener("dragover", function (e) {
            e.preventDefault();
            dropzone.classList.add("importarDropzoneAtiva");
        });
        dropzone.addEventListener("dragleave", function () {
            dropzone.classList.remove("importarDropzoneAtiva");
        });
        dropzone.addEventListener("drop", function (e) {
            e.preventDefault();
            dropzone.classList.remove("importarDropzoneAtiva");
            lerArquivo(e.dataTransfer.files && e.dataTransfer.files[0]);
        });
    }

    // Complemento.TamanhoTitulo/TamanhoSubtitulo (1, 2, 3) -> valores dos selects
    const TAMANHO_TITULO_FORM = { 1: "40", 2: "50", 3: "65" };
    const TAMANHO_SUBTITULO_FORM = { 1: "22", 2: "28", 3: "32" };

    function aplicarScriptImportadoPopup(d) {
        numeroAcaoInput.value = d.numeroAcao;
        // Sem aplicarPadroesLayout333: os valores vêm todos do script
        selecionarLayoutSelect.value = d.layout;
        atualizarRegraImagem();
        tituloInput.value = d.titulo;
        subtituloInput.value = d.subtitulo;
        textoCTAInput.value = d.textoCTA;
        // Cores como estão no script (vazio é válido, ex.: textos do 333 e 335)
        definirCorImportada(corTituloInput, corTituloColorInput, d.corTitulo);
        definirCorImportada(corSubtituloInput, corSubtituloColorInput, d.corSubtitulo);
        definirCorImportada(corTextoCTAInput, corTextoCTAColorInput, d.corTextoCTA);
        definirCorImportada(corFundoCTAInput, corFundoCTAColorInput, d.corFundoCTA);
        definirCorImportada(corBordaCTAInput, corBordaCTAColorInput, d.corBordaCTA);
        definirCorImportada(corInicioInput, corInicioColorInput, d.corInicio);
        definirCorImportada(corFimInput, corFimColorInput, d.corFim);
        if (TAMANHO_TITULO_FORM[d.tamanhoTitulo]) tamanhoTituloSelect.value = TAMANHO_TITULO_FORM[d.tamanhoTitulo];
        if (TAMANHO_SUBTITULO_FORM[d.tamanhoSubtitulo]) tamanhoSubtituloSelect.value = TAMANHO_SUBTITULO_FORM[d.tamanhoSubtitulo];
        textoBtnFecharInput.value = d.textoBtnFechar || "Fechar";
        if (d.corBtnFechar) definirCorImportada(corBtnFecharInput, corBtnFecharColorInput, d.corBtnFechar);

        // 333 com estilo travado: cores e tamanhos do script dão lugar aos padrões
        const avisosImportacao = [];
        if (ESTILO_FIXO_333 && d.layout === "333") {
            const mesmaCor = function (a, b) { return (a || "").toLowerCase() === (b || "").toLowerCase(); };
            const coresDiferentes = ["corInicio", "corFim", "corTitulo", "corSubtitulo", "corTextoCTA", "corFundoCTA", "corBordaCTA"]
                .some(function (k) { return d[k] && !mesmaCor(d[k], PADROES_333[k]); }) ||
                (d.corBtnFechar && !mesmaCor(d.corBtnFechar, PADROES_333.corBotaoFechar));
            const tamanhosDiferentes =
                tamanhoTituloSelect.value !== PADROES_333.tamanhoTitulo ||
                tamanhoSubtituloSelect.value !== PADROES_333.tamanhoSubtitulo;
            if (coresDiferentes || tamanhosDiferentes) {
                avisosImportacao.push("O script tinha cores ou tamanhos de fonte diferentes dos padrões do layout 333; foram trocados pelos padrões.");
            }
            aplicarEstiloPadrao333();
        }

        // Tag e ícone (layout 333): sem ícone e sem texto = tag desativada
        const temTag = d.layout === "333" && Boolean(d.icone || d.textoTag);
        exibirTagCheckbox.checked = temTag;
        iconeTagManualInput.value = "";
        textoTagInput.value = temTag ? d.textoTag : "";
        if (temTag) {
            iconeTagSelect.dataset.alterado = "1"; // a biblioteca carregada depois não troca o ícone
            if (!d.icone || existeOpcao(iconeTagSelect, d.icone)) {
                iconeTagSelect.value = d.icone;
            } else {
                // Ícone fora da biblioteca (ou biblioteca ainda não carregada): campo manual
                iconeTagSelect.value = "manual";
                iconeTagManualInput.value = d.icone;
            }
        }

        aplicarNavegacaoImportada(d);

        imagemInput.value = "";
        if (d.imagemBase64) {
            imagemFile = ImportarScriptAcao.base64ParaArquivo(d.imagemBase64, d.imagemMime, "popup_" + (d.numeroAcao || "importado"));
            imagemPreview = d.imagemSrc;
            if (hdfAcao) hdfAcao.value = imagemPreview;
            statusArquivo.textContent = `Imagem importada do script (${Math.ceil(imagemFile.size / 1024)} KB)`;
            statusArquivo.style.color = "green";
        } else {
            imagemFile = null;
            imagemPreview = "";
            if (hdfAcao) hdfAcao.value = "";
            statusArquivo.textContent = "O script não tem imagem válida: selecione uma imagem";
            statusArquivo.style.color = "red";
        }
        atualizarImagemPreview();

        updateLayoutVisibility();
        updateTagVisibility();
        updateLinkTypesVisibility();
        updateManualInputsVisibility();
        updatePreview();
        return avisosImportacao;
    }

    iniciarImportacaoScript("popup", ["335", "333", "334"], aplicarScriptImportadoPopup);

    // Inicialização das visibilidades e preview
    carregarBibliotecaIcones();
    updateTagVisibility();
    updateLayoutVisibility();
    updateLinkTypesVisibility();
    updateManualInputsVisibility();
    updatePreview();
});