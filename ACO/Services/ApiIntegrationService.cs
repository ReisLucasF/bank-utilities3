using System;
using Newtonsoft.Json;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Configuration;
using System.Text;
using System.Collections.Generic;

namespace MB.Web.UI.GIB.Backoffice.AcoesComerciais.Services
{
    public static class ApiIntegrationService
    {
        public static void PostActionToExternalApi(string dadosJson)
        {
            using (var httpClient = new HttpClient())
            {
                var accessToken = GetAuthTokenForService();
                httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                var dadosAcao = JsonConvert.DeserializeObject<AcaoComercialData>(dadosJson);
                var content = new StringContent(JsonConvert.SerializeObject(dadosAcao), Encoding.UTF8, "application/json");
                var apiUrl = ConfigurationManager.AppSettings.Get("MB.MBK.Aplicacao.Backoffice.Aco.Acao.Inserir");
                if (string.IsNullOrEmpty(apiUrl))
                    throw new InvalidOperationException("AppSetting 'MB.MBK.Aplicacao.Backoffice.Aco.Acao.Inserir' não configurado.");

                var response = httpClient.PostAsync(apiUrl, content).Result;
                response.EnsureSuccessStatusCode();
            }
        }

        public static List<CategoriaResponse> ListarCategorias()
        {
            using (var httpClient = new HttpClient())
            {
                var accessToken = GetAuthTokenForService();
                httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
                var apiUrl = ConfigurationManager.AppSettings.Get("MB.MBK.Aplicacao.Backoffice.PushDeepLink.Categoria.Listar");
                if (string.IsNullOrEmpty(apiUrl))
                    throw new InvalidOperationException("AppSetting 'MB.MBK.Aplicacao.Backoffice.PushDeepLink.Categoria.Listar' não configurado.");

                var response = httpClient.GetAsync(apiUrl).Result;
                response.EnsureSuccessStatusCode();
                var json = response.Content.ReadAsStringAsync().Result;
                var list = JsonConvert.DeserializeObject<List<CategoriaResponse>>(json);
                return list;
            }
        }

        private static string GetAuthTokenForService()
        {
            using (var tempHttpClient = new HttpClient())
            {
                var baseUrl = ConfigurationManager.AppSettings.Get("AuthTokenServiceUrl");
                var granType = ConfigurationManager.AppSettings.Get("AuthGrantType");
                var clientId = ConfigurationManager.AppSettings.Get("AuthClientId");
                var clientSecret = ConfigurationManager.AppSettings.Get("AuthClientSecret");
                var scope = ConfigurationManager.AppSettings.Get("AuthScope");
                var url = $"{baseUrl}?grant_type={granType}&client_id={clientId}&client_secret={clientSecret}&scope={scope}";

                var response = tempHttpClient.PostAsync(url, null).Result;
                response.EnsureSuccessStatusCode();
                var json = response.Content.ReadAsStringAsync().Result;
                var tokenResponse = JsonConvert.DeserializeObject<TokenResponse>(json);
                return tokenResponse?.AccessToken;
            }
        }
    }
}