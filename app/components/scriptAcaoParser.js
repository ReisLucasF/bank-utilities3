// Leitura dos scripts .txt gerados pelos criadores de Card e Popup
// (modeloCard.json / modeloPopUp.json). Usado pelo Testar Script e pela
// importação ("editar a partir de um script") nos próprios criadores.

export const detectarTipoScript = (texto) => {
  if (/MENU_ACO_MBK/i.test(texto)) return "card";
  if (/INFORMAC_POPUP_ACO/i.test(texto)) return "popup";
  return null;
};

const extrairBase64 = (texto) => {
  const match = texto.match(/@str\s+varchar\(max\)\s*=\s*'([^']+)'/i);
  return match ? match[1].replace(/\s+/g, "") : "";
};

// MIME da imagem pelo início do base64; "" se não for base64 válido
// (ex.: scripts de exemplo com o placeholder 'imagemembase64').
const detectarMimeBase64 = (base64) => {
  if (!base64) return "";
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0) {
    return "";
  }
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/png";
};

// Corrige cores coladas com prefixo "hashtag" (ex.: "hashtag#ffffff")
// ou sem "#" (ex.: "ffffff").
const normalizarCor = (valor, avisos) => {
  if (typeof valor !== "string") return "";
  let cor = valor.trim();
  if (/^hashtag/i.test(cor)) {
    cor = cor.replace(/^hashtag/i, "");
    avisos.add('Cores com prefixo "hashtag#" foram corrigidas para "#".');
  }
  if (/^[0-9A-Fa-f]{6}$/.test(cor)) cor = `#${cor}`;
  return cor;
};

const extrairNumeroAcao = (texto) => {
  const match = texto.match(/VALUES\s*\(\s*([0-9]+)/i);
  return match ? match[1] : "";
};

const extrairTipoLayout = (texto) => {
  const match = texto.match(/VALUES\s*\(\s*[0-9]+\s*,\s*7\s*,\s*([0-9]+)/i);
  return match ? match[1] : "";
};

const extrairJson = (texto) => {
  // Literal SQL '...{"Titulo"...}...' — aceita espaços antes/depois do JSON,
  // aspas escapadas (\") e aspas simples escapadas do SQL ('').
  const match = texto.match(/'\s*(\{\s*\\?"Titulo[\s\S]*?\})\s*'(?!')/i);
  if (!match) {
    throw new Error("Não consegui encontrar o JSON no script.");
  }

  let json = match[1].replace(/''/g, "'");
  if (/^\{\s*\\"/.test(json)) json = json.replace(/\\"/g, '"');

  try {
    return JSON.parse(json);
  } catch (err) {
    throw new Error(`JSON do script inválido: ${err.message}`);
  }
};

const texto = (v) => (v === undefined || v === null ? "" : String(v));

/**
 * Interpreta um script de Card ou Popup.
 * Retorna { tipo, dados, avisos }, com os valores como estão no script
 * ("" quando ausentes, cores normalizadas). Lança Error se não der para ler.
 */
export const parseScriptAcao = (conteudo, tipoForcado = "auto") => {
  const script = String(conteudo || "").trim();
  if (!script) {
    throw new Error("Cole ou selecione o conteúdo do script gerado.");
  }

  const tipo = tipoForcado !== "auto" ? tipoForcado : detectarTipoScript(script);
  if (!tipo) {
    throw new Error("Não consegui detectar se o script é de card ou popup.");
  }

  const json = extrairJson(script);
  const itemCard = json?.Valor?.ItemCard || {};
  const imagemFundo = itemCard.ImagemFundo || {};
  const complemento = itemCard.Complemento || {};
  const navegacao = itemCard.Navegacao || {};
  const payload = navegacao.Payload || {};
  const botao = itemCard.BotaoLimpar || {};

  const avisos = new Set();
  const cor = (valor) => normalizarCor(valor, avisos);

  const imagemBase64 = extrairBase64(script);
  const imagemMime = detectarMimeBase64(imagemBase64);
  if (!imagemMime) {
    avisos.add("A imagem do script não é um base64 válido; ela não foi carregada.");
  }

  const dados = {
    numeroAcao: extrairNumeroAcao(script) || texto(itemCard.IdentificadorAcao),
    layout: extrairTipoLayout(script) || texto(itemCard.IdTipoRecurso),
    imagemBase64: imagemMime ? imagemBase64 : "",
    imagemMime,
    imagemSrc: imagemMime ? `data:${imagemMime};base64,${imagemBase64}` : "",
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
    corBtnFechar: cor(botao.CorTexto),
  };

  return { tipo, dados, avisos: [...avisos] };
};

// Converte o base64 do script em File, para o criador tratar a imagem
// importada como se tivesse sido selecionada pelo usuário.
export const base64ParaArquivo = (base64, mime, nomeBase = "imagem_importada") => {
  const binario = atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  const extensao = (mime.split("/")[1] || "png").replace("jpeg", "jpg");
  return new File([bytes], `${nomeBase}.${extensao}`, { type: mime });
};

// Tipo de link do formulário ("1" sem redirecionamento, "2" Link,
// "3" Push Deep Link) e valores dos selects, a partir da Navegacao do script.
// Valor fora das listas (codigos.json / redirecionamentos.json) vira "manual".
export const mapearNavegacao = (dados, codigosLink = [], opcoesRedirecionamento = []) => {
  const naLista = (lista, valor) => lista.some((o) => String(o.value) === valor);
  if (dados.metodo === "Link") {
    const codigo = dados.codigo;
    const codigoNaLista = !codigo || naLista(codigosLink, codigo);
    return {
      tipoLink: "2",
      link: dados.link,
      codigo: codigoNaLista ? codigo : "manual",
      codigoManual: codigoNaLista ? "" : codigo,
      ID: "",
      IDManual: "",
    };
  }
  if (dados.metodo === "PshDpLink") {
    const id = dados.idCAT;
    const idNaLista = !id || naLista(opcoesRedirecionamento, id);
    return {
      tipoLink: "3",
      link: "",
      codigo: "",
      codigoManual: "",
      ID: idNaLista ? id : "manual",
      IDManual: idNaLista ? "" : id,
    };
  }
  return { tipoLink: "1", link: "", codigo: "", codigoManual: "", ID: "", IDManual: "" };
};
