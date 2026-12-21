const apiService = (function () {
    return function createApiSender(config) {
        const {
            verificarResolucaoImagem,
            validarFormulario,
            prepararDadosAPI,
            showModal,
            btnEnviarAPI,
            imagemFile,
        } = config;

        return async function enviarParaAPI() {
            if (btnEnviarAPI) {
                btnEnviarAPI.innerHTML = '<div class="loadingSpinner"></div> Enviando...';
                btnEnviarAPI.disabled = true;
                btnEnviarAPI.classList.add("btnLoading");
            }

            try {
                const currentImagemFile = imagemFile();
                if (currentImagemFile) {
                    try {
                        await verificarResolucaoImagem(currentImagemFile);
                    } catch (error) {
                        console.error("Erro na validação da imagem:", error);
                        return;
                    }
                } 

                if (!validarFormulario()) {
                    return;
                }

                const dadosJSON = prepararDadosAPI();

                if (!dadosJSON) {
                    showModal("Erro", "Falha na preparação dos dados. Dados JSON nulos.");
                    return;
                }

                if (!dadosJSON.ImagemBase64 || dadosJSON.ImagemBase64.length === 0) {
                    const requiresImage = config.selecionarLayoutSelect.value !== "335";
                    if (requiresImage) {
                        throw new Error("Imagem base64 não foi gerada ou está vazia. Selecione uma imagem válida.");
                    }
                }

                console.log('Dados a serem enviados para o PageMethod: ', dadosJSON);

                const dadosJsonString = JSON.stringify(dadosJSON);

                if (typeof PageMethods === 'undefined' || !PageMethods.ProcessarDadosDoFormularioPopup) {
                    console.error("PageMethods.ProcessarDadosDoFormularioPopup não está disponível. Verifique o ScriptManager na MasterPage e o atributo [WebMethod] no code-behind.");
                    showModal("Erro", "Erro interno: Serviço de comunicação com o servidor não encontrado.");
                    return;
                }

                PageMethods.ProcessarDadosDoFormularioPopup(
                    dadosJsonString,
                    function (response) {
                        console.log("Resposta do PageMethod do Popup (Sucesso):", response);
                        try {
                            const result = JSON.parse(response);
                            if (result.success) {
                                showModal("Sucesso!", result.message || "Dados enviados com sucesso!");
                            } else {
                                showModal("Erro", result.message || "Ocorreu um erro ao enviar os dados.");
                            }
                        } catch (parseError) {
                            console.error("Erro ao analisar resposta JSON do PageMethod (sucesso):", parseError, response);
                            showModal("Erro", "Erro ao processar resposta do servidor. Contate o suporte.");
                        } finally {
                            if (btnEnviarAPI) {
                                btnEnviarAPI.innerHTML = "Enviar para API";
                                btnEnviarAPI.disabled = false;
                                btnEnviarAPI.classList.remove("btnLoading");
                            }
                        }
                    },
                    function (error) {
                        console.error("Erro no PageMethod ProcessarDadosDoFormularioPopup (Falha):", error.get_message());
                        showModal("Erro", `Erro no servidor: ${error.get_message()}`);
                        if (btnEnviarAPI) {
                            btnEnviarAPI.innerHTML = "Enviar para API";
                            btnEnviarAPI.disabled = false;
                            btnEnviarAPI.classList.remove("btnLoading");
                        }
                    }
                );

            } catch (error) {
                console.error("Erro inesperado antes da chamada PageMethod:", error);
                showModal("Erro", `Falha inesperada ao enviar dados: ${error.message}`);
                if (btnEnviarAPI) {
                    btnEnviarAPI.innerHTML = "Enviar para API";
                    btnEnviarAPI.disabled = false;
                    btnEnviarAPI.classList.remove("btnLoading");
                }
            }
        };
    };
})();

if (typeof module !== "undefined" && module.exports) {
    module.exports = apiService;
} else {
    window.apiService = apiService;
}