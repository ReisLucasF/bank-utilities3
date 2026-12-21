using System;
using MB.Web.UI.GIB.AppCode;
using MB.Web.UI.GIB.Menu;
using System.Linq;
using Newtonsoft.Json;
using System.Web.Services;
using System.Web;
using MB.Web.UI.GIB.Backoffice.AcoesComerciais.Services;
using MB.Web.Services.GIB.Contrato.ConsultarMensagem;
using tipoException = MB.GIB.Mensagem.tipoException;
using MB.Web.Services.GIB.Contrato.ConsultaDominios;
using System.Web.UI.WebControls;

namespace MB.Web.UI.GIB.Backoffice.AcoesComerciais.Card
{
    public partial class Form : PaginaBase
    {

        private Usuario.Usuario usuario;
        private bool usuarioRestritoLeitura;

        public Form()
        {
            usuario = new Usuario.Usuario();
        }

        protected override void OnInit(EventArgs e)
        {
            Master.SubTituloPagina = "Card Creator";
            MBLib.Web.GlobalizationWeb.ApplyGlobalization(Session, Request);

            ValidaSeUsuarioTemPermissaoAcesso();

            usuario = new Usuario.Usuario();
            usuarioRestritoLeitura = VerificarRestricaoSomenteLeitura(usuario.Codigo);
            if (usuarioRestritoLeitura)
                btnEnviarAPI.Visible = false;
        }

        protected void Page_Load(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                string nomeCompleto = "Teste da Silva Sauro";
                string primeiroNome = nomeCompleto;

                if (!string.IsNullOrEmpty(nomeCompleto))
                {
                    string[] partesDoNome = nomeCompleto.Split(' ');
                    primeiroNome = partesDoNome[0];
                }

                
                Label masterLabelNomeUsuario = Master.FindControl("labelNomeUsuario") as Label;
                if (masterLabelNomeUsuario != null)
                {
                    masterLabelNomeUsuario.Text = primeiroNome;
                }

                //this.labelNomeUsuario.Text = primeiroNome;
            }
        }

        private void ValidaSeUsuarioTemPermissaoAcesso()
        {
            var opcaoMenu = (int)EnumMenuOpcao.BackofficeMBK_ACO;
            if (!Master.ValidarAcesso(opcaoMenu.ToString()))
            {
                // Acesso Negado
                Session["Titulo"] = "Incluir parâmetro";
                Session["Erro"] = tipoException.E;
                ConsultarMensagemSoapClient mensagem = new ConsultarMensagemSoapClient();
                Session["MensagemUsuario"] = mensagem.ObterMensagemErro(40160);
                Response.Redirect("~/Default.aspx", true);
            }
        }

        private bool VerificarRestricaoSomenteLeitura(string codigoUsuario)
        {
            ConsultaDominiosSoapClient consultaDominios = new ConsultaDominiosSoapClient();
            var listaUsuariosAutorizados = (consultaDominios.ObterDescricaoDominios("GIB_MBK", "USUARIOS_RESTRITOS_ACO_LEITURA", "LISTA")).ToLower().Split(';');
            return listaUsuariosAutorizados.Contains(codigoUsuario.ToLower());
        }        

        [WebMethod]
        public static string ObterCategoriasDeepLink()
        {
            try
            {
                var categorias = ApiIntegrationService.ListarCategorias();
                return JsonConvert.SerializeObject(new { success = true, data = categorias });
            }
            catch (Exception ex)
            {
                HttpContext.Current.Response.StatusCode = 500;
                HttpContext.Current.Response.StatusDescription = "Internal Server Error";
                return JsonConvert.SerializeObject(new { success = false, message = $"Erro ao carregar categorias: {ex.Message}" });
            }
        }

        [WebMethod]
        public static string ProcessarDadosDoFormulario(string dadosAcaoJson)
        {
            try
            {          
                ApiIntegrationService.PostActionToExternalApi(dadosAcaoJson);
                return JsonConvert.SerializeObject(new { success = true, message = "Dados enviados para API com sucesso!" });
            }
            catch (Exception ex)
            {
                HttpContext.Current.Response.StatusCode = 500;
                HttpContext.Current.Response.StatusDescription = "Internal Server Error";
                return JsonConvert.SerializeObject(new { success = false, message = $"Erro no servidor: {ex.Message}" });
            }
        }
    }
}