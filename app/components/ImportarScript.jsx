import React, { useEffect, useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import styles from "/styles/ImportarScript.module.css";
import { parseScriptAcao } from "./scriptAcaoParser";

const NOMES = { card: "Card", popup: "Popup" };
const ROTAS = { card: "/card-creator", popup: "/popup-creator" };

/**
 * Faixa discreta no topo do formulário + modal para carregar um script .txt
 * já gerado e preencher o criador com ele (o preview ao lado mostra o resultado).
 *
 * - tipo: "card" | "popup"
 * - layoutsValidos: layouts aceitos pelo criador
 * - onImportar(dados): preenche o formulário; pode devolver avisos extras (array)
 */
const ImportarScript = ({ tipo, layoutsValidos, onImportar }) => {
  const [aberto, setAberto] = useState(false);
  const [conteudo, setConteudo] = useState("");
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [erro, setErro] = useState(null);
  const [arrastando, setArrastando] = useState(false);
  const [importado, setImportado] = useState(null); // { numeroAcao, layout, origem, avisos }
  const inputArquivoRef = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    const aoTeclar = (e) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const abrir = () => {
    setConteudo("");
    setNomeArquivo("");
    setErro(null);
    setAberto(true);
  };

  const lerArquivo = async (arquivo) => {
    if (!arquivo) return;
    setErro(null);
    try {
      setConteudo(await arquivo.text());
      setNomeArquivo(arquivo.name);
    } catch (e) {
      setErro({ texto: `Não consegui ler o arquivo: ${e.message}` });
    }
  };

  const importar = () => {
    setErro(null);
    let resultado;
    try {
      resultado = parseScriptAcao(conteudo);
    } catch (e) {
      setErro({ texto: e.message });
      return;
    }

    if (resultado.tipo !== tipo) {
      setErro({
        texto: `Este script é de ${NOMES[resultado.tipo]}, não de ${NOMES[tipo]}.`,
        link: { href: ROTAS[resultado.tipo], texto: `Abrir o Criador de ${NOMES[resultado.tipo]}` },
      });
      return;
    }

    const { dados } = resultado;
    if (layoutsValidos && !layoutsValidos.includes(dados.layout)) {
      setErro({
        texto: `Layout "${dados.layout || "vazio"}" não é suportado por este criador (aceitos: ${layoutsValidos.join(", ")}).`,
      });
      return;
    }

    const avisosExtras = onImportar(dados) || [];
    setImportado({
      numeroAcao: dados.numeroAcao,
      layout: dados.layout,
      origem: nomeArquivo || "conteúdo colado",
      avisos: [...resultado.avisos, ...avisosExtras],
    });
    setAberto(false);
  };

  return (
    <>
      <div className={styles.faixa}>
        <FileUp className={styles.faixaIcone} aria-hidden="true" />
        <div className={styles.faixaTexto}>
          {importado ? (
            <>
              Editando o script da ação <strong>{importado.numeroAcao || "?"}</strong>{" "}
              (layout {importado.layout}) · <span className={styles.origem}>{importado.origem}</span>
            </>
          ) : (
            "Editar a partir de um script já gerado"
          )}
        </div>
        <button type="button" className={styles.faixaBotao} onClick={abrir}>
          {importado ? "Importar outro" : "Importar .txt"}
        </button>
      </div>

      {importado && importado.avisos.length > 0 && (
        <div className={styles.avisos}>
          {importado.avisos.map((a) => (
            <div key={a}>⚠ {a}</div>
          ))}
        </div>
      )}

      {aberto && (
        <div className={styles.overlay} onMouseDown={() => setAberto(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="importarScriptTitulo"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className={styles.modalTopo}>
              <h3 id="importarScriptTitulo" className={styles.modalTitulo}>
                Importar script de {NOMES[tipo]}
              </h3>
              <button
                type="button"
                className={styles.fechar}
                onClick={() => setAberto(false)}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            <div
              className={`${styles.dropzone} ${arrastando ? styles.dropzoneAtiva : ""}`}
              onClick={() => inputArquivoRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                lerArquivo(e.dataTransfer.files?.[0]);
              }}
            >
              <FileUp size={22} aria-hidden="true" />
              <span>
                {nomeArquivo ? (
                  <>
                    <strong>{nomeArquivo}</strong> carregado. Clique para trocar.
                  </>
                ) : (
                  <>Arraste o .txt aqui ou <u>clique para escolher</u></>
                )}
              </span>
              <input
                ref={inputArquivoRef}
                type="file"
                accept=".txt,.sql,text/plain"
                hidden
                onChange={(e) => {
                  lerArquivo(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>

            <label className={styles.rotulo} htmlFor="importarScriptConteudo">
              ou cole o conteúdo do script
            </label>
            <textarea
              id="importarScriptConteudo"
              className={styles.textarea}
              value={conteudo}
              onChange={(e) => {
                setConteudo(e.target.value);
                setNomeArquivo("");
              }}
              placeholder="-- substituindo ação ... DELETE ... INSERT INTO ..."
              spellCheck={false}
            />

            {erro && (
              <div className={styles.erro}>
                {erro.texto}
                {erro.link && (
                  <>
                    {" "}
                    <a href={erro.link.href}>{erro.link.texto}</a>
                  </>
                )}
              </div>
            )}

            <p className={styles.nota}>
              Os campos atuais do formulário serão substituídos pelos do script.
            </p>

            <div className={styles.acoes}>
              <button
                type="button"
                className={styles.botaoSecundario}
                onClick={() => setAberto(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={styles.botaoPrimario}
                onClick={importar}
                disabled={!conteudo.trim()}
              >
                Importar e editar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImportarScript;
