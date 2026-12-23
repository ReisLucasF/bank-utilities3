import React, { useMemo, useState } from "react";
import pageStyles from "/styles/Page.module.css";
import styles from "/styles/ScriptTester.module.css";
import cardStyles from "/styles/CardCreator.module.css";
import popupStyles from "/styles/PopupCreator.module.css";
import IPhone13Frame from "./IPhone13Frame";
import Popup333Preview from "./Popup333Preview";
import AppHomeMock from "./AppHomeMock";
import { parseScriptAcao } from "./scriptAcaoParser";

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
                corBtnFechar={data.corBtnFechar}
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
            <IPhone13Frame statusBarTheme="light" grudarAPartirDe={1025}>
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
        <IPhone13Frame statusBarBg="#f5f6f8" grudarAPartirDe={1025}>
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

        try {
            const { tipo, dados, avisos: listaAvisos } = parseScriptAcao(scriptText, forcedType);
            setAvisos(listaAvisos);

            if (tipo === "card") {
                setParsed({
                    ...dados,
                    type: "card",
                    corTitulo: dados.corTitulo || "#000000",
                    corSubtitulo: dados.corSubtitulo || "#000000",
                    corTextoCTA: dados.corTextoCTA || "#000000",
                    corFundoCTA: dados.corFundoCTA || "#FFFFFF",
                    corBordaCTA: dados.corBordaCTA || "#FFFFFF",
                    corInicio: dados.corInicio || "#FFFFFF",
                    corFim: dados.corFim || "#FFFFFF",
                });
                return;
            }

            const isLayout333 = dados.layout === "333";
            setParsed({
                ...dados,
                type: "popup",
                tamanhoTitulo: dados.tamanhoTitulo || "1",
                tamanhoSubtitulo: dados.tamanhoSubtitulo || "1",
                // No layout 333 cor vazia = padrão do app (texto escuro)
                corTitulo: dados.corTitulo || (isLayout333 ? "" : "#ffffff"),
                corSubtitulo: dados.corSubtitulo || (isLayout333 ? "" : "#ffffff"),
                corTextoCTA: dados.corTextoCTA || "#000000",
                corFundoCTA: dados.corFundoCTA || "#ffffff",
                corBordaCTA: dados.corBordaCTA || "#ffffff",
                corInicio: dados.corInicio || "#9EEBFF",
                corFim: dados.corFim || "#000596",
                textoBtnFechar: dados.textoBtnFechar || "Fechar",
                corBtnFechar: dados.corBtnFechar || (isLayout333 ? "#1E33DE" : "#ffffff"),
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
