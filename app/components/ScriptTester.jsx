import React, { useMemo, useState } from "react";
import pageStyles from "/styles/Page.module.css";
import styles from "/styles/ScriptTester.module.css";
import cardStyles from "/styles/CardCreator.module.css";
import popupStyles from "/styles/PopupCreator.module.css";
import IPhone13Frame from "./IPhone13Frame";
import Popup333Preview from "./Popup333Preview";
import AppHomeMock from "./AppHomeMock";

const mapTituloFont = (id) => {
    const value = String(id || "1");
    if (value === "3") return "20pt";
    if (value === "2") return "18pt";
    return "15pt";
};

const mapSubtituloFont = (id) => {
    const value = String(id || "1");
    if (value === "3") return "15pt";
    if (value === "2") return "14pt";
    return "13pt";
};

const detectType = (text) => {
    if (/MENU_ACO_MBK/i.test(text)) return "card";
    if (/INFORMAC_POPUP_ACO/i.test(text)) return "popup";
    return null;
};

const extractBase64 = (text) => {
    const match = text.match(/@str\s+varchar\(max\)\s*=\s*'([^']+)'/i);
    return match ? match[1].replace(/\s+/g, "") : "";
};

// Monta o data URI da imagem; retorna "" se o conteúdo não for base64 válido
// (ex.: scripts de exemplo com o placeholder 'imagemembase64').
const montarImagemSrc = (base64) => {
    if (!base64) return "";
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0) {
        return "";
    }
    let mime = "image/png";
    if (base64.startsWith("/9j/")) mime = "image/jpeg";
    else if (base64.startsWith("R0lGOD")) mime = "image/gif";
    else if (base64.startsWith("UklGR")) mime = "image/webp";
    return `data:${mime};base64,${base64}`;
};

// Corrige cores coladas com prefixo "hashtag" (ex.: "hashtag#ffffff")
// ou sem "#" (ex.: "ffffff").
const normalizarCor = (valor, avisos) => {
    if (typeof valor !== "string") return valor;
    let cor = valor.trim();
    if (/^hashtag/i.test(cor)) {
        cor = cor.replace(/^hashtag/i, "");
        avisos.add('Cores com prefixo "hashtag#" foram corrigidas para "#".');
    }
    if (/^[0-9A-Fa-f]{6}$/.test(cor)) cor = `#${cor}`;
    return cor;
};

const extractNumeroAcao = (text) => {
    const match = text.match(/VALUES\s*\(\s*([0-9]+)/i);
    return match ? match[1] : "";
};

const extractTipoLayout = (text) => {
    const match = text.match(/VALUES\s*\(\s*[0-9]+\s*,\s*7\s*,\s*([0-9]+)/i);
    return match ? match[1] : "";
};

const extractJson = (text) => {
    // Literal SQL '...{"Titulo"...}...' — aceita espaços antes/depois do JSON,
    // aspas escapadas (\") e aspas simples escapadas do SQL ('').
    const match = text.match(/'\s*(\{\s*\\?"Titulo[\s\S]*?\})\s*'(?!')/i);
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

const CardPreview = ({ data }) => {
    const layout = String(data.layout || "");
    const isLayoutDireita = ["322", "323", "324", "275"].includes(layout);
    const mostrarTitulo = !["321", "324"].includes(layout);
    const mostrarSubtitulo = !["320", "323"].includes(layout);
    const mostrarCTA = !["271", "275"].includes(layout);

    return (
        <div
            className={`${cardStyles.cardPreview} ${isLayoutDireita ? cardStyles.layoutDireita : cardStyles.layoutEsquerda}`}
            style={{
                backgroundImage: `linear-gradient(45deg, ${data.corInicio}, ${data.corFim})`,
            }}
        >
            <div
                className={cardStyles.cardPreviewIMG}
                style={{
                    backgroundImage: data.imagemSrc ? `url(${data.imagemSrc})` : "none",
                    backgroundPosition: isLayoutDireita ? "right center" : "left center",
                    backgroundSize: "cover",
                    order: isLayoutDireita ? 2 : 1,
                }}
            ></div>
            <div
                className={cardStyles.cardPreviewContent}
                style={{ order: isLayoutDireita ? 1 : 2 }}
            >
                {mostrarTitulo && (
                    <div
                        className={cardStyles.tituloPreview}
                        style={{ color: data.corTitulo }}
                    >
                        {data.titulo || "(sem título)"}
                    </div>
                )}
                {mostrarSubtitulo && (
                    <div
                        className={cardStyles.subtituloPreview}
                        style={{ color: data.corSubtitulo }}
                    >
                        {data.subtitulo || "(sem subtítulo)"}
                    </div>
                )}
                {mostrarCTA && (
                    <div className={cardStyles.ctaPreviewWrapper}>
                        <button
                            className={cardStyles.cardCTA}
                            style={{
                                color: data.corTextoCTA,
                                backgroundColor: data.corFundoCTA,
                                border: `2px solid ${data.corBordaCTA}`,
                            }}
                        >
                            {data.textoCTA || "CTA"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const PopupPreview = ({ data }) => {
    const fontSizeTitle = mapTituloFont(data.tamanhoTitulo);
    const fontSizeSubtitle = mapSubtituloFont(data.tamanhoSubtitulo);

    const sharedCTA = (
        <div
            className={popupStyles.popupCTA}
            style={{
                color: data.corTextoCTA,
                backgroundColor: data.corFundoCTA,
                border: `2px solid ${data.corBordaCTA}`,
            }}
        >
            {data.textoCTA || "CTA"}
        </div>
    );

    if (data.layout === "335") {
        return (
            <div className={`${popupStyles.popupPreviewFull} ${popupStyles.layout335}`}>
                <div
                    className={popupStyles.popupImageFull}
                    style={{
                        backgroundImage: data.imagemSrc ? `url(${data.imagemSrc})` : "none",
                    }}
                >
                    <div
                        className={popupStyles.btnFechar}
                        style={{ color: data.corBtnFechar }}
                    >
                        X {data.textoBtnFechar}
                    </div>
                </div>
            </div>
        );
    }

    if (data.layout === "333") {
        return (
            <Popup333Preview
                imagemSrc={data.imagemSrc}
                icone={data.icone}
                textoTag={data.textoTag}
                titulo={data.titulo || "(sem título)"}
                subtitulo={data.subtitulo || "(sem subtítulo)"}
                textoCTA={data.textoCTA || "CTA"}
                textoBtnFechar={data.textoBtnFechar}
                corTitulo={data.corTitulo}
                corSubtitulo={data.corSubtitulo}
                corTextoCTA={data.corTextoCTA}
                corFundoCTA={data.corFundoCTA}
                corBordaCTA={data.corBordaCTA}
                corInicio={data.corInicio}
                corFim={data.corFim}
                fontSizeTitle={fontSizeTitle}
                fontSizeSubtitle={fontSizeSubtitle}
            />
        );
    }

    return (
        <div
            className={`${popupStyles.popupPreview} ${popupStyles.layout334}`}
            style={{
                backgroundImage: `linear-gradient(45deg, ${data.corInicio}, ${data.corFim})`,
            }}
        >
            <div
                className={popupStyles.btnFechar}
                style={{ color: data.corBtnFechar }}
            >
                X {data.textoBtnFechar}
            </div>
            <div className={popupStyles.popupContent}>
                <div
                    className={popupStyles.popupTitle}
                    style={{ color: data.corTitulo, fontSize: fontSizeTitle }}
                >
                    {data.titulo || "(sem título)"}
                </div>
                <div
                    className={popupStyles.popupSubtitle}
                    style={{ color: data.corSubtitulo, fontSize: fontSizeSubtitle }}
                >
                    {data.subtitulo || "(sem subtítulo)"}
                </div>
            </div>
            <div
                className={popupStyles.popupImageMiddle}
                style={{
                    backgroundImage: data.imagemSrc ? `url(${data.imagemSrc})` : "none",
                }}
            ></div>
            <div className={popupStyles.popupCTAWrapper}>{sharedCTA}</div>
        </div>
    );
};

const PhoneMockup = ({ parsed }) => {
    if (!parsed) {
        return (
            <div className={styles.phonePlaceholder}>
                Cole o script e clique em "Carregar preview" para ver o mockup.
            </div>
        );
    }

    if (parsed.type === "popup") {
        return (
            <IPhone13Frame statusBarTheme="light">
                <div className={popupStyles.phoneScreen}>
                    {/* Interface do app por trás do popup */}
                    <div className={cardStyles.phoneScreen}>
                        <AppHomeMock />
                    </div>
                    <div className={popupStyles.popupContainer}>
                        <PopupPreview data={parsed} />
                    </div>
                </div>
            </IPhone13Frame>
        );
    }

    return (
        <IPhone13Frame statusBarBg="#f5f6f8">
            <div className={cardStyles.phoneScreen}>
                <AppHomeMock>
                    <CardPreview data={parsed} />
                </AppHomeMock>
            </div>
        </IPhone13Frame>
    );
};

export default function ScriptTester() {
    const [scriptText, setScriptText] = useState("");
    const [forcedType, setForcedType] = useState("auto");
    const [parsed, setParsed] = useState(null);
    const [error, setError] = useState("");
    const [avisos, setAvisos] = useState([]);

    const handleParse = () => {
        setError("");
        setAvisos([]);
        setParsed(null);

        const text = scriptText.trim();
        if (!text) {
            setError("Cole o conteúdo do script gerado para visualizar.");
            return;
        }

        const typeDetected = forcedType !== "auto" ? forcedType : detectType(text);
        if (!typeDetected) {
            setError("Não consegui detectar se o script é de card ou popup.");
            return;
        }

        try {
            const numeroAcao = extractNumeroAcao(text);
            const layout = extractTipoLayout(text);
            const base64 = extractBase64(text);
            const json = extractJson(text);

            const itemCard = json?.Valor?.ItemCard || {};
            const imagemFundo = itemCard.ImagemFundo || {};
            const complemento = itemCard.Complemento || {};
            const navegacao = itemCard.Navegacao || {};
            const payload = navegacao.Payload || {};
            const botao = itemCard.BotaoLimpar || {};

            const listaAvisos = new Set();
            const cor = (valor) => normalizarCor(valor, listaAvisos);
            const imagemSrc = montarImagemSrc(base64);
            if (!imagemSrc) {
                listaAvisos.add(
                    "A imagem do script não é um base64 válido; o preview será exibido sem imagem.",
                );
            }

            if (typeDetected === "card") {
                setParsed({
                    type: "card",
                    numeroAcao: numeroAcao || String(itemCard.IdentificadorAcao || ""),
                    layout: layout || String(itemCard.IdTipoRecurso || ""),
                    imagemSrc,
                    titulo: json.Titulo || "",
                    subtitulo: complemento.SubTitulo || "",
                    textoCTA: complemento.TextoCta || "",
                    corTitulo: cor(imagemFundo.CorTitulo) || "#000000",
                    corSubtitulo: cor(imagemFundo.CorSubTitulo) || "#000000",
                    corTextoCTA: cor(imagemFundo.CorTextoCta) || "#000000",
                    corFundoCTA: cor(imagemFundo.CorFundoCta) || "#FFFFFF",
                    corBordaCTA: cor(imagemFundo.CorBordaCta) || "#FFFFFF",
                    corInicio: cor(imagemFundo.CorInicio) || "#FFFFFF",
                    corFim: cor(imagemFundo.CorFim) || "#FFFFFF",
                    metodo: navegacao.Metodo || "",
                    link: navegacao.Link || "",
                    codigo: navegacao.CodMensagemAlerta || "",
                    idCAT: payload.IdtCat ? String(payload.IdtCat) : "",
                });
                setAvisos([...listaAvisos]);
                return;
            }

            const isLayout333 =
                (layout || String(itemCard.IdTipoRecurso || "")) === "333";

            if (isLayout333) {
                const corFechar = cor(botao.CorTexto) || "";
                const corTextoCta = cor(imagemFundo.CorTextoCta) || "";
                if (corFechar.toLowerCase() !== corTextoCta.toLowerCase()) {
                    listaAvisos.add(
                        `Regra BACEN: no layout 333 o botão fechar deve ter a mesma cor de texto da CTA (BotaoLimpar.CorTexto = ${corFechar || "vazio"}, CorTextoCta = ${corTextoCta || "vazio"}). O preview usa as cores da CTA nos dois botões.`,
                    );
                }
            }
            setAvisos([...listaAvisos]);

            setParsed({
                type: "popup",
                numeroAcao: numeroAcao || String(itemCard.IdentificadorAcao || ""),
                layout: layout || String(itemCard.IdTipoRecurso || ""),
                imagemSrc,
                titulo: json.Titulo || "",
                subtitulo: complemento.SubTitulo || "",
                textoCTA: complemento.TextoCta || "",
                icone: complemento.Icone || "",
                textoTag: complemento.TextoTag || "",
                tamanhoTitulo: String(complemento.TamanhoTitulo || "1"),
                tamanhoSubtitulo: String(complemento.TamanhoSubtitulo || "1"),
                // No layout 333 cor vazia = padrão do app (texto escuro)
                corTitulo: cor(imagemFundo.CorTitulo) || (isLayout333 ? "" : "#ffffff"),
                corSubtitulo: cor(imagemFundo.CorSubTitulo) || (isLayout333 ? "" : "#ffffff"),
                corTextoCTA: cor(imagemFundo.CorTextoCta) || "#000000",
                corFundoCTA: cor(imagemFundo.CorFundoCta) || "#ffffff",
                corBordaCTA: cor(imagemFundo.CorBordaCta) || "#ffffff",
                corInicio: cor(imagemFundo.CorInicio) || "#9EEBFF",
                corFim: cor(imagemFundo.CorFim) || "#000596",
                metodo: navegacao.Metodo || "",
                link: navegacao.Link || "",
                codigo: navegacao.CodMensagemAlerta || "",
                idCAT: payload.IdtCat ? String(payload.IdtCat) : "",
                textoBtnFechar: botao.Texto || "Fechar",
                corBtnFechar: cor(botao.CorTexto) || "#ffffff",
            });
        } catch (err) {
            console.error(err);
            setError(err.message || "Erro ao interpretar o script.");
        }
    };

    return (
        <div className={pageStyles.pageContainer}>
            <div className={pageStyles.pageHeader}>
                <h1 className={pageStyles.pageTitle}>Testar script</h1>
                <p className={styles.subtitle}>
                    Cole o .txt gerado pelo criador de card ou popup para visualizar o mockup.
                </p>
            </div>

            <div className={styles.testerGrid}>
                <div className={styles.leftColumn}>
                    <label className={styles.label}>Script gerado (.txt)</label>
                    <textarea
                        className={styles.textarea}
                        value={scriptText}
                        onChange={(e) => setScriptText(e.target.value)}
                        placeholder="Cole aqui o conteúdo completo do script"
                    />

                    <div className={styles.controlsRow}>
                        <div className={styles.selectWrapper}>
                            <label className={styles.labelSmall}>Tipo</label>
                            <select
                                className={styles.select}
                                value={forcedType}
                                onChange={(e) => setForcedType(e.target.value)}
                            >
                                <option value="auto">Detectar automaticamente</option>
                                <option value="card">Forçar Card</option>
                                <option value="popup">Forçar Popup</option>
                            </select>
                        </div>
                        <button className={styles.primaryButton} onClick={handleParse}>
                            Carregar preview
                        </button>
                    </div>

                    {error && <div className={styles.errorBox}>{error}</div>}
                    {avisos.length > 0 && (
                        <div className={styles.warningBox}>
                            {avisos.map((aviso) => (
                                <div key={aviso}>⚠ {aviso}</div>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.rightColumn}>
                    <PhoneMockup parsed={parsed} />
                </div>
            </div>
        </div>
    );
}
