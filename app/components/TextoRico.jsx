import React from "react";
import styles from "/styles/PopupCreator.module.css";

// Texto rico do layout 333 (só no subtítulo): o texto vai para o script
// como está, com as tags HTML abaixo, e o preview as renderiza.
// Qualquer outra tag (ou tag com atributos) aparece como texto no preview e
// barra a geração do script.
export const TAGS_TEXTO_RICO = "<b>, <i>, <u> e <br>";

const TAG_PERMITIDA = /^<\/?(b|strong|i|em|u)>$|^<br\s*\/?>$/i;

const escaparHtml = (texto) =>
  String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// HTML seguro para o preview: escapa tudo e devolve só as tags permitidas.
export const textoRicoParaHtml = (texto) =>
  escaparHtml(texto)
    .replace(/&lt;(\/?)(b|strong|i|em|u)&gt;/gi, "<$1$2>")
    .replace(/&lt;br\s*\/?&gt;/gi, "<br>");

// Tags do texto que não estão entre as permitidas, ex.: ["<a href=x>"]
export const tagsNaoPermitidas = (texto) =>
  (String(texto ?? "").match(/<\/?[a-z][^>]*>/gi) || []).filter(
    (tag) => !TAG_PERMITIDA.test(tag),
  );

export const textoSemTags = (texto) =>
  String(texto ?? "").replace(/<[^>]*>/g, "");

const BOTOES = [
  { rotulo: "B", titulo: "Negrito: <b>texto</b>", abre: "<b>", fecha: "</b>", estilo: { fontWeight: 700 } },
  { rotulo: "I", titulo: "Itálico: <i>texto</i>", abre: "<i>", fecha: "</i>", estilo: { fontStyle: "italic" } },
  { rotulo: "U", titulo: "Sublinhado: <u>texto</u>", abre: "<u>", fecha: "</u>", estilo: { textDecoration: "underline" } },
  { rotulo: "↵", titulo: "Quebra de linha: <br>", abre: "<br>", fecha: "" },
];

/**
 * Barra de formatação de um campo de texto: envolve a seleção com a tag
 * (ou insere <br> no cursor) e devolve o novo valor por onChange.
 */
export const BarraTextoRico = ({ inputRef, valor, onChange }) => {
  const aplicar = (abre, fecha) => {
    const el = inputRef.current;
    const atual = valor ?? "";
    const ini = el?.selectionStart ?? atual.length;
    const fim = el?.selectionEnd ?? atual.length;
    onChange(
      atual.slice(0, ini) + abre + atual.slice(ini, fim) + fecha + atual.slice(fim),
    );
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(ini + abre.length, fim + abre.length);
    });
  };

  return (
    <div className={styles.richTextBar}>
      {BOTOES.map((b) => (
        <button
          key={b.rotulo}
          type="button"
          title={b.titulo}
          className={styles.richTextBtn}
          style={b.estilo}
          // mousedown sem foco: a seleção do campo não se perde
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => aplicar(b.abre, b.fecha)}
        >
          {b.rotulo}
        </button>
      ))}
      <span className={styles.richTextDica}>Aceita {TAGS_TEXTO_RICO}</span>
    </div>
  );
};
