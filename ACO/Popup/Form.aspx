<%@ Page Title="" Language="C#" MasterPageFile="~/MasterPage/MasterPagePrincipal.Master" AutoEventWireup="false" CodeBehind="Form.aspx.cs" Inherits="MB.Web.UI.GIB.Backoffice.AcoesComerciais.Popup.Form" ClientIDMode="Static" %>

<%@ Register TagPrefix="cc1" Namespace="MB.Web.UI.GIB.CustomControls" Assembly="MB.Web.UI.GIB" %>
<%@ Register TagPrefix="FTB" Namespace="FreeTextBoxControls" Assembly="FreeTextBox" %>
<%@ MasterType TypeName="MB.Web.UI.GIB.MasterPagePrincipal" %>

<asp:Content ID="Content1" ContentPlaceHolderID="contentPlaceHolder" runat="server">
    <link rel="stylesheet" href="styles.css" />
    <div class="contentContainer">
        <!-- Formulário -->
        <div class="formSection">
            <asp:HiddenField ID="hdfAcao" runat="server" />
            <!-- Importar um script já gerado (.txt) para editar: preenche o formulário e o preview -->
            <div id="importarFaixa" class="importarFaixa">
                <svg class="importarFaixaIcone" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/></svg>
                <div id="importarFaixaTexto" class="importarFaixaTexto">Editar a partir de um script já gerado</div>
                <button type="button" id="btnAbrirImportar" class="importarFaixaBotao">Importar .txt</button>
            </div>
            <div id="importarAvisos" class="importarAvisos" style="display: none"></div>
            <!-- Seção 1: Tipo de Layout -->
            <div class="accordionItem">
                <button
                    type="button"
                    class="accordionHeader active"
                    data-section="tipoLayout">
                    <h3 class="accordionTitle">Tipo de Layout</h3>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="accordionIcon rotated">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                <div class="accordionContent" id="tipoLayout">
                    <select id="selecionarLayout" class="formSelect">
                        <option value="335">POPUP COM IMAGEM LIVRE (TEXTOS JÁ FIXOS NA IMAGEM)
                        </option>
                        <option value="333">POPUP COM IMAGEM SUPERIOR (RETANGULAR) - TAG COM ÍCONE, TÍTULO, SUBTÍTULO, TEXTO CTA
                  (BOTÃO)
                        </option>
                        <option value="334">POPUP COM IMAGEM INFERIOR - TÍTULO, SUBTÍTULO, TEXTO CTA
                  (BOTÃO)
                        </option>
                    </select>
                </div>
            </div>

            <!-- Seção 2: Informações Básicas -->
            <div class="accordionItem">
                <button
                    type="button"
                    class="accordionHeader"
                    data-section="informacoesBasicas">
                    <h3 class="accordionTitle">Informações Básicas</h3>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="accordionIcon">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                <div class="accordionContent" id="informacoesBasicas" style="display: none">
                    <div class="formGrid">
                        <div class="formGroup">
                            <label for="numeroAcao" class="formLabel">
                                Número de Ação</label>
                            <input
                                type="number"
                                id="numeroAcao"
                                class="formInput"
                                placeholder="0000"
                                required />
                        </div>

                        <div class="formGroup">
                            <label for="imagem" class="formLabel">Imagem</label>
                            <div class="fileUploadContainer">
                                <label for="imagem" class="fileUploadButton">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="uploadIcon"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        fill="none">
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    Selecionar imagem
                                </label>
                                <input
                                    type="file"
                                    id="imagem"
                                    name="imagem"
                                    accept=".png, .jpeg, .jpg"
                                    class="fileInput" />
                            </div>
                            <span class="statusArquivo" id="statusArquivo">Nenhum arquivo selecionado</span>
                            <span class="statusArquivo" id="regraImagem" style="display: block; color: #718096"></span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Seção 3: Conteúdo e Estilo -->
            <div class="accordionItem">
                <button
                    type="button"
                    class="accordionHeader"
                    data-section="conteudoEstilo">
                    <h3 class="accordionTitle">Conteúdo e Estilo</h3>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="accordionIcon">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                <div
                    class="accordionContent"
                    id="conteudoEstilo"
                    style="display: none">
                    <!-- Tag e Ícone (somente layout 333) -->
                    <div id="tagIconeSection" class="contentSection" style="display: none">
                        <h4 class="contentSectionTitle">Tag e Ícone</h4>
                        <label class="checkboxLabel" for="exibirTag">
                            <input type="checkbox" id="exibirTag" checked="checked" />
                            Exibir tag com ícone
                        </label>
                        <div id="tagIconeCampos" class="formGrid">
                            <div class="formGroup">
                                <label for="iconeTag" class="formLabel">Ícone</label>
                                <select id="iconeTag" class="formSelect">
                                    <option value="">Sem ícone</option>
                                    <!-- Demais opções carregadas de icones/icones.json (script.js) -->
                                    <option value="manual">Inserir ícone manualmente</option>
                                </select>
                                <div id="iconeTagManualContainer" class="manualInputContainer" style="display: none">
                                    <input type="text" id="iconeTagManual" class="formInput" placeholder="ic_base_nome_do_icone" />
                                </div>
                            </div>
                            <div class="formGroup">
                                <label for="textoTag" class="formLabel">Texto da Tag</label>
                                <input type="text" id="textoTag" class="formInput" placeholder="Meu+ Família" />
                            </div>
                        </div>
                    </div>

                    <!-- Título -->
                    <div id="tituloSection" class="contentSection">
                        <!-- Layout 333: cores e tamanhos travados (ESTILO_FIXO_333 no script.js) -->
                        <p id="avisoEstilo333" class="avisoEstiloFixo" style="display: none">
                            No layout 333 as cores e os tamanhos de fonte são fixos (padrão do layout).</p>
                        <h4 class="contentSectionTitle">Título</h4>
                        <div class="formGrid3">
                            <div class="col2">
                                <label for="titulo" class="formLabel">
                                    Texto do Título</label>
                                <input
                                    type="text"
                                    id="titulo"
                                    class="formInput"
                                    placeholder="Escreva um título"
                                    value="Escreva um título" />
                            </div>
                            <div class="estiloEditavel">
                                <label for="tamanhoTitulo" class="formLabel">Tamanho</label>
                                <select id="tamanhoTitulo" class="formSelect">
                                    <option value="65">Grande</option>
                                    <option value="50">Médio</option>
                                    <option value="40">Pequeno</option>
                                </select>
                            </div>
                            <div class="estiloEditavel">
                                <label for="corTitulo" class="formLabel">
                                    Cor do Título</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corTituloColor"
                                        value="#ffffff"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corTitulo"
                                        class="colorInput"
                                        placeholder="#ffffff"
                                        value="#ffffff" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Subtítulo -->
                    <div id="subtituloSection" class="contentSection">
                        <h4 class="contentSectionTitle">Subtítulo</h4>
                        <div class="formGrid3">
                            <div class="col2">
                                <label for="subtitulo" class="formLabel">
                                    Texto do Subtítulo</label>
                                <input
                                    type="text"
                                    id="subtitulo"
                                    class="formInput"
                                    placeholder="Escreva um subtítulo"
                                    value="Escreva um subtítulo" />
                                <div class="richTextBar" data-alvo="subtitulo" style="display: none">
                                    <button type="button" class="richTextBtn" data-abre="&lt;b&gt;" data-fecha="&lt;/b&gt;" title="Negrito: &lt;b&gt;texto&lt;/b&gt;" style="font-weight: 700">B</button>
                                    <button type="button" class="richTextBtn" data-abre="&lt;i&gt;" data-fecha="&lt;/i&gt;" title="Itálico: &lt;i&gt;texto&lt;/i&gt;" style="font-style: italic">I</button>
                                    <button type="button" class="richTextBtn" data-abre="&lt;u&gt;" data-fecha="&lt;/u&gt;" title="Sublinhado: &lt;u&gt;texto&lt;/u&gt;" style="text-decoration: underline">U</button>
                                    <button type="button" class="richTextBtn" data-abre="&lt;br&gt;" data-fecha="" title="Quebra de linha: &lt;br&gt;">&#8629;</button>
                                    <span class="richTextDica">Aceita &lt;b&gt;, &lt;i&gt;, &lt;u&gt; e &lt;br&gt;</span>
                                </div>
                            </div>
                            <div class="estiloEditavel">
                                <label for="tamanhoSubtitulo" class="formLabel">
                                    Tamanho</label>
                                <select id="tamanhoSubtitulo" class="formSelect">
                                    <option value="22">Pequeno</option>
                                    <option value="28">Médio</option>
                                    <option value="32">Grande</option>
                                </select>
                            </div>
                            <div class="estiloEditavel">
                                <label for="corSubtitulo" class="formLabel">
                                    Cor do Subtítulo</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corSubtituloColor"
                                        value="#ffffff"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corSubtitulo"
                                        class="colorInput"
                                        placeholder="#ffffff"
                                        value="#ffffff" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Botão CTA -->
                    <div id="ctaSection" class="contentSection">
                        <h4 class="contentSectionTitle">Botão de Ação (CTA)</h4>
                        <div class="formGroup">
                            <label for="textoCTA" class="formLabel">Texto do Botão</label>
                            <input
                                type="text"
                                id="textoCTA"
                                class="formInput"
                                placeholder="Escreva a CTA"
                                value="Escreva a CTA" />
                        </div>
                        <div class="formGrid3 estiloEditavel">
                            <div class="formGroup">
                                <label for="corTextoCTA" class="formLabel">
                                    Cor do Texto</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corTextoCTAColor"
                                        value="#000000"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corTextoCTA"
                                        class="colorInput"
                                        placeholder="#000000"
                                        value="#000000" />
                                </div>
                            </div>
                            <div class="formGroup">
                                <label for="corFundoCTA" class="formLabel">
                                    Cor de Fundo</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corFundoCTAColor"
                                        value="#ffffff"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corFundoCTA"
                                        class="colorInput"
                                        placeholder="#ffffff"
                                        value="#ffffff" />
                                </div>
                            </div>
                        </div>
                        <div class="estiloEditavel">
                            <label for="corBordaCTA" class="formLabel">
                                Cor da Borda</label>
                            <div class="colorInputWrapper">
                                <input
                                    type="color"
                                    id="corBordaCTAColor"
                                    value="#FFFFFF"
                                    class="colorPicker" />
                                <input
                                    type="text"
                                    id="corBordaCTA"
                                    class="colorInput"
                                    placeholder="#FFFFFF"
                                    value="#FFFFFF" />
                            </div>
                        </div>
                    </div>

                    <!-- Cores de Fundo -->
                    <div id="fundoSection" class="contentSection estiloEditavel">
                        <h4 class="contentSectionTitle">Cores de Fundo</h4>
                        <div class="formGrid">
                            <div class="formGroup">
                                <label for="corInicio" class="formLabel">
                                    Cor de Início (Gradiente)</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corInicioColor"
                                        value="#9EEBFF"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corInicio"
                                        class="colorInput"
                                        placeholder="#9EEBFF"
                                        value="#9EEBFF" />
                                </div>
                            </div>
                            <div class="formGroup">
                                <label for="corFim" class="formLabel">
                                    Cor de Fim (Gradiente)</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corFimColor"
                                        value="#000596"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corFim"
                                        class="colorInput"
                                        placeholder="#000596"
                                        value="#000596" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Botão Fechar -->
                    <div class="contentSection">
                        <h4 class="contentSectionTitle">Botão Fechar</h4>
                        <div class="formGrid">
                            <div class="formGroup">
                                <label for="textoBtnFechar" class="formLabel">
                                    Texto do Botão</label>
                                <input
                                    type="text"
                                    id="textoBtnFechar"
                                    class="formInput"
                                    placeholder="Fechar"
                                    value="Fechar" />
                            </div>
                            <div id="corBtnFecharGroup" class="formGroup estiloEditavel">
                                <label for="corBtnFechar" class="formLabel">
                                    Cor do Texto</label>
                                <div class="colorInputWrapper">
                                    <input
                                        type="color"
                                        id="corBtnFecharColor"
                                        value="#ffffff"
                                        class="colorPicker" />
                                    <input
                                        type="text"
                                        id="corBtnFechar"
                                        class="colorInput"
                                        placeholder="#ffffff"
                                        value="#ffffff" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Seção 4: Configurações de Link -->
            <div class="accordionItem">
                <button
                    type="button"
                    class="accordionHeader"
                    data-section="configuracoesLink">
                    <h3 class="accordionTitle">Configurações de Redirecionamento</h3>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="accordionIcon">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                <div
                    class="accordionContent"
                    id="configuracoesLink"
                    style="display: none">
                    <div class="formGrid">
                        <div class="formGroup">
                            <label for="tipoLink" class="formLabel">Tipo de Link</label>
                            <select id="tipoLink" class="formSelect">
                                <option value="3">Push Deep Link</option>
                                <option value="1">Sem redirecionamento</option>
                                <option value="2">Link</option>
                            </select>
                        </div>
                        <div class="formGroup">
                            <div
                                id="linkSection"
                                class="linkContainer"
                                style="display: none">
                                <label for="link" class="formLabel">URL</label>
                                <input
                                    type="text"
                                    id="link"
                                    class="formInput"
                                    placeholder="https://www.exemplo.com.br" />

                                <label for="codigo" class="formLabel">Código</label>
                                <select id="codigo" class="formSelect">
                                    <option value="">Selecione um código</option>
                                    <option value="manual">Inserir código manualmente</option>
                                    <option value="23172">23172 - Site Banco Mercantil</option>
                                    <option value="22703">22703 - WhatsApp</option>
                                    <option value="23667">23667 - Site Shop Mercantil</option>
                                    <option value="23201">23201 - Site Meu INSS</option>
                                    <option value="22188">22188 - Site MB+</option>
                                    <option value="23427">23427 - Site Veloe</option>
                                    <option value="24353">24353 - Site Externo - Generico</option>
                                </select>
                                <div
                                    id="codigoManualContainer"
                                    class="manualInputContainer"
                                    style="display: none">
                                    <input
                                        type="text"
                                        id="codigoManual"
                                        placeholder="Digite o código manualmente"
                                        class="formInput" />
                                </div>
                            </div>

                            <div id="pushSection" class="linkContainer">
                                <label for="ID" class="formLabel">Redirecionamento</label>
                                <select id="ID" class="formSelect">
                                    <option value="">Carregando Opções...</option>
                                </select>
                                <div
                                    id="IDManualContainer"
                                    class="manualInputContainer"
                                    style="display: none">
                                    <input
                                        type="text"
                                        id="IDManual"
                                        placeholder="Digite o ID manualmente"
                                        class="formInput" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Botão de Ação -->
            <div class="actionButtonContainer">
                <asp:Button runat="server" ID="btnEnviarAPI" class="btnEnviarAPI" Text="Cadastrar"></asp:Button>
                <button type="button" id="btnBaixarScript" class="btnBaixarScript">Baixar Script</button>
            </div>
        </div>

        <!-- Preview -->
        <div class="previewSection">
            <!-- Mockup iPhone 13 -->
            <div class="iphone13Outer iphone13Light" id="iphone13Outer">
                <div class="iphone13Device" id="iphone13Device">
                    <span class="iphone13Btn iphone13BtnSilent"></span>
                    <span class="iphone13Btn iphone13BtnVolUp"></span>
                    <span class="iphone13Btn iphone13BtnVolDown"></span>
                    <span class="iphone13Btn iphone13BtnPower"></span>
                    <div class="iphone13Bezel">
                        <div class="iphone13Screen">
                            <!-- Interface do app por trás do popup -->
                            <div class="phoneScreen">
                                <div class="appHeader">
                                    <div class="headerTop">
                                        <div class="greeting">Olá, Fulano(a)!</div>
                                        <div class="headerControls">
                                            <div class="headerControl">
                                                <svg xmlns="http://www.w3.org/2000/svg"
                                                    width="20"
                                                    height="20"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                    stroke-linecap="round"
                                                    stroke-linejoin="round">
                                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="accountInfo">Agência: 0001 | Conta: 09999999-1</div>

                                    <div class="balanceLabel">Saldo</div>
                                    <div class="balanceInfo">
                                        <div class="balanceValue">R$ 2.138,28</div>
                                        <div class="balanceAction">Ver extrato &gt;</div>
                                    </div>
                                </div>

                                <div class="quickMenu">
                                    <div class="quickAccessItem">
                                        <div class="quickAccessIcon">
                                            <svg xmlns="http://www.w3.org/2000/svg"
                                                class="icon"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2">
                                                <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                                            </svg>
                                        </div>
                                        <span class="quickAccessText">Pix</span>
                                    </div>
                                    <div class="quickAccessItem">
                                        <div class="quickAccessIcon">
                                            <svg xmlns="http://www.w3.org/2000/svg"
                                                class="icon"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2">
                                                <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                        </div>
                                        <span class="quickAccessText">Empréstimos</span>
                                    </div>
                                    <div class="quickAccessItem">
                                        <div class="quickAccessIcon">
                                            <svg xmlns="http://www.w3.org/2000/svg"
                                                class="icon"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2">
                                                <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                                            </svg>
                                        </div>
                                        <span class="quickAccessText">Investir</span>
                                    </div>
                                    <div class="quickAccessItem">
                                        <div class="quickAccessIcon">
                                            <svg xmlns="http://www.w3.org/2000/svg"
                                                class="icon"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2">
                                                <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                                            </svg>
                                        </div>
                                        <span class="quickAccessText">Pagar</span>
                                    </div>
                                </div>

                                <div class="appContent">
                                    <h3 class="appHeading">Destaques para você</h3>

                                    <div class="appCardWhite">
                                        <div class="appCardHeader">
                                            <div>
                                                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                                                    <div style="background-color: #e5f0ff; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; margin-right: 8px;">
                                                        <svg width="20"
                                                            height="20"
                                                            viewbox="0 0 24 24"
                                                            fill="none"
                                                            stroke="#0047FF"
                                                            stroke-width="2">
                                                            <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                                        </svg>
                                                    </div>
                                                    <h4 class="appCardTitle" style="margin: 0">Saque Aniversário FGTS
                                                    </h4>
                                                </div>
                                                <p style="font-size: 0.8rem; margin: 0">
                                                    Novidade! Antecipe agora seu saldo do FGTS com as melhores
                                                    taxas de mercado!
                                                </p>
                                            </div>
                                            <div>
                                                <svg xmlns="http://www.w3.org/2000/svg"
                                                    width="20"
                                                    height="20"
                                                    viewbox="0 0 24 24"
                                                    fill="none"
                                                    stroke="#0047FF"
                                                    stroke-width="2">
                                                    <path d="M9 18l6-6-6-6"></path>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>


                                    <div class="appCardWhite">
                                        <div class="appCardHeader">
                                            <div>
                                                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                                                    <div style="background-color: #e5f0ff; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; margin-right: 8px;">
                                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0047FF" stroke-width="2">
                                                            <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                                                        </svg>
                                                    </div>
                                                    <h4 class="appCardTitle" style="margin: 0">Cartões</h4>
                                                </div>
                                                <p style="font-size: 0.8rem; margin: 0">
                                                    Repaginamos a nossa área de cartões. Confira as novidades!
                                                </p>
                                            </div>
                                            <div>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0047FF" stroke-width="2">
                                                    <path d="M9 18l6-6-6-6"></path>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="bottomNav">
                                    <div class="navItem active">
                                        <svg xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2"
                                            class="navIcon">
                                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                                        </svg>
                                        <span>Início</span>
                                    </div>
                                    <div class="navItem">
                                        <svg xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2"
                                            class="navIcon">
                                            <circle cx="12" cy="12" r="10"></circle>
                                            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                                            <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                        </svg>
                                        <span>Ajuda</span>
                                    </div>
                                    <div class="navItem">
                                        <svg xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2"
                                            class="navIcon">
                                            <line x1="4" y1="12" x2="20" y2="12"></line>
                                            <line x1="4" y1="6" x2="20" y2="6"></line>
                                            <line x1="4" y1="18" x2="20" y2="18"></line>
                                        </svg>
                                        <span>Serviços</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Container do Popup (tela cheia, sobre a interface do app) -->
                            <div class="popupContainer">
                                <!-- Popup com Imagem Livre (335) -->
                                <div id="popupPreviewFull" class="popupPreviewFull">
                                    <div id="popupImageFull" class="popupImageFull">
                                        <div id="btnFecharFull" class="btnFechar">
                                            X <span id="btnFecharTextoFull">Fechar</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Popup com Imagem Superior (333): bottom sheet com imagem retangular -->
                                <div id="popupPreview333" class="popup333Overlay" style="display: none">
                                    <div id="popup333Sheet" class="popup333Sheet">
                                        <img id="popup333Image" class="popup333Image" alt="" style="display: none" />
                                        <div id="popup333ImagePlaceholder" class="popup333ImagePlaceholder">Imagem retangular</div>
                                        <div class="popup333Body">
                                            <div id="popup333Tag" class="popup333Tag">
                                                <span id="popup333TagIcon" class="popup333TagIcon"></span>
                                                <span id="popup333TagTexto"></span>
                                            </div>
                                            <div id="popupTitle333" class="popup333Title">Escreva um título</div>
                                            <div id="popupSubtitle333" class="popup333Subtitle">Escreva um subtítulo</div>
                                        </div>
                                        <!-- CTA e botão fechar (cor própria, contornado) -->
                                        <div class="popup333Actions">
                                            <div id="popupCTA333" class="popup333CTA">Escreva a CTA</div>
                                            <div id="btnFechar333" class="popup333CTA"><span id="btnFecharTexto333">Fechar</span></div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Popup com Imagem Inferior (334) -->
                                <div id="popupPreview334" class="popupPreview" style="display: none">
                                    <div id="btnFechar334" class="btnFechar">
                                        X <span id="btnFecharTexto334">Fechar</span>
                                    </div>
                                    <div class="popupContent">
                                        <div id="popupTitle334" class="popupTitle">Escreva um título</div>
                                        <div id="popupSubtitle334" class="popupSubtitle">Escreva um subtítulo</div>
                                    </div>
                                    <div id="popupImageMiddle" class="popupImageMiddle"></div>
                                    <div id="popupCTA334" class="popupCTA">Escreva a CTA</div>
                                </div>
                            </div>

                            <!-- Barra de status iOS -->
                            <div class="iphone13StatusBar">
                                <div class="iphone13StatusLeft" id="phoneTime">9:41</div>
                                <div class="iphone13StatusRight">
                                    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" fill="currentColor">
                                        <rect x="0" y="8" width="3" height="4" rx="1" />
                                        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                                        <rect x="10" y="3" width="3" height="9" rx="1" />
                                        <rect x="15" y="0" width="3" height="12" rx="1" />
                                    </svg>
                                    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true" fill="currentColor">
                                        <path d="M8 2.3c2.2 0 4.2.85 5.7 2.25l1.1-1.15A9.6 9.6 0 0 0 8 .7 9.6 9.6 0 0 0 1.2 3.4l1.1 1.15A8 8 0 0 1 8 2.3Z" />
                                        <path d="M8 5.6c1.3 0 2.5.5 3.4 1.3l1.1-1.15A6.4 6.4 0 0 0 8 4c-1.75 0-3.35.7-4.5 1.75L4.6 6.9A4.8 4.8 0 0 1 8 5.6Z" />
                                        <path d="M8 8.9c.45 0 .85.15 1.15.45L8 11.6 6.85 9.35c.3-.3.7-.45 1.15-.45Z" />
                                        <path d="M8 7.25c.9 0 1.7.35 2.3.9l-1.15 1.2A1.6 1.6 0 0 0 8 8.9c-.45 0-.85.15-1.15.45L5.7 8.15c.6-.55 1.4-.9 2.3-.9Z" />
                                    </svg>
                                    <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true">
                                        <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" stroke-opacity="0.4" />
                                        <rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor" />
                                        <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" fill-opacity="0.45" />
                                    </svg>
                                </div>
                            </div>

                            <!-- Notch -->
                            <svg class="iphone13Notch" width="174" height="32" viewBox="0 0 174 32" aria-hidden="true">
                                <path d="M0 0H174Q168 0 168 6V12Q168 32 148 32H26Q6 32 6 12V6Q6 0 0 0Z" fill="#000" />
                                <rect x="66" y="7" width="42" height="5" rx="2.5" fill="#1c1c1e" />
                                <circle cx="120" cy="9.5" r="4.5" fill="#0d0d12" />
                                <circle cx="120" cy="9.5" r="2" fill="#1a2440" />
                            </svg>

                            <div class="iphone13HomeIndicator"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal: importar script já gerado (.txt) -->
    <div id="importarModal" class="importarOverlay" style="display: none">
        <div class="importarModal" role="dialog" aria-modal="true" aria-labelledby="importarTitulo">
            <div class="importarModalTopo">
                <h3 id="importarTitulo" class="importarModalTitulo">Importar script de Popup</h3>
                <button type="button" id="btnFecharImportar" class="importarFechar" aria-label="Fechar">&times;</button>
            </div>
            <div id="importarDropzone" class="importarDropzone" tabindex="0">
                <svg class="importarDropzoneIcone" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/></svg>
                <span id="importarDropzoneTexto">Arraste o .txt aqui ou <u>clique para escolher</u></span>
                <input type="file" id="importarArquivo" accept=".txt,.sql,text/plain" style="display: none" />
            </div>
            <label for="importarConteudo" class="importarRotulo">ou cole o conteúdo do script</label>
            <textarea id="importarConteudo" class="importarTextarea" spellcheck="false" placeholder="-- substituindo ação ... DELETE ... INSERT INTO ..."></textarea>
            <div id="importarErro" class="importarErro" style="display: none"></div>
            <p class="importarNota">Os campos atuais do formulário serão substituídos pelos do script.</p>
            <div class="importarAcoes">
                <button type="button" id="btnCancelarImportar" class="importarBotaoSecundario">Cancelar</button>
                <button type="button" id="btnConfirmarImportar" class="importarBotaoPrimario">Importar e editar</button>
            </div>
        </div>
    </div>

    <!-- Modal para status da API -->
    <div id="statusModal" class="modal">
        <div class="modalContent">
            <h3 id="modalTitle" class="modalTitle">Processando...</h3>
            <p id="modalMessage" class="modalMessage">Enviando dados para a API.</p>
            <button id="modalButton" class="modalButton">OK</button>
        </div>
    </div>



    <script src="script.js"></script>
    <script src="api-service.js"></script>
</asp:Content>
