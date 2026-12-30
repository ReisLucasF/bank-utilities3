import React, { useState, useEffect, useRef } from "react";
import styles from "/styles/CardCreator.module.css";
import { ChevronDown } from "lucide-react";
import IPhone13Frame from "./IPhone13Frame";
import AppHomeMock from "./AppHomeMock";
import ImportarScript from "./ImportarScript";
import { base64ParaArquivo, mapearNavegacao } from "./scriptAcaoParser";

const LAYOUTS_CARD = ["319", "320", "321", "271", "322", "323", "324", "275"];

const CardCreator = () => {
  const MAX_TITULO = 25;
  const MAX_SUBTITULO = 90;

  // Estados para gerenciar os valores do formulário
  const [numeroAcao, setNumeroAcao] = useState("");
  const [imagem, setImagem] = useState(null);
  const [imagemPreview, setImagemPreview] = useState("");
  const [tipoLayout, setTipoLayout] = useState("319");
  const [titulo, setTitulo] = useState("Escreva um título");
  const [corTitulo, setCorTitulo] = useState("#1526FF");
  const [subtitulo, setSubtitulo] = useState("Escreva um subtítulo");
  const [corSubtitulo, setCorSubtitulo] = useState("#1526FF");
  const [textoCTA, setTextoCTA] = useState("Escreva a CTA");
  const [corTextoCTA, setCorTextoCTA] = useState("#FFFFFF");
  const [corFundoCTA, setCorFundoCTA] = useState("#1526FF");
  const [corBordaCTA, setCorBordaCTA] = useState("#1526FF");
  const [corInicio, setCorInicio] = useState("#E1E2E0");
  const [corFim, setCorFim] = useState("#E1E2E0");
  const [tipoLink, setTipoLink] = useState("3");
  const [link, setLink] = useState("");
  const [codigo, setCodigo] = useState("");
  const [codigoManual, setCodigoManual] = useState("");
  const [ID, setID] = useState("");
  const [IDManual, setIDManual] = useState("");
  const [statusArquivo, setStatusArquivo] = useState("");
  const [statusArquivoCor, setStatusArquivoCor] = useState("");
  const [opcoesRedirecionamento, setOpcoesRedirecionamento] = useState([]);
  const [codigosLink, setCodigosLink] = useState([]);

  useEffect(() => {
    const carregarOpcoesRedirecionamento = async () => {
      try {
        const response = await fetch("/redirecionamentos.json");
        if (!response.ok) {
          throw new Error("Falha ao carregar redirecionamentos.json");
        }
        const data = await response.json();
        setOpcoesRedirecionamento(data);
      } catch (error) {
        console.error("Erro ao carregar redirecionamentos:", error);
      }
    };

    carregarOpcoesRedirecionamento();
  }, []);

  useEffect(() => {
    const carregarCodigosLink = async () => {
      try {
        const response = await fetch("/codigos.json");
        if (!response.ok) {
          throw new Error("Falha ao carregar codigos.json");
        }
        const data = await response.json();
        setCodigosLink(data);
      } catch (error) {
        console.error("Erro ao carregar codigos:", error);
      }
    };

    carregarCodigosLink();
  }, []);

  // Estados para controlar as seções abertas do accordion
  const [secaoAberta, setSecaoAberta] = useState({
    tipoLayout: true, // primeiro escolhe o layout, depois imagem e número
    informacoesBasicas: false,
    conteudoCores: false,
    configuracoesLink: false,
  });

  // Refs para os inputs de cor
  const corTituloRef = useRef(null);
  const corSubtituloRef = useRef(null);
  const corTextoCTARef = useRef(null);
  const corFundoCTARef = useRef(null);
  const corBordaCTARef = useRef(null);
  const corInicioRef = useRef(null);
  const corFimRef = useRef(null);

  // Efeito para atualizar os inputs de cor quando os valores mudam
  useEffect(() => {
    if (corTituloRef.current) corTituloRef.current.value = corTitulo;
    if (corSubtituloRef.current) corSubtituloRef.current.value = corSubtitulo;
    if (corTextoCTARef.current) corTextoCTARef.current.value = corTextoCTA;
    if (corFundoCTARef.current) corFundoCTARef.current.value = corFundoCTA;
    if (corBordaCTARef.current) corBordaCTARef.current.value = corBordaCTA;
    if (corInicioRef.current) corInicioRef.current.value = corInicio;
    if (corFimRef.current) corFimRef.current.value = corFim;
  }, [
    corTitulo,
    corSubtitulo,
    corTextoCTA,
    corFundoCTA,
    corBordaCTA,
    corInicio,
    corFim,
  ]);

  // Função para alternar seção do accordion
  const toggleSecao = (secao) => {
    setSecaoAberta((prev) => {
      const novoEstado = { ...prev };

      // Fechamos todas as seções primeiro
      Object.keys(novoEstado).forEach((key) => {
        novoEstado[key] = false;
      });

      // Abrimos apenas a selecionada, a menos que já estivesse aberta
      novoEstado[secao] = !prev[secao];

      return novoEstado;
    });
  };

  const handleImagemChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      // Validação de tamanho PRIMEIRO (100KB = 100 * 1024 bytes)
      if (file.size > 100 * 1024) {
        alert(
          "A imagem deve ter no máximo 100KB. Por favor, selecione uma imagem menor.",
        );

        // Limpa o input file
        e.target.value = "";

        // Reseta os estados
        setImagem(null);
        setImagemPreview("");
        setStatusArquivo("Arquivo muito grande (máximo 100KB)");
        setStatusArquivoCor("red");

        return; // Para aqui, não processa mais nada
      }

      // Se chegou até aqui, o arquivo está dentro do limite
      setImagem(file);
      setStatusArquivo(
        `Arquivo selecionado: ${file.name} (${(file.size / 1024).toFixed(1)}KB)`,
      );
      setStatusArquivoCor("green");

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagemPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImagem(null);
      setImagemPreview("");
      setStatusArquivo("Nenhum arquivo selecionado");
      setStatusArquivoCor("red");
    }
  };

  // Função para validar formato hexadecimal de cores
  const validarFormatoHex = (cor) => {
    if (!cor || cor === "") return true; // Permitir vazio
    if (!cor.startsWith("#") || cor.length !== 7) return false;
    const hexRegex = /^#[0-9A-Fa-f]{6}$/;
    return hexRegex.test(cor);
  };

  // Função para verificar o comprimento da cor e seu formato
  const verificarComprimentoCor = (cor, nomeCampo) => {
    if (cor.length === 0) return true;
    if (!validarFormatoHex(cor)) {
      alert(
        `A cor do campo ${nomeCampo} deve ser um valor hexadecimal válido (ex: #FF0000). Por favor, corrija!`,
      );
      return false;
    }
    return true;
  };

  // Função para verificar contraste entre cores
  const verificarContrasteCores = (corFundo, corTexto, tipoTexto) => {
    if (!corFundo || !corTexto) return true;
    if (corFundo.toLowerCase() === corTexto.toLowerCase()) {
      alert(
        `A cor de fundo e a cor do ${tipoTexto} não podem ser iguais, pois o texto ficará invisível.`,
      );
      return false;
    }
    return true;
  };

  // Função para obter nome amigável dos campos
  const obterNomeAmigavel = (idCampo) => {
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
  };

  // Função para remover caracteres indesejados do texto
  const removerCaracteresIndesejados = (texto) => {
    if (!texto) return "";
    texto = texto.replace(/R\$(?=[\[\]'"`]\S)/g, "");
    return texto.replace(/[\[\]'"`]/g, "");
  };

  const caracteresRestantesTitulo = MAX_TITULO - titulo.length;
  const caracteresRestantesSubtitulo = MAX_SUBTITULO - subtitulo.length;

  // Gerar o script
  const gerarScript = (e) => {
    e.preventDefault();

    const possuiEmoji = (texto) => /\p{Extended_Pictographic}/u.test(texto);

    if (possuiEmoji(titulo)) {
      alert("O título não pode conter emojis.");
      return;
    }
    if (possuiEmoji(subtitulo)) {
      alert("O subtítulo não pode conter emojis.");
      return;
    }
    if (textoCTA && possuiEmoji(textoCTA)) {
      alert("O texto da CTA não pode conter emojis.");
      return;
    }

    // Validações básicas
    if (!imagem) {
      alert("É necessário selecionar uma imagem.");
      return;
    }

    if (!numeroAcao) {
      alert("É necessário informar o número de ação.");
      return;
    }

    // Limita a quantidade de caracteres
    if (titulo.length > MAX_TITULO) {
      alert(`O título não pode ultrapassar ${MAX_TITULO} caracteres!`);
      return;
    } else if (subtitulo.length > MAX_SUBTITULO) {
      alert(`O subtítulo não pode ultrapassar ${MAX_SUBTITULO} caracteres!`);
      return;
    }

    // Validações de formato hexadecimal para cores
    const cores = [
      { valor: corTitulo, nome: "corTitulo" },
      { valor: corSubtitulo, nome: "corSubtitulo" },
      { valor: corTextoCTA, nome: "corTextoCTA" },
      { valor: corInicio, nome: "corInicio" },
      { valor: corFim, nome: "corFim" },
      { valor: corFundoCTA, nome: "corFundoCTA" },
      { valor: corBordaCTA, nome: "corBordaCTA" },
    ];

    for (const cor of cores) {
      if (!verificarComprimentoCor(cor.valor, obterNomeAmigavel(cor.nome))) {
        return;
      }
    }

    // Validar contraste entre cores
    if (!verificarContrasteCores(corInicio, corTitulo, "título")) return;
    if (!verificarContrasteCores(corFim, corTitulo, "título")) return;
    if (!verificarContrasteCores(corInicio, corSubtitulo, "subtítulo")) return;
    if (!verificarContrasteCores(corFim, corSubtitulo, "subtítulo")) return;
    if (!verificarContrasteCores(corFundoCTA, corTextoCTA, "texto CTA")) return;

    // Verificar campos que não podem conter espaço
    const camposComEspaco = {
      corBordaCTA: "Cor da borda da CTA",
      corFundoCTA: "Cor de fundo da CTA",
      corFim: "Cor de fim do fundo",
      corInicio: "Cor de início do fundo",
      corTextoCTA: "Cor do texto da CTA",
      corSubtitulo: "Cor do subtítulo",
      corTitulo: "Cor do título",
    };

    for (const campoId in camposComEspaco) {
      const valorCampo = eval(campoId).trim();
      if (valorCampo && valorCampo.includes(" ")) {
        alert(
          `O campo ${camposComEspaco[campoId]} não pode conter espaços em branco.`,
        );
        return;
      }
    }

    let tituloFinal = titulo;
    let subtituloFinal = subtitulo;
    let textoCTAFinal = textoCTA;
    let corTituloFinal = corTitulo;
    let corSubtituloFinal = corSubtitulo;
    let corTextoCTAFinal = corTextoCTA;
    let corFundoCTAFinal = corFundoCTA;
    let corBordaCTAFinal = corBordaCTA;

    switch (tipoLayout) {
      case "320":
      case "323":
        subtituloFinal = "";
        corSubtituloFinal = "";
        break;
      case "321":
      case "324":
        tituloFinal = "";
        corTituloFinal = "";
        break;
      case "271":
      case "275":
        textoCTAFinal = "";
        corTextoCTAFinal = "";
        corFundoCTAFinal = "";
        corBordaCTAFinal = "";
        break;
    }

    setStatusArquivo("Gerando script...");
    setStatusArquivoCor("blue");

    const reader = new FileReader();
    reader.onload = function (e) {
      let idCATFinal = ID;
      let codigoFinal = codigo;
      let metodo = "";
      let linkValue = "";

      if (tipoLink === "1") {
        // Sem redirecionamento
        codigoFinal = "";
        idCATFinal = "0";
        metodo = "";
      } else if (tipoLink === "2") {
        // Link
        idCATFinal = "0";
        metodo = "Link";
        linkValue = link ? link.trim() : "";

        if (!linkValue) {
          alert("É necessário informar um link de redirecionamento.");
          setStatusArquivo("Erro ao gerar script: falta link");
          setStatusArquivoCor("red");
          return;
        }
      } else if (tipoLink === "3") {
        // Push deep link
        codigoFinal = "";
        metodo = "PshDpLink";

        if (!idCATFinal) {
          alert("É necessário informar um ID de redirecionamento.");
          setStatusArquivo("Erro ao gerar script: falta ID");
          setStatusArquivoCor("red");
          return;
        }
      }

      if (idCATFinal === "manual") {
        idCATFinal = IDManual;
      }

      if (codigoFinal === "manual") {
        codigoFinal = codigoManual;
      }

      const tituloLimpo = removerCaracteresIndesejados(tituloFinal);
      const subtituloLimpo = removerCaracteresIndesejados(subtituloFinal);

      fetch("/modeloCard.json")
        .then((response) => response.json())
        .then((modeloJson) => {
          const imageBase64 = reader.result.split(",")[1];

          let script = modeloJson.script
            .replace("${ImagemEmBase64}", imageBase64)
            .replaceAll(/\${numeroAcao}/g, numeroAcao)
            .replace(/\${tipoLayout}/g, tipoLayout)
            .replace("${titulo}", tituloLimpo)
            .replace("${subtitulo}", subtituloLimpo)
            .replace("${textoCTA}", textoCTAFinal)
            .replace("${corTitulo}", corTituloFinal)
            .replace("${corSubtitulo}", corSubtituloFinal)
            .replace("${corTextoCTA}", corTextoCTAFinal)
            .replace("${corFundoCTA}", corFundoCTAFinal)
            .replace("${corBordaCTA}", corBordaCTAFinal)
            .replace("${corInicio}", corInicio)
            .replace("${corFim}", corFim)
            .replace("${metodo}", metodo)
            .replace("${link}", linkValue)
            .replace("${codigo}", codigoFinal)
            .replace("${idCAT}", idCATFinal);

          const blob = new Blob([script], { type: "text/plain" });
          const downloadLink = document.createElement("a");
          downloadLink.href = window.URL.createObjectURL(blob);
          downloadLink.download = `script_card_${numeroAcao}.txt`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);

          setStatusArquivo(`Script gerado com sucesso! Download iniciado.`);
          setStatusArquivoCor("green");
        })
        .catch((error) => {
          console.error("Erro ao carregar o modelo:", error);
          setStatusArquivo(`Erro ao gerar script: ${error.message}`);
          setStatusArquivoCor("red");
        });
    };

    // Ler a imagem como base64
    reader.readAsDataURL(imagem);
  };

  // Determinar qual preview mostrar com base no layout
  const isLayoutDireita = ["322", "323", "324", "275"].includes(tipoLayout);

  // Determinar a visibilidade dos elementos com base no layout
  // Preenche o formulário a partir de um script .txt já gerado
  // (o preview ao lado passa a mostrar o card importado).
  const importarScript = (d) => {
    const avisos = [];
    const corOuAtual = (valor, setter) => valor && setter(valor);

    setNumeroAcao(d.numeroAcao);
    setTipoLayout(d.layout);
    setTitulo(d.titulo);
    setSubtitulo(d.subtitulo);
    setTextoCTA(d.textoCTA);
    // Cor vazia no script = campo oculto pelo layout: mantém a cor atual
    corOuAtual(d.corTitulo, setCorTitulo);
    corOuAtual(d.corSubtitulo, setCorSubtitulo);
    corOuAtual(d.corTextoCTA, setCorTextoCTA);
    corOuAtual(d.corFundoCTA, setCorFundoCTA);
    corOuAtual(d.corBordaCTA, setCorBordaCTA);
    corOuAtual(d.corInicio, setCorInicio);
    corOuAtual(d.corFim, setCorFim);

    const nav = mapearNavegacao(d, codigosLink, opcoesRedirecionamento);
    setTipoLink(nav.tipoLink);
    setLink(nav.link);
    setCodigo(nav.codigo);
    setCodigoManual(nav.codigoManual);
    setID(nav.ID);
    setIDManual(nav.IDManual);

    if (d.imagemBase64) {
      const arquivo = base64ParaArquivo(
        d.imagemBase64,
        d.imagemMime,
        `card_${d.numeroAcao || "importado"}`,
      );
      setImagem(arquivo);
      setImagemPreview(d.imagemSrc);
      setStatusArquivo(
        `Imagem importada do script (${Math.ceil(arquivo.size / 1024)} KB)`,
      );
      setStatusArquivoCor("green");
      if (arquivo.size > 100 * 1024) {
        avisos.push("A imagem do script tem mais de 100KB.");
      }
    } else {
      setImagem(null);
      setImagemPreview("");
      setStatusArquivo("O script não tem imagem válida: selecione uma imagem");
      setStatusArquivoCor("red");
    }

    if (d.titulo.length > MAX_TITULO) {
      avisos.push(`O título tem mais de ${MAX_TITULO} caracteres.`);
    }
    if (d.subtitulo.length > MAX_SUBTITULO) {
      avisos.push(`O subtítulo tem mais de ${MAX_SUBTITULO} caracteres.`);
    }
    return avisos;
  };

  const mostrarTitulo = !["321", "324"].includes(tipoLayout);
  const mostrarSubtitulo = !["320", "323"].includes(tipoLayout);
  const mostrarCTA = !["271", "275"].includes(tipoLayout);

  return (
    <div className={styles.contentContainer}>
      {/* Formulário */}
      <div className={styles.formSection}>
        <form className={styles.formCard}>
          <ImportarScript
            tipo="card"
            layoutsValidos={LAYOUTS_CARD}
            onImportar={importarScript}
          />

          {/* Seção 1: Tipo de Layout */}
          <div className={styles.accordionItem}>
            <button
              type="button"
              className={`${styles.accordionHeader} ${secaoAberta.tipoLayout ? styles.active : ""}`}
              onClick={() => toggleSecao("tipoLayout")}
            >
              <h3 className={styles.accordionTitle}>Tipo de Layout</h3>
              <ChevronDown
                className={`${styles.accordionIcon} ${secaoAberta.tipoLayout ? styles.rotated : ""}`}
              />
            </button>

            {secaoAberta.tipoLayout && (
              <div className={styles.accordionContent}>
                <label htmlFor="tipoLayout" className={styles.formLabel}>
                  Tipo de Layout
                </label>
                <select
                  id="tipoLayout"
                  className={styles.formSelect}
                  value={tipoLayout}
                  onChange={(e) => setTipoLayout(e.target.value)}
                >
                  <option value="319">
                    Cartão com imagem à esquerda - título, subtítulo e CTA à
                    direita
                  </option>
                  <option value="320">
                    Cartão com imagem à esquerda - título e CTA à direita (sem
                    subtítulo)
                  </option>
                  <option value="321">
                    Cartão com imagem à esquerda - subtítulo e CTA à direita
                    (sem título)
                  </option>
                  <option value="271">
                    Cartão com imagem à esquerda - título e subtítulo à direita
                    (sem CTA)
                  </option>
                  <option value="322">
                    Cartão com imagem à direita - título, subtítulo e CTA à
                    esquerda
                  </option>
                  <option value="323">
                    Cartão com imagem à direita - título e CTA à esquerda (sem
                    subtítulo)
                  </option>
                  <option value="324">
                    Cartão com imagem à direita - subtítulo e CTA à esquerda
                    (sem título)
                  </option>
                  <option value="275">
                    Cartão com imagem à direita - título e subtítulo à esquerda
                    (sem CTA)
                  </option>
                </select>
              </div>
            )}
          </div>

          {/* Seção 2: Informações Básicas */}
          <div className={styles.accordionItem}>
            <button
              type="button"
              className={`${styles.accordionHeader} ${secaoAberta.informacoesBasicas ? styles.active : ""}`}
              onClick={() => toggleSecao("informacoesBasicas")}
            >
              <h3 className={styles.accordionTitle}>Informações Básicas</h3>
              <ChevronDown
                className={`${styles.accordionIcon} ${secaoAberta.informacoesBasicas ? styles.rotated : ""}`}
              />
            </button>

            {secaoAberta.informacoesBasicas && (
              <div className={styles.accordionContent}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="numeroAcao" className={styles.formLabel}>
                      Número de Ação
                    </label>
                    <input
                      type="number"
                      id="numeroAcao"
                      className={styles.formInput}
                      placeholder="0000"
                      value={numeroAcao}
                      onChange={(e) => setNumeroAcao(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="imagem" className={styles.formLabel}>
                      Imagem
                    </label>
                    <div className={styles.fileUploadContainer}>
                      <label
                        htmlFor="imagem"
                        className={styles.fileUploadButton}
                      >
                        Selecionar imagem
                      </label>
                      <input
                        type="file"
                        id="imagem"
                        name="imagem"
                        accept=".png, .jpeg, .jpg"
                        className={styles.fileInput}
                        onChange={handleImagemChange}
                      />
                    </div>
                    <span
                      className={styles.statusArquivo}
                      style={{ color: statusArquivoCor }}
                    >
                      {statusArquivo}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Seção 3: Conteúdo e Cores */}
          <div className={styles.accordionItem}>
            <button
              type="button"
              className={`${styles.accordionHeader} ${secaoAberta.conteudoCores ? styles.active : ""}`}
              onClick={() => toggleSecao("conteudoCores")}
            >
              <h3 className={styles.accordionTitle}>Conteúdo e Cores</h3>
              <ChevronDown
                className={`${styles.accordionIcon} ${secaoAberta.conteudoCores ? styles.rotated : ""}`}
              />
            </button>

            {secaoAberta.conteudoCores && (
              <div className={styles.accordionContent}>
                {/* Título e Cor do Título */}
                {mostrarTitulo && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="titulo" className={styles.formLabel}>
                        Título
                      </label>
                      <input
                        type="text"
                        id="titulo"
                        className={styles.formInput}
                        placeholder="Escreva um título"
                        maxLength={MAX_TITULO}
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                      />
                      <span className={styles.charCounter}>
                        {caracteresRestantesTitulo} caracteres restantes
                      </span>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="corTitulo" className={styles.formLabel}>
                        Cor do Título
                      </label>
                      <div className={styles.colorInputContainer}>
                        <input
                          type="color"
                          id="corTituloColor"
                          value={corTitulo}
                          onChange={(e) => setCorTitulo(e.target.value)}
                          className={styles.colorPicker}
                          ref={corTituloRef}
                        />
                        <input
                          type="text"
                          id="corTitulo"
                          className={styles.formInput}
                          placeholder="#000000"
                          pattern="^\S+$"
                          value={corTitulo}
                          onChange={(e) => setCorTitulo(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Subtítulo e Cor do Subtítulo */}
                {mostrarSubtitulo && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="subtitulo" className={styles.formLabel}>
                        Subtítulo
                      </label>
                      <input
                        type="text"
                        id="subtitulo"
                        className={styles.formInput}
                        placeholder="Escreva um subtítulo"
                        maxLength={MAX_SUBTITULO}
                        value={subtitulo}
                        onChange={(e) => setSubtitulo(e.target.value)}
                      />
                      <span className={styles.charCounter}>
                        {caracteresRestantesSubtitulo} caracteres restantes
                      </span>
                    </div>
                    <div className={styles.formGroup}>
                      <label
                        htmlFor="corSubtitulo"
                        className={styles.formLabel}
                      >
                        Cor do Subtítulo
                      </label>
                      <div className={styles.colorInputContainer}>
                        <input
                          type="color"
                          id="corSubtituloColor"
                          value={corSubtitulo}
                          onChange={(e) => setCorSubtitulo(e.target.value)}
                          className={styles.colorPicker}
                          ref={corSubtituloRef}
                        />
                        <input
                          type="text"
                          id="corSubtitulo"
                          className={styles.formInput}
                          placeholder="#000000"
                          pattern="^\S+$"
                          value={corSubtitulo}
                          onChange={(e) => setCorSubtitulo(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Texto CTA e Cor do Texto CTA */}
                {mostrarCTA && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="textoCTA" className={styles.formLabel}>
                        Texto CTA
                      </label>
                      <input
                        type="text"
                        id="textoCTA"
                        className={styles.formInput}
                        placeholder="Escreva a CTA"
                        value={textoCTA}
                        onChange={(e) => setTextoCTA(e.target.value)}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="corTextoCTA" className={styles.formLabel}>
                        Cor do Texto CTA
                      </label>
                      <div className={styles.colorInputContainer}>
                        <input
                          type="color"
                          id="corTextoCTAColor"
                          value={corTextoCTA}
                          onChange={(e) => setCorTextoCTA(e.target.value)}
                          className={styles.colorPicker}
                          ref={corTextoCTARef}
                        />
                        <input
                          type="text"
                          id="corTextoCTA"
                          className={styles.formInput}
                          placeholder="#FFFFFF"
                          pattern="^\S+$"
                          value={corTextoCTA}
                          onChange={(e) => setCorTextoCTA(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Cores de Fundo */}
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="corInicio" className={styles.formLabel}>
                      Cor de Início do Fundo
                    </label>
                    <div className={styles.colorInputContainer}>
                      <input
                        type="color"
                        id="corInicioColor"
                        value={corInicio}
                        onChange={(e) => setCorInicio(e.target.value)}
                        className={styles.colorPicker}
                        ref={corInicioRef}
                      />
                      <input
                        type="text"
                        id="corInicio"
                        className={styles.formInput}
                        placeholder="#9EEBFF"
                        pattern="^\S+$"
                        value={corInicio}
                        onChange={(e) => setCorInicio(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="corFim" className={styles.formLabel}>
                      Cor de Fim do Fundo
                    </label>
                    <div className={styles.colorInputContainer}>
                      <input
                        type="color"
                        id="corFimColor"
                        value={corFim}
                        onChange={(e) => setCorFim(e.target.value)}
                        className={styles.colorPicker}
                        ref={corFimRef}
                      />
                      <input
                        type="text"
                        id="corFim"
                        className={styles.formInput}
                        placeholder="#000596"
                        pattern="^\S+$"
                        value={corFim}
                        onChange={(e) => setCorFim(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Cores de CTA */}
                {mostrarCTA && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="corFundoCTA" className={styles.formLabel}>
                        Cor de Fundo CTA
                      </label>
                      <div className={styles.colorInputContainer}>
                        <input
                          type="color"
                          id="corFundoCTAColor"
                          value={corFundoCTA}
                          onChange={(e) => setCorFundoCTA(e.target.value)}
                          className={styles.colorPicker}
                          ref={corFundoCTARef}
                        />
                        <input
                          type="text"
                          id="corFundoCTA"
                          className={styles.formInput}
                          placeholder="#000000"
                          pattern="^\S+$"
                          value={corFundoCTA}
                          onChange={(e) => setCorFundoCTA(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="corBordaCTA" className={styles.formLabel}>
                        Cor da Borda CTA
                      </label>
                      <div className={styles.colorInputContainer}>
                        <input
                          type="color"
                          id="corBordaCTAColor"
                          value={corBordaCTA}
                          onChange={(e) => setCorBordaCTA(e.target.value)}
                          className={styles.colorPicker}
                          ref={corBordaCTARef}
                        />
                        <input
                          type="text"
                          id="corBordaCTA"
                          className={styles.formInput}
                          placeholder="#FFFFFF"
                          pattern="^\S+$"
                          value={corBordaCTA}
                          onChange={(e) => setCorBordaCTA(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Seção 4: Configurações de Link */}
          <div className={styles.accordionItem}>
            <button
              type="button"
              className={`${styles.accordionHeader} ${secaoAberta.configuracoesLink ? styles.active : ""}`}
              onClick={() => toggleSecao("configuracoesLink")}
            >
              <h3 className={styles.accordionTitle}>Configurações de Link</h3>
              <ChevronDown
                className={`${styles.accordionIcon} ${secaoAberta.configuracoesLink ? styles.rotated : ""}`}
              />
            </button>

            {secaoAberta.configuracoesLink && (
              <div className={styles.accordionContent}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="tipoLink" className={styles.formLabel}>
                      Tipo de Link
                    </label>
                    <select
                      id="tipoLink"
                      className={styles.formSelect}
                      value={tipoLink}
                      onChange={(e) => setTipoLink(e.target.value)}
                    >
                      <option value="3">Push Deep Link</option>
                      <option value="1">Sem redirecionamento</option>
                      <option value="2">Link</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    {tipoLink === "2" && (
                      <div className={styles.linkContainer}>
                        <label htmlFor="link" className={styles.formLabel}>
                          Link
                        </label>
                        <input
                          type="text"
                          id="link"
                          className={styles.formInput}
                          placeholder="https://www.exemplo.com.br"
                          value={link}
                          onChange={(e) => setLink(e.target.value)}
                        />

                        <label htmlFor="codigo" className={styles.formLabel}>
                          Código
                        </label>
                        <select
                          id="codigo"
                          className={styles.formSelect}
                          value={codigo}
                          onChange={(e) => setCodigo(e.target.value)}
                        >
                          <option value="">Selecione um código</option>
                          <option value="manual">
                            Inserir código manualmente
                          </option>
                          {codigosLink.map((opcao) => (
                            <option key={opcao.value} value={opcao.value}>
                              {opcao.value} - {opcao.text}
                            </option>
                          ))}
                        </select>
                        {codigo === "manual" && (
                          <div className={styles.manualInputContainer}>
                            <input
                              type="text"
                              id="manualCodigoInput"
                              placeholder="Digite o código manualmente"
                              className={styles.formInput}
                              value={codigoManual}
                              onChange={(e) => setCodigoManual(e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {tipoLink === "3" && (
                      <div className={styles.linkContainer}>
                        <label htmlFor="ID" className={styles.formLabel}>
                          Redirecionamento
                        </label>
                        <select
                          id="ID"
                          className={styles.formSelect}
                          value={ID}
                          onChange={(e) => setID(e.target.value)}
                        >
                          <option value="">Selecione</option>
                          <option value="manual">Inserir ID manualmente</option>
                          {opcoesRedirecionamento.map((opcao) => (
                            <option key={opcao.value} value={opcao.value}>
                              {opcao.value} - {opcao.text}
                            </option>
                          ))}
                        </select>
                        {ID === "manual" && (
                          <div className={styles.manualInputContainer}>
                            <input
                              type="text"
                              id="manualIDInput"
                              placeholder="Digite o ID manualmente"
                              className={styles.formInput}
                              value={IDManual}
                              onChange={(e) => setIDManual(e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Botão de Ação */}
          <div className={styles.actionButtonContainer}>
            <button
              type="button"
              id="btnGerarScript"
              className={styles.btnGerarScript}
              onClick={gerarScript}
            >
              Baixar Script
            </button>
          </div>
        </form>
      </div>

      {/* Preview */}
      <div className={styles.previewSection}>
        {/* Mockup do iPhone 13 */}
        <IPhone13Frame statusBarBg="#f5f6f8">
          <div className={styles.phoneScreen}>

            <AppHomeMock>
                {/* Card Preview Layout - MANTIDO INTACTO */}
                <div
                  className={`${styles.cardPreview} ${isLayoutDireita ? styles.layoutDireita : styles.layoutEsquerda}`}
                  style={{
                    backgroundImage: `linear-gradient(45deg, ${corInicio}, ${corFim})`,
                  }}
                >
                  <div
                    className={styles.cardPreviewIMG}
                    style={{
                      backgroundImage: imagemPreview
                        ? `url(${imagemPreview})`
                        : "none",
                      backgroundPosition: isLayoutDireita ? "right center" : "left center",
                      backgroundSize: 'cover',
                      order: isLayoutDireita ? 2 : 1,
                    }}
                  ></div>
                  <div
                    className={styles.cardPreviewContent}
                    style={{ order: isLayoutDireita ? 1 : 2 }}
                  >
                    {mostrarTitulo && (
                      <div
                        className={styles.tituloPreview}
                        style={{ color: corTitulo }}
                      >
                        {titulo}
                      </div>
                    )}

                    {mostrarSubtitulo && (
                      <div
                        className={styles.subtituloPreview}
                        style={{ color: corSubtitulo }}
                      >
                        {subtitulo}
                      </div>
                    )}

                    {mostrarCTA && (
                      <div
                        className={styles.textoCTAPreview}
                        style={{
                          color: corTextoCTA,
                          backgroundColor: corFundoCTA,
                          border: `2px solid ${corBordaCTA}`,
                        }}
                      >
                        {textoCTA}
                      </div>
                    )}
                  </div>
                </div>
            </AppHomeMock>
          </div>
        </IPhone13Frame>
      </div>
    </div>
  );
};

export default CardCreator;
