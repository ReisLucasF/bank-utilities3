using Newtonsoft.Json;

namespace MB.Web.UI.GIB.Backoffice.AcoesComerciais.Services
{
    public class AcaoComercialData
    {
        public int TipoAcao { get; set; }
        public int NumeroAcao { get; set; }
        public string ImagemBase64 { get; set; }
        public int TipoLayout { get; set; }
        public string Titulo { get; set; }
        public string Subtitulo { get; set; }
        public string TextoCTA { get; set; }
        public string CorTitulo { get; set; }
        public string CorSubtitulo { get; set; }
        public string CorTextoCTA { get; set; }
        public string CorFundoCTA { get; set; }
        public string CorBordaCTA { get; set; }
        public string CorInicio { get; set; }
        public string CorFim { get; set; }
        public string Metodo { get; set; }
        public string Link { get; set; }
        public string Codigo { get; set; }
        public int IdCAT { get; set; }
        public string CorBotaoFechar { get; set; }
        public string TextoBotaoFechar { get; set; }
        public string TamanhoTitulo { get; set; }
        public string TamanhoSubtitulo { get; set; }

        // Layout 333 (popup): Complemento.Icone e Complemento.TextoTag.
        // Omitidos quando nulos para não alterar o payload do Card.
        [JsonProperty(NullValueHandling = NullValueHandling.Ignore)]
        public string Icone { get; set; }

        [JsonProperty(NullValueHandling = NullValueHandling.Ignore)]
        public string TextoTag { get; set; }
    }
}