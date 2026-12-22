document.addEventListener("DOMContentLoaded", function () {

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

    // Campos exclusivos do layout 333 (Complemento.Icone / Complemento.TextoTag)
    const tagIconeSection = document.getElementById("tagIconeSection");
    const tagIconeCampos = document.getElementById("tagIconeCampos");
    const exibirTagCheckbox = document.getElementById("exibirTag");
    const iconeTagSelect = document.getElementById("iconeTag");
    const iconeTagManualInput = document.getElementById("iconeTagManual");
    const iconeTagManualContainer = document.getElementById("iconeTagManualContainer");
    const textoTagInput = document.getElementById("textoTag");
    const corBtnFecharGroup = document.getElementById("corBtnFecharGroup");
    const avisoBacen = document.getElementById("avisoBacen");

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

    function updatePreview() {
        const tipoLayout = selecionarLayoutSelect.value;

        // Esconde/mostra previews de acordo com o layout
        popupPreviewFull.style.display = tipoLayout === "335" ? "block" : "none";
        popupPreview333.style.display = tipoLayout === "333" ? "flex" : "none";
        popupPreview334.style.display = tipoLayout === "334" ? "flex" : "none";

        const gradiente = `linear-gradient(45deg, ${corInicioInput.value}, ${corFimInput.value})`;
        popup333Sheet.style.backgroundImage = tipoLayout === "333" ? gradiente : "none";
        popupPreview334.style.backgroundImage = tipoLayout === "334" ? gradiente : "none";

        // Texto e cor do botão fechar (no 333 a cor segue a CTA - regra BACEN)
        btnFecharTextoFull.textContent = textoBtnFecharInput.value;
        btnFecharTexto333.textContent = textoBtnFecharInput.value;
        btnFecharTexto334.textContent = textoBtnFecharInput.value;

        btnFecharFull.style.color = corBtnFecharInput.value;
        btnFechar334.style.color = corBtnFecharInput.value;

        // Lógica de tamanho de fonte
        const fontSizeTitle =
            tamanhoTituloSelect.value === "65" ? "20pt" :
                tamanhoTituloSelect.value === "50" ? "18pt" : "15pt";
        const fontSizeSubtitle =
            tamanhoSubtituloSelect.value === "32" ? "15pt" :
                tamanhoSubtituloSelect.value === "28" ? "14pt" : "13pt";

        // Layout 333: bottom sheet com tag, título, subtítulo e botões iguais
        popupTitle333.textContent = tituloInput.value;
        popupTitle333.style.color = corTituloInput.value || "#000000";
        popupTitle333.style.fontSize = fontSizeTitle;

        popupSubtitle333.textContent = subtituloInput.value;
        popupSubtitle333.style.color = corSubtituloInput.value || "#000000";
        popupSubtitle333.style.fontSize = fontSizeSubtitle;

        popupCTA333.textContent = textoCTAInput.value;
        [popupCTA333, btnFechar333].forEach((botao) => {
            botao.style.color = corTextoCTAInput.value;
            botao.style.backgroundColor = corFundoCTAInput.value;
            botao.style.border = `1px solid ${corBordaCTAInput.value || corFundoCTAInput.value}`;
        });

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

    function verificarResolucaoImagem(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error("Nenhum arquivo de imagem fornecido para verificação de resolução."));
                return;
            }

            const img = new Image();
            const tipoLayout = selecionarLayoutSelect.value;

            img.onload = () => {
                // Layout 333: imagem retangular, sem limite de 500x500
                const imageSizeExceeded =
                    (tipoLayout === "335" && (img.width > 660 || img.height > 1267)) ||
                    (tipoLayout === "334" && (img.width > 500 || img.height > 500));

                if (imageSizeExceeded) {
                    const message = tipoLayout === "335" ? "A resolução da imagem para esse tipo de layout não pode ultrapassar 660x1267 pixels." :
                        "A resolução da imagem para esse tipo de layout não pode ultrapassar 500x500 pixels.";
                    showModal("Erro", message);
                    statusArquivo.textContent = `Erro: resolução da imagem muito alta para o layout ${tipoLayout}`;
                    statusArquivo.style.color = "red";
                    reject(new Error(message));
                } else {
                    const limiteTamanhoBytes = 100 * 1024; // 100KB
                    if (file.size > limiteTamanhoBytes) {
                        showModal("Erro", "O tamanho da imagem não pode ultrapassar 100KB.");
                        statusArquivo.textContent = "Erro: tamanho da imagem excede o limite de 100KB";
                        statusArquivo.style.color = "red";
                        reject(new Error("Tamanho da imagem excede o limite de 100KB."));
                    } else {
                        resolve();
                    }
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

        // Layout 333: seção de tag/ícone e regra BACEN no botão fechar
        const isLayout333 = tipoLayout === "333";
        tagIconeSection.style.display = isLayout333 ? "block" : "none";
        corBtnFecharGroup.style.display = isLayout333 ? "none" : "";
        avisoBacen.style.display = isLayout333 ? "" : "none";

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

    // Valores padrão do novo layout 333: fundo branco, textos escuros e CTA azul
    function aplicarPadroesLayout333() {
        definirCor(corInicioInput, corInicioColorInput, "#ffffff");
        definirCor(corFimInput, corFimColorInput, "#ffffff");
        definirCor(corTituloInput, corTituloColorInput, "#000000");
        definirCor(corSubtituloInput, corSubtituloColorInput, "#000000");
        definirCor(corTextoCTAInput, corTextoCTAColorInput, "#ffffff");
        definirCor(corFundoCTAInput, corFundoCTAColorInput, "#1E33DE");
        definirCor(corBordaCTAInput, corBordaCTAColorInput, "#1E33DE");
        textoBtnFecharInput.value = "Agora Não";
        tamanhoTituloSelect.value = "50";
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
                // No 333 a cor do botão fechar segue a CTA (regra BACEN), então não é validada aqui
                ...(tipoLayout === "333" ? [] : [{ valor: corBtnFecharInput.value, nome: "corBtnFechar" }]),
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
            if (tipoLayout !== "333" && !verificarContrasteCores(corInicioInput.value, corBtnFecharInput.value, "botão fechar")) return false; // No 333 o botão fechar fica sobre a cor da CTA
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

        let setTamanhoTitulo = "1";
        if (tamanhoTituloSelect.value === "50") setTamanhoTitulo = "2";
        else if (tamanhoTituloSelect.value === "65") setTamanhoTitulo = "3";

        let setTamanhoSubtitulo = "1";
        if (tamanhoSubtituloSelect.value === "28") setTamanhoSubtitulo = "2";
        else if (tamanhoSubtituloSelect.value === "32") setTamanhoSubtitulo = "3";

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

        // Layout 333: ícone/tag no Complemento e botão fechar com a cor do texto da CTA (regra BACEN)
        const iconeFinal = tipoLayout === "333" ? obterIconeTag() : "";
        const textoTagFinal = tipoLayout === "333" ? removerCaracteresIndesejados(obterTextoTag()) : "";
        const corBotaoFecharFinal = tipoLayout === "333" ? corTextoCTAFinal : corBtnFecharInput.value;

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

        function ajustarEscala() {
            const disponivel = outer.clientWidth;
            if (disponivel <= 0) return;
            const escala = Math.min(1, disponivel / LAYOUT_W);
            device.style.transform = `translateX(-50%) scale(${escala})`;
            outer.style.height = `${DEVICE_H * escala}px`;
        }

        ajustarEscala();
        if (typeof ResizeObserver !== "undefined") {
            new ResizeObserver(ajustarEscala).observe(outer);
        } else {
            window.addEventListener("resize", ajustarEscala);
        }
    })();

    // Relógio da barra de status do mockup
    const phoneTime = document.getElementById("phoneTime");
    function updatePhoneTime() {
        if (!phoneTime) return;
        phoneTime.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }
    updatePhoneTime();
    setInterval(updatePhoneTime, 60000);

    // Inicialização das visibilidades e preview
    carregarBibliotecaIcones();
    updateTagVisibility();
    updateLayoutVisibility();
    updateLinkTypesVisibility();
    updateManualInputsVisibility();
    updatePreview();
});