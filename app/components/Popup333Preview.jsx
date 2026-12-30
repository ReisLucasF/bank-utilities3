import React, { useEffect, useState } from "react";
import { ImageIcon } from "lucide-react";
import styles from "/styles/PopupCreator.module.css";
import { textoRicoParaHtml } from "./TextoRico";

// Biblioteca de ícones do layout 333 (campo Complemento.Icone).
// Para adicionar um ícone: coloque o .svg/.png em public/icones-popup/ e
// acrescente uma entrada em public/icones-popup/icones.json:
//   { "nome": "ic_base_xxx.svg", "descricao": "Texto do select", "caminho": "ic_base_xxx.svg" }
// - nome: valor gravado em Complemento.Icone (nome do arquivo na lib do app)
// - caminho: imagem usada só no preview (relativa à pasta, ou URL/caminho absoluto)
export const PASTA_ICONES_POPUP_333 = "/icones-popup/";

let cacheIcones = null; // Promise compartilhada entre gerador e testador

const resolverCaminho = (caminho) =>
  /^(https?:|data:|\/)/i.test(caminho)
    ? caminho
    : `${PASTA_ICONES_POPUP_333}${caminho}`;

export const carregarIconesPopup333 = () => {
  if (!cacheIcones) {
    cacheIcones = fetch(`${PASTA_ICONES_POPUP_333}icones.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`icones.json: HTTP ${r.status}`);
        return r.json();
      })
      .then((lista) =>
        (Array.isArray(lista) ? lista : [])
          .filter((i) => i && i.nome)
          .map((i) => ({
            nome: i.nome,
            descricao: i.descricao || i.nome,
            src: i.caminho ? resolverCaminho(i.caminho) : "",
          })),
      )
      .catch((err) => {
        console.error("Erro ao carregar a biblioteca de ícones:", err);
        cacheIcones = null; // permite tentar de novo
        return [];
      });
  }
  return cacheIcones;
};

export const useIconesPopup333 = () => {
  const [icones, setIcones] = useState([]);
  useEffect(() => {
    let ativo = true;
    carregarIconesPopup333().then((lista) => ativo && setIcones(lista));
    return () => {
      ativo = false;
    };
  }, []);
  return icones;
};

// Ícone da tag com tamanho fixo (definido no CSS), seja SVG ou PNG.
// Nome fora da biblioteca (ex.: digitado manualmente) mostra um ícone genérico.
const IconeTag = ({ icone, biblioteca }) => {
  const item = biblioteca.find((i) => i.nome === icone);
  if (item && item.src) {
    return <img src={item.src} alt="" className={styles.popup333TagIcon} />;
  }
  return <ImageIcon className={styles.popup333TagIcon} strokeWidth={2} />;
};

/**
 * Preview do layout 333: bottom sheet com imagem retangular no topo,
 * tag com ícone, título, subtítulo, CTA e botão "fechar" contornado.
 */
const Popup333Preview = ({
  imagemSrc,
  icone,
  textoTag,
  titulo,
  subtitulo,
  textoCTA,
  textoBtnFechar,
  corBtnFechar,
  corTitulo,
  corSubtitulo,
  corTextoCTA,
  corFundoCTA,
  corBordaCTA,
  corInicio,
  corFim,
  fontSizeTitle,
  fontSizeSubtitle,
}) => {
  const biblioteca = useIconesPopup333();
  const mostrarTag = Boolean(icone || textoTag);
  const estiloBotao = {
    color: corTextoCTA || "#ffffff",
    backgroundColor: corFundoCTA || "#1E33DE",
    border: `1px solid ${corBordaCTA || corFundoCTA || "#1E33DE"}`,
  };
  // Botão fechar com cor própria (BotaoLimpar.CorTexto): contornado, sem fundo
  const corFecharFinal = corBtnFechar || "#1E33DE";
  const estiloFechar = {
    color: corFecharFinal,
    backgroundColor: "transparent",
    border: `1px solid ${corFecharFinal}`,
  };

  return (
    <div className={styles.popup333Overlay}>
      <div
        className={styles.popup333Sheet}
        style={{
          backgroundImage: `linear-gradient(45deg, ${corInicio || "#ffffff"}, ${corFim || "#ffffff"})`,
        }}
      >
        {imagemSrc ? (
          <img src={imagemSrc} alt="" className={styles.popup333Image} />
        ) : (
          <div className={styles.popup333ImagePlaceholder}>
            Imagem retangular
          </div>
        )}

        <div className={styles.popup333Body}>
          {mostrarTag && (
            <div className={styles.popup333Tag}>
              {icone && <IconeTag icone={icone} biblioteca={biblioteca} />}
              {textoTag && <span>{textoTag}</span>}
            </div>
          )}

          <div
            className={styles.popup333Title}
            style={{ color: corTitulo || "#000000", fontSize: fontSizeTitle }}
          >
            {titulo}
          </div>
          <div
            className={styles.popup333Subtitle}
            style={{
              color: corSubtitulo || "#000000",
              fontSize: fontSizeSubtitle,
            }}
            // Só o subtítulo aceita <b>, <i>, <u> e <br> (ver TextoRico.jsx)
            dangerouslySetInnerHTML={{ __html: textoRicoParaHtml(subtitulo) }}
          />
        </div>

        <div className={styles.popup333Actions}>
          <div className={styles.popup333CTA} style={estiloBotao}>
            {textoCTA}
          </div>
          <div className={styles.popup333CTA} style={estiloFechar}>
            {textoBtnFechar}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup333Preview;
