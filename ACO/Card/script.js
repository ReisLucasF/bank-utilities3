document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll(".container button, #statusModal button, #importarModal button").forEach(function (btn) {
        if (!btn.getAttribute("type")) {
            btn.type = "button";
        }
    });

    const selectIDElement = document.getElementById('ID');

    if (selectIDElement) {
        selectIDElement.innerHTML = '';

        const defaultOptionID = document.createElement('option');
        defaultOptionID.value = '';
        defaultOptionID.textContent = 'Carregando Opções...';
        selectIDElement.appendChild(defaultOptionID);

        if (typeof PageMethods !== 'undefined' && PageMethods.ObterCategoriasDeepLink) {
            PageMethods.ObterCategoriasDeepLink(
                function (response) { 
                    console.log("Resposta do PageMethod (Categorias):", response);
                    const result = JSON.parse(response);

                    selectIDElement.innerHTML = '';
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
                        console.log("Select de categorias populado com sucesso.");
                    } else {
                        const noOptionsOption = document.createElement('option');
                        noOptionsOption.value = '';
                        noOptionsOption.textContent = result.message || 'Nenhuma categoria disponível.';
                        noOptionsOption.disabled = true;
                        selectIDElement.appendChild(noOptionsOption);
                        console.warn("Nenhum dado válido para popular o select de Push Deep Link ou erro na resposta do servidor.");
                    }
                },
                function (error) {
                    console.error("Erro no PageMethod ObterCategoriasDeepLink:", error.get_message());
                    selectIDElement.innerHTML = ''; 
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
    const numeroAcaoInput = document.getElementById("numeroAcao");
    const imagemInput = document.getElementById("imagem");
    const selecionarLayoutSelect = document.getElementById("selecionarLayout");
    const tituloInput = document.getElementById("titulo");
    const corTituloInput = document.getElementById("corTitulo");
    const corTituloColorInput = document.getElementById("corTituloColor");
    const subtituloInput = document.getElementById("subtitulo");
    const corSubtituloInput = document.getElementById("corSubtitulo");
    const corSubtituloColorInput = document.getElementById("corSubtituloColor");
    const textoCTAInput = document.getElementById("textoCTA");
    const corTextoCTAInput = document.getElementById("corTextoCTA");
    const corTextoCTAColorInput = document.getElementById("corTextoCTAColor");
    const corInicioInput = document.getElementById("corInicio");
    const corInicioColorInput = document.getElementById("corInicioColor");
    const corFimInput = document.getElementById("corFim");
    const corFimColorInput = document.getElementById("corFimColor");
    const corFundoCTAInput = document.getElementById("corFundoCTA");
    const corFundoCTAColorInput = document.getElementById("corFundoCTAColor");
    const corBordaCTAInput = document.getElementById("corBordaCTA");
    const corBordaCTAColorInput = document.getElementById("corBordaCTAColor");
    const tipoLinkSelect = document.getElementById("tipoLink");
    const linkInput = document.getElementById("link");
    const codigoSelect = document.getElementById("codigo");
    const codigoManualInput = document.getElementById("codigoManual");
    const codigoManualContainer = document.getElementById("codigoManualContainer");
    const idSelect = document.getElementById("ID");
    const idManualInput = document.getElementById("IDManual");
    const idManualContainer = document.getElementById("IDManualContainer");
    const statusArquivo = document.getElementById("statusArquivo");
    const hdfAcao = document.getElementById("hdfAcao");
    const btnEnviarAPI = document.getElementById("btnEnviarAPI");

    // layout
    const linkSection = document.getElementById("linkSection");
    const pushSection = document.getElementById("pushSection");
    const tituloSection = document.getElementById("tituloSection");
    const subtituloSection = document.getElementById("subtituloSection");
    const ctaSection = document.getElementById("ctaSection");
    const coresCTASection = document.getElementById("coresCTASection");

    // preview
    const cardPreview = document.getElementById("cardPreview");
    const cardPreviewIMG = document.getElementById("cardPreviewIMG");
    const cardPreviewContent = document.getElementById("cardPreviewContent");
    const tituloPreview = document.getElementById("tituloPreview");
    const subtituloPreview = document.getElementById("subtituloPreview");
    const textoCTAPreview = document.getElementById("textoCTAPreview");
    const phoneTime = document.getElementById("phoneTime");
    const statusModal = document.getElementById("statusModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");
    const modalButton = document.getElementById("modalButton");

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

    function updatePhoneTime() {
        const now = new Date();
        phoneTime.textContent = now.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    updatePhoneTime();
    setInterval(updatePhoneTime, 60000);

    // ===== Mockup iPhone 13: reduz o aparelho para caber na coluna =====
    (function iniciarMockupIphone13() {
        const outer = document.getElementById("iphone13Outer");
        const device = document.getElementById("iphone13Device");
        if (!outer || !device) return;

        const DEVICE_H = 876; // 844 de tela + bordas
        const LAYOUT_W = 428; // 422 do aparelho + botões laterais
        const MARGEM = 16; // folga acima/abaixo do aparelho
        const ALTURA_MINIMA = 420; // nunca reduz abaixo disso (janelas muito baixas)
        const ACOMPANHAR_A_PARTIR_DE = 1024; // mesma quebra do layout em duas colunas (styles.css)

        // Em telas largas o aparelho acompanha a rolagem só dentro da coluna do
        // preview: gruda no topo da área visível e solta quando o formulário acaba,
        // sem sobrepor a interface do sistema ao redor.
        // Feito em JS (translateY) e não com position: sticky porque, dentro da
        // master page do sistema, um ancestral com overflow quebra o sticky.
        // Para descontar um cabeçalho FIXO do sistema, defina no CSS do sistema:
        //   :root { --mockup-topo: 96px; }
        const secao = outer.closest(".previewSection") || outer.parentElement;
        let rolador = null; // contêiner que rola a página (null = a própria janela)
        let deslocamentoBase = 0; // topo natural do aparelho dentro da seção
        let acompanhar = false;
        let agendado = false;

        function acharRolador() {
            for (let e = secao.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
                const oy = getComputedStyle(e).overflowY;
                if (/(auto|scroll|overlay)/.test(oy) && e.scrollHeight > e.clientHeight + 1) return e;
            }
            return null;
        }

        function margemTopo() {
            const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mockup-topo"));
            return isNaN(v) ? MARGEM : v;
        }

        // Faixa vertical da tela em que o aparelho pode ficar visível
        function areaVisivel() {
            let topo = 0;
            let base = window.innerHeight;
            if (rolador) {
                const r = rolador.getBoundingClientRect();
                topo = Math.max(topo, r.top);
                base = Math.min(base, r.bottom);
            }
            return { topo: topo + margemTopo(), base: base - MARGEM };
        }

        function posicionar() {
            agendado = false;
            if (!acompanhar) {
                outer.style.transform = "";
                return;
            }
            const s = secao.getBoundingClientRect();
            const alturaAparelho = outer.offsetHeight;
            const topoNatural = s.top + deslocamentoBase;
            const maximo = Math.max(0, s.bottom - alturaAparelho - topoNatural); // não passa do fim da coluna
            const desejado = areaVisivel().topo - topoNatural;
            const y = Math.min(Math.max(desejado, 0), maximo);
            outer.style.transform = y > 0 ? `translateY(${y}px)` : "";
        }

        function agendarPosicao() {
            if (agendado) return;
            agendado = true;
            requestAnimationFrame(posicionar);
        }

        // A tela interna continua 390x844; o aparelho inteiro é reduzido para caber
        // na largura da coluna e na altura visível (notebooks com escala 125%/150%).
        function ajustarEscala() {
            const disponivel = outer.clientWidth;
            if (disponivel <= 0) return;
            acompanhar = window.innerWidth >= ACOMPANHAR_A_PARTIR_DE;
            rolador = acharRolador();
            const area = areaVisivel();
            const alturaVisivel = acompanhar ? area.base - area.topo : window.innerHeight - MARGEM * 2;
            const escala = Math.min(1, disponivel / LAYOUT_W, Math.max(alturaVisivel, ALTURA_MINIMA) / DEVICE_H);
            device.style.transform = `translateX(-50%) scale(${escala})`;
            outer.style.height = `${DEVICE_H * escala}px`;
            outer.style.transform = "";
            deslocamentoBase = outer.getBoundingClientRect().top - secao.getBoundingClientRect().top;
            posicionar();
        }

        ajustarEscala();
        if (typeof ResizeObserver !== "undefined") {
            const ro = new ResizeObserver(agendarAjuste);
            ro.observe(outer);
            ro.observe(secao); // formulário cresce/diminui (accordions)
        }
        let ajusteAgendado = false;
        function agendarAjuste() {
            if (ajusteAgendado) return;
            ajusteAgendado = true;
            requestAnimationFrame(() => { ajusteAgendado = false; ajustarEscala(); });
        }
        window.addEventListener("resize", agendarAjuste);
        // capture: recebe a rolagem da janela e de qualquer contêiner da master page
        document.addEventListener("scroll", (e) => {
            const alvo = e.target;
            if (alvo && alvo.nodeType === 1 && alvo !== rolador && alvo.contains(secao)) {
                agendarAjuste(); // a página rola dentro de um contêiner que não era o esperado
                return;
            }
            agendarPosicao();
        }, { capture: true, passive: true });
    })();

    const toggleAccordion = (section) => {
        const accordionContents = document.querySelectorAll(".accordionContent");
        const accordionIcons = document.querySelectorAll(".accordionIcon");
        const accordionHeaders = document.querySelectorAll(".accordionHeader");

        const content = document.getElementById(section);
        const header = document.querySelector(`[data-section="${section}"]`);
        const icon = header.querySelector(".accordionIcon");
        const isActive = header.classList.contains("active");

        if (isActive) {
            content.style.display = "none";
            icon.classList.remove("rotated");
            header.classList.remove("active");
        } else {
            accordionContents.forEach((item) => {
                item.style.display = "none";
            });

            accordionIcons.forEach((item) => {
                item.classList.remove("rotated");
            });

            accordionHeaders.forEach((item) => {
                item.classList.remove("active");
            });

            content.style.display = "block";
            icon.classList.add("rotated");
            header.classList.add("active");
        }
    };

    document.querySelectorAll(".accordionHeader").forEach((header) => {
        header.addEventListener("click", function () {
            const section = this.getAttribute("data-section");
            toggleAccordion(section);
        });
    });

    imagemInput.addEventListener("change", function (e) {
        const file = e.target.files[0];
        if (file) {
            // imagemFile = file; // Não é mais usado diretamente se salvamos Base64 no hdfAcao
            const reader = new FileReader();

            reader.onload = function (eventReader) {
                imagemPreview = eventReader.target.result;
                cardPreviewIMG.style.backgroundImage = `url(${imagemPreview})`;
                statusArquivo.textContent = `Arquivo selecionado: ${file.name}`;
                statusArquivo.style.color = "green";

                if (hdfAcao) {
                    hdfAcao.value = imagemPreview; // imagemPreview JÁ É o data URL (base64)
                    console.log("Imagem Base64 preenchida no hdfAcao (após seleção):", hdfAcao.value.substring(0, 50) + "...");
                }
            };
            reader.readAsDataURL(file);
        } else {
            // imagemFile = null; // Não é mais usado diretamente
            imagemPreview = "";
            cardPreviewIMG.style.backgroundImage = "none";
            statusArquivo.textContent = "Nenhum arquivo selecionado";
            statusArquivo.style.color = "red";
            if (hdfAcao) hdfAcao.value = '';
        }
    });

    function updatePreview() {
        cardPreview.style.backgroundImage = `linear-gradient(45deg, ${corInicioInput.value}, ${corFimInput.value})`;
        tituloPreview.textContent = tituloInput.value;
        tituloPreview.style.color = corTituloInput.value;
        subtituloPreview.textContent = subtituloInput.value;
        subtituloPreview.style.color = corSubtituloInput.value;
        textoCTAPreview.textContent = textoCTAInput.value;
        textoCTAPreview.style.color = corTextoCTAInput.value;
        textoCTAPreview.style.backgroundColor = corFundoCTAInput.value;
        textoCTAPreview.style.border = `2px solid ${corBordaCTAInput.value}`;
    }

    function updateLayoutVisibility() {
        const tipoLayout = selecionarLayoutSelect.value;
        const isLayoutDireita = ["322", "323", "324", "275"].includes(tipoLayout);
        const mostrarTitulo = !["321", "324"].includes(tipoLayout);
        const mostrarSubtitulo = !["320", "323"].includes(tipoLayout);
        const mostrarCTA = !["271", "275"].includes(tipoLayout);

        if (isLayoutDireita) {
            cardPreview.classList.remove("layoutEsquerda");
            cardPreview.classList.add("layoutDireita");
            cardPreviewIMG.style.order = "2";
            cardPreviewContent.style.order = "1";
            cardPreviewIMG.style.backgroundPosition = "right center";
        } else {
            cardPreview.classList.remove("layoutDireita");
            cardPreview.classList.add("layoutEsquerda");
            cardPreviewIMG.style.order = "1";
            cardPreviewContent.style.order = "2";
            cardPreviewIMG.style.backgroundPosition = "left center";
        }

        tituloPreview.style.display = mostrarTitulo ? "block" : "none";
        subtituloPreview.style.display = mostrarSubtitulo ? "block" : "none";
        textoCTAPreview.style.display = mostrarCTA ? "block" : "none";

        tituloSection.style.display = mostrarTitulo ? "grid" : "none";
        subtituloSection.style.display = mostrarSubtitulo ? "grid" : "none";
        ctaSection.style.display = mostrarCTA ? "grid" : "none";
        coresCTASection.style.display = mostrarCTA ? "grid" : "none";
    }

    function updateLinkTypesVisibility() {
        const tipoLink = tipoLinkSelect.value;

        if (tipoLink === "2") {
            linkSection.style.display = "block";
            pushSection.style.display = "none";
        } else if (tipoLink === "3") {
            linkSection.style.display = "none";
            pushSection.style.display = "block";
        } else {
            linkSection.style.display = "none";
            pushSection.style.display = "none";
        }
    }

    function updateManualInputsVisibility() {
        codigoManualContainer.style.display =
            codigoSelect.value === "manual" ? "block" : "none";
        idManualContainer.style.display =
            idSelect.value === "manual" ? "block" : "none";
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
        };
        return mapeamento[idCampo] || idCampo;
    }

    function verificarComprimentoCor(cor, nomeCampo) {
        if (cor.length === 0) return true;
        if (!validarFormatoHex(cor)) {
            showModal(
                "Erro",
                `A cor do campo ${nomeCampo} deve ser um valor hexadecimal válido (ex: #FF0000). Por favor, corrija!`
            );
            return false;
        }
        return true;
    }

    function verificarContrasteCores(corFundo, corTexto, tipoTexto) {
        if (!corFundo || !corTexto) return true;
        if (corFundo.toLowerCase() === corTexto.toLowerCase()) {
            showModal(
                "Erro",
                `A cor de fundo e a cor do ${tipoTexto} não podem ser iguais, pois o texto ficará invisível.`
            );
            return false;
        }
        return true;
    }

    function validarFormulario() {
        if (!hdfAcao.value || hdfAcao.value.length === 0) {
            showModal("Erro", "É necessário selecionar uma imagem.");
            return false;
        }

        if (!numeroAcaoInput.value) {
            showModal("Erro", "É necessário informar o número de ação.");
            return false;
        }

        const tipoLayout = selecionarLayoutSelect.value;
        const mostrarTitulo = !["321", "324"].includes(tipoLayout);
        const mostrarSubtitulo = !["320", "323"].includes(tipoLayout);

        if (mostrarTitulo && tituloInput.value.length > 25) {
            showModal("Erro", "O título não pode ultrapassar 25 caracteres!");
            return false;
        }

        if (mostrarSubtitulo && subtituloInput.value.length > 90) {
            showModal("Erro", "O subtítulo não pode ultrapassar 90 caracteres!");
            return false;
        }

        const cores = [
            { valor: corTituloInput.value, nome: "corTitulo" },
            { valor: corSubtituloInput.value, nome: "corSubtitulo" },
            { valor: corTextoCTAInput.value, nome: "corTextoCTA" },
            { valor: corInicioInput.value, nome: "corInicio" },
            { valor: corFimInput.value, nome: "corFim" },
            { valor: corFundoCTAInput.value, nome: "corFundoCTA" },
            { valor: corBordaCTAInput.value, nome: "corBordaCTA" },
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

            if (!idCAT || idCAT === 'Selecione uma categoria...') {
                showModal("Erro", "É necessário informar um ID de redirecionamento.");
                return false;
            }
        }
        return true;
    }

    function prepararDadosAPISync() {
        const tipoLayout = selecionarLayoutSelect.value;
        const mostrarTitulo = !["321", "324"].includes(tipoLayout);
        const mostrarSubtitulo = !["320", "323"].includes(tipoLayout);
        const mostrarCTA = !["271", "275"].includes(tipoLayout);

        let tituloFinal = mostrarTitulo ? tituloInput.value : "";
        let subtituloFinal = mostrarSubtitulo ? subtituloInput.value : "";
        let textoCTAFinal = mostrarCTA ? textoCTAInput.value : "";
        let corTituloFinal = mostrarTitulo ? corTituloInput.value : "";
        let corSubtituloFinal = mostrarSubtitulo ? corSubtituloInput.value : "";
        let corTextoCTAFinal = mostrarCTA ? corTextoCTAInput.value : "";
        let corFundoCTAFinal = mostrarCTA ? corFundoCTAInput.value : "";
        let corBordaCTAFinal = mostrarCTA ? corBordaCTAInput.value : "";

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

        const imagemBase64 = hdfAcao ? hdfAcao.value : "";

        const dadosJSON = {
            TipoAcao: 1,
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
            CorInicio: corInicioInput.value,
            CorFim: corFimInput.value,
            Metodo: metodo,
            Link: linkValue,
            Codigo: codigoFinal,
            IdCAT: parseInt(idCATFinal),
            CorBotaoFechar: "",
            TextoBotaoFechar: ""
        };
        return dadosJSON;
    }

    // --- NOVA FUNÇÃO PARA CHAMAR O BACKEND VIA PAGEMETHOD ---
    async function chamarBackendPageMethod() {
        if (!validarFormulario()) {
            return; // Validação falhou no cliente, não prossegue
        }

        // Desabilita o botão e mostra o spinner
        if (btnEnviarAPI) {
            btnEnviarAPI.innerHTML = '<div class="loadingSpinner"></div> Enviando...';
            btnEnviarAPI.disabled = true;
            btnEnviarAPI.classList.add("btnLoading");
        }

        try {
            const dadosParaEnviar = prepararDadosAPISync(); // Prepara o objeto JSON

            // Verifica se PageMethods está disponível
            if (typeof PageMethods === 'undefined' || !PageMethods.ProcessarDadosDoFormulario) {
                console.error("PageMethods.ProcessarDadosDoFormulario não está disponível. Verifique ScriptManager e o atributo [WebMethod] no code-behind.");
                showModal("Erro", "Erro interno: Serviço de comunicação com o servidor não encontrado.");
                return;
            }

            const dadosJsonString = JSON.stringify(dadosParaEnviar);
            console.log("Chamando PageMethod com JSON:", dadosJsonString.substring(0, 100) + "...");

            // Chamada ao PageMethod.
            // Note que PageMethods.NomeDoMetodo é uma função que recebe os parâmetros
            // e dois callbacks: onSuccess e onFailure.
            PageMethods.ProcessarDadosDoFormulario(
                dadosJsonString,
                function (response) { // onSuccess callback
                    console.log("Resposta do PageMethod:", response);
                    const result = JSON.parse(response);
                    if (result.success) {
                        showModal("Sucesso!", result.message || "Dados enviados com sucesso.");
                    } else {
                        showModal("Erro", result.message || "Ocorreu um erro ao enviar os dados.");
                    }
                },
                function (error) { // onFailure callback
                    console.error("Erro no PageMethod:", error.get_message());
                    showModal("Erro", `Erro no servidor: ${error.get_message()}`);
                }
            );

        } catch (error) {
            console.error("Erro na lógica de chamada AJAX:", error);
            showModal("Erro", `Falha inesperada: ${error.message}`);
        } finally {
            // A reabilitação do botão é feita nos callbacks de sucesso/falha do PageMethod.
            // Para garantir que o botão sempre seja reabilitado, mesmo em erros de rede
            // ou se os callbacks não forem chamados, você pode usar um setTimeout
            // ou garantir que PageMethods.processando = false; seja tratado no EndRequestHandler
            // da MasterPage.
            if (btnEnviarAPI) {
                setTimeout(() => { // Reabilita após um pequeno atraso, para permitir feedback visual.
                    btnEnviarAPI.innerHTML = "Enviar para API";
                    btnEnviarAPI.disabled = false;
                    btnEnviarAPI.classList.remove("btnLoading");
                }, 500);
            }
        }
    }

    // Event Listener para o botão de envio: agora chama o PageMethod
    if (btnEnviarAPI) {
        btnEnviarAPI.addEventListener("click", chamarBackendPageMethod);
    }

    // ===== Baixar Script (SQL) =====
    // Mesmo modelo usado pelo app React (modeloCard.json); se ele mudar, atualize aqui também.
    const MODELO_SCRIPT = "-- substituindo ação card cadastrada\n\nDELETE from MENU_ACO_MBK where NUM_ACA = ${numeroAcao}\n\n-- Cadastrando nova ação\n\n declare @str varchar(max) = '${ImagemEmBase64}'\ndeclare @img varbinary(max) = (SELECT cast('' as xml).value('xs:base64Binary(sql:variable( \"@str\"))', 'varbinary(max)'))\nINSERT INTO MENU_ACO_MBK (\nNUM_ACA,\nIDT_TIP_MNU,\nIDT_RCU_ITF,\nIDT_FUN,\nIDT_PRX_PAS,\nCTD_IMG_ACA,\nNOM_RCU_APA_MNU)\nVALUES (\n${numeroAcao}, \n7, \n${tipoLayout}, \n0, \n0, \n@img, \n'{\"Titulo\":\"${titulo}\",\"Valor\":{\"ItemCard\":{\"IdTipoRecurso\":${tipoLayout},\"ProximoPasso\":0,\"IdentificadorAcao\":${numeroAcao},\"NumeroSequencialPessoa\":0,\"CodigoProduto\":0,\"IdentificadorMensagem\":\"\",\"BotaoLimpar\":{\"Texto\":\"Apagar\",\"Icone\":\"aco_close_icon.png\"},\"ImagemFundo\":{\"Imagem\":null,\"CorInicio\":\"${corInicio}\",\"CorFim\":\"${corFim}\",\"CorTitulo\":\"${corTitulo}\",\"CorSubTitulo\":\"${corSubtitulo}\",\"CorTextoCta\":\"${corTextoCTA}\",\"CorFundoCta\":\"${corFundoCTA}\",\"CorBordaCta\":\"${corBordaCTA}\"},\"Complemento\":{\"Icone\":\"\",\"SubTitulo\":\"${subtitulo}\",\"TextoCta\":\"${textoCTA}\"},\"Navegacao\":{\"Metodo\":\"${metodo}\",\"Link\":\"${link}\",\"TituloPopUp\":\"\",\"CodMensagemAlerta\":\"${codigo}\",\"MensagemAlerta\":\"\",\"Payload\":{\"IdtCat\":${idCAT},\"CodPdt\":0,\"NumDnd\":0,\"NumCta\":0,\"NumPes\":0,\"ExibirAlertaErro\":true}}}},\"Visivel\":true}')\n\n";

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
    function baixarScriptCard() {
        if (!validarFormulario()) return;
        try {
            const dados = prepararDadosAPISync();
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
                idCAT: numeroScript(dados.IdCAT)
            });
            const nomeArquivo = "script_card_" + dados.NumeroAcao + ".txt";
            baixarArquivoTexto(nomeArquivo, script);
            showModal("Script gerado", "Download do arquivo " + nomeArquivo + " iniciado.");
        } catch (error) {
            console.error("Erro ao gerar o script do card:", error);
            showModal("Erro", "Falha ao gerar o script: " + error.message);
        }
    }

    const btnBaixarScript = document.getElementById("btnBaixarScript");
    if (btnBaixarScript) {
        btnBaixarScript.addEventListener("click", baixarScriptCard);
    }

    // Event Listeners para os campos de cores e outros controles (mantidos)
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

    tituloInput.addEventListener("input", updatePreview);
    subtituloInput.addEventListener("input", updatePreview);
    textoCTAInput.addEventListener("input", updatePreview);

    selecionarLayoutSelect.addEventListener("change", function () {
        updateLayoutVisibility();
        updatePreview();
    });

    tipoLinkSelect.addEventListener("change", updateLinkTypesVisibility);

    codigoSelect.addEventListener("change", updateManualInputsVisibility);
    idSelect.addEventListener("change", updateManualInputsVisibility);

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

    function aplicarScriptImportadoCard(d) {
        const avisos = [];
        numeroAcaoInput.value = d.numeroAcao;
        selecionarLayoutSelect.value = d.layout;
        tituloInput.value = d.titulo;
        subtituloInput.value = d.subtitulo;
        textoCTAInput.value = d.textoCTA;
        // Cor vazia no script = campo oculto pelo layout: mantém a cor atual
        [
            [corTituloInput, corTituloColorInput, d.corTitulo],
            [corSubtituloInput, corSubtituloColorInput, d.corSubtitulo],
            [corTextoCTAInput, corTextoCTAColorInput, d.corTextoCTA],
            [corFundoCTAInput, corFundoCTAColorInput, d.corFundoCTA],
            [corBordaCTAInput, corBordaCTAColorInput, d.corBordaCTA],
            [corInicioInput, corInicioColorInput, d.corInicio],
            [corFimInput, corFimColorInput, d.corFim]
        ].forEach(function (c) {
            if (c[2]) definirCorImportada(c[0], c[1], c[2]);
        });
        aplicarNavegacaoImportada(d);

        imagemInput.value = "";
        if (d.imagemBase64) {
            const arquivo = ImportarScriptAcao.base64ParaArquivo(d.imagemBase64, d.imagemMime, "card_" + (d.numeroAcao || "importado"));
            imagemPreview = d.imagemSrc;
            cardPreviewIMG.style.backgroundImage = `url(${imagemPreview})`;
            if (hdfAcao) hdfAcao.value = imagemPreview;
            statusArquivo.textContent = `Imagem importada do script (${Math.ceil(arquivo.size / 1024)} KB)`;
            statusArquivo.style.color = "green";
            if (arquivo.size > 100 * 1024) avisos.push("A imagem do script tem mais de 100KB.");
        } else {
            imagemPreview = "";
            cardPreviewIMG.style.backgroundImage = "none";
            if (hdfAcao) hdfAcao.value = "";
            statusArquivo.textContent = "O script não tem imagem válida: selecione uma imagem";
            statusArquivo.style.color = "red";
        }

        updateLayoutVisibility();
        updateLinkTypesVisibility();
        updateManualInputsVisibility();
        updatePreview();
        return avisos;
    }

    iniciarImportacaoScript("card", ["319", "320", "321", "271", "322", "323", "324", "275"], aplicarScriptImportadoCard);

    // Inicialização das visibilidades e preview
    updateLayoutVisibility();
    updateLinkTypesVisibility();
    updateManualInputsVisibility();
    updatePreview();
});