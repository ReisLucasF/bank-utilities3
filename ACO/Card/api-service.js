const apiService = (function () {
  return function createApiSender(config) {
    const {
      validarFormulario,
      prepararDadosAPI,
      showModal,
      btnEnviarAPI,
      apiUrl,
    } = config;

    return async function enviarParaAPI() {
      if (!validarFormulario()) {
        return;
      }

      btnEnviarAPI.innerHTML = '<div class="loadingSpinner"></div> Enviando...';
      btnEnviarAPI.disabled = true;
      btnEnviarAPI.classList.add("btnLoading");

      try {
        const dadosJSON = await prepararDadosAPI();

        if (!dadosJSON) {
          throw new Error("Falha na preparação dos dados");
          }

          console.log(dadosJSON)

          if (!dadosJSON.ImagemBase64) {
          throw new Error("Imagem base64 não foi gerada corretamente");
        }
        
      } finally {
        btnEnviarAPI.innerHTML = "Enviar para API";
        btnEnviarAPI.disabled = false;
        btnEnviarAPI.classList.remove("btnLoading");
      }
    };
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = apiService;
} else {
  window.apiService = apiService;
}