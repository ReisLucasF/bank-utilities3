using Newtonsoft.Json;

namespace MB.Web.UI.GIB.Backoffice.AcoesComerciais.Services
{
    public class TokenResponse
    {
        [JsonProperty("access_token")]
        public string AccessToken { get; set; }
        // Outras propriedades como "token_type", "expires_in", etc.
    }
}