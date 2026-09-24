import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useTheme } from "/context/ThemeContext";
import { PlusCircle, X, Check, Copy, Download, Eye } from "lucide-react";
import styles from "/styles/LiberacaoDispositivos.module.css";

const TIPOS_CONVENCIONAL = [
  { value: "AMBOS", label: "Ambos (Liberação + Primeiro Acesso)" },
  {
    value: "EXCLUSAO_LIBERACAO_PRIMEIRO_ACESSO",
    label: "Exclusão + Liberação + Primeiro Acesso",
  },
  { value: "EXCLUSAO", label: "Exclusão Apenas" },
  { value: "561", label: "Primeiro Acesso" },
  { value: "589", label: "Liberação de Dispositivo" },
];

const TIPOS_ATM = [
  { value: "LIBERACAO DE DISPOSITIVO", label: "Liberação" },
  { value: "PRIMEIRO ACESSO", label: "Primeiro Acesso" },
  { value: "EXCLUSAO", label: "Exclusão" },
];

const formularioVazio = (modo) => ({
  numeroDemanda: "",
  tipoAcesso: modo === "atm" ? "LIBERACAO DE DISPOSITIVO" : "AMBOS",
  nomeSolicitante: "",
  cpf: "",
  idMachine: "",
  agencia: "",
  conta: "",
  titular: "TITULAR1",
  error: {},
});

const camposObrigatorios = (script) => {
  if (script.modo === "atm" || script.tipoAcesso === "EXCLUSAO") {
    return ["numeroDemanda", "tipoAcesso", "nomeSolicitante", "cpf"];
  }

  const campos = [
    "numeroDemanda",
    "idMachine",
    "agencia",
    "conta",
    "nomeSolicitante",
  ];

  if (script.tipoAcesso === "EXCLUSAO_LIBERACAO_PRIMEIRO_ACESSO") {
    campos.push("cpf");
  }

  return campos;
};

const scriptLiberacaoEPrimeiroAcesso = (
  script,
  idMachinePrimeiros8,
  idMachineResto,
) => `--Demanda: ${script.numeroDemanda}

--Primeiro Acesso

INSERT INTO
CTRL_EXC_FACEMATCH
(IDT_MQN,IDT_ECO_NET,NUM_DND,NUM_CTA,NOM_USU_IBK,DTA_HOR_CAD,DTA_HOR_VCT,COD_OPC,COD_SUB_OPC,NUM_DMD,DES_CTL_ECC_FCM)
VALUES
('${idMachinePrimeiros8}','${idMachineResto}','${script.agencia}','${script.conta}','${script.titular}',GETDATE(),DATEADD(HOUR,+72,GETDATE()),561,0,${script.numeroDemanda},'Solicitado por ${script.nomeSolicitante}')

--Liberação de Dispositivo

INSERT INTO
CTRL_EXC_FACEMATCH
(IDT_MQN,IDT_ECO_NET,NUM_DND,NUM_CTA,NOM_USU_IBK,DTA_HOR_CAD,DTA_HOR_VCT,COD_OPC,COD_SUB_OPC,NUM_DMD,DES_CTL_ECC_FCM)
VALUES
('${idMachinePrimeiros8}','${idMachineResto}','${script.agencia}',${script.conta},'${script.titular}',GETDATE(),DATEADD(HOUR,+72,GETDATE()),589,0,'${script.numeroDemanda}','Solicitado por ${script.nomeSolicitante}')

----------------------------------------------------------------------------`;

const gerarConvencional = (script, modeloDesativacao) => {
  if (script.tipoAcesso === "AMBOS") {
    const idMachinePrimeiros8 = script.idMachine.slice(0, 8);
    const idMachineResto = script.idMachine.slice(8);
    return [
      scriptLiberacaoEPrimeiroAcesso(
        script,
        idMachinePrimeiros8,
        idMachineResto,
      ),
    ];
  }

  if (script.tipoAcesso === "EXCLUSAO_LIBERACAO_PRIMEIRO_ACESSO") {
    if (!modeloDesativacao) return null;

    const idMachinePrimeiros8 = script.idMachine.slice(0, 8);
    const idMachineResto = script.idMachine.slice(8);
    const scriptDesativacao = modeloDesativacao
      .replace(/\${numero_da_demanda}/g, script.numeroDemanda)
      .replace(/\${numero_do_id_machine}/g, script.idMachine)
      .replace(/\${cpf_cliente}/g, script.cpf)
      .replace(/\${id_solicitante}/g, script.nomeSolicitante);

    return [
      scriptDesativacao,
      scriptLiberacaoEPrimeiroAcesso(
        script,
        idMachinePrimeiros8,
        idMachineResto,
      ),
    ];
  }

  if (script.tipoAcesso === "EXCLUSAO") {
    return [
      `--Demanda: ${script.numeroDemanda}

-- Remoção da lista presencial

UPDATE CTL_LST_PRS set IDT_STT = 0, DTA_DTV = GETDATE(), NUM_DMD_DTV = '${script.numeroDemanda}', IDT_USU_SLT_DTV = '${script.nomeSolicitante}' where NUM_DOC_CLI = '${script.cpf}'

----------------------------------------------------------------------------`,
    ];
  }

  const idMachinePrimeiros8 = script.idMachine.slice(0, 8);
  const idMachineResto = script.idMachine.slice(8);
  const tipoLiberacao =
    script.tipoAcesso === "589"
      ? "Liberação de Dispositivo"
      : script.tipoAcesso === "561"
        ? "Primeiro Acesso"
        : "";

  return [
    `--Demanda: ${script.numeroDemanda}
--${tipoLiberacao}
INSERT INTO
CTRL_EXC_FACEMATCH
(IDT_MQN,IDT_ECO_NET,NUM_DND,NUM_CTA,NOM_USU_IBK,DTA_HOR_CAD,DTA_HOR_VCT,COD_OPC,COD_SUB_OPC,NUM_DMD,DES_CTL_ECC_FCM)
VALUES
('${idMachinePrimeiros8}','${idMachineResto}','${script.agencia}','${script.conta}','${script.titular}',GETDATE(),DATEADD(HOUR,+72,GETDATE()),${script.tipoAcesso},0,${script.numeroDemanda},'Solicitado por ${script.nomeSolicitante}')

----------------------------------------------------------------------------`,
  ];
};

const gerarAtm = (script, modelo) => {
  const cpfFormatado = (script.cpf || "").replace(/\D/g, "");

  if (script.tipoAcesso === "EXCLUSAO") {
    if (modelo.desativacao) {
      return modelo.desativacao
        .replace(/\${numero_da_demanda}/g, script.numeroDemanda)
        .replace(/\${cpf}/g, cpfFormatado)
        .replace(/\${solicitante}/g, script.nomeSolicitante);
    }

    return `--Demanda: ${script.numeroDemanda}\n\n-- Remoção da lista presencial\nUPDATE CTL_LST_PRS set IDT_STT = 0, DTA_DTV = GETDATE(), NUM_DMD_DTV = '${script.numeroDemanda}', IDT_USU_SLT_DTV = '${script.nomeSolicitante}' where NUM_DOC_CLI = '${cpfFormatado}'\n\n----------------------------------------------------------------------------`;
  }

  return modelo.script
    .replace(/\${solicitante}/g, script.nomeSolicitante)
    .replaceAll(/\${numero_da_demanda}/g, script.numeroDemanda)
    .replace(/\${cpf}/g, cpfFormatado)
    .replace(/\${tipo_acesso}/g, script.tipoAcesso);
};

const LiberacaoDispositivos = () => {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  const [modo, setModo] = useState("convencional");
  const [scripts, setScripts] = useState([]);
  const [novoScript, setNovoScript] = useState(formularioVazio("convencional"));
  const [modelos, setModelos] = useState({
    convencional: { script: "", desativacao: "" },
    atm: { script: "", desativacao: "" },
  });
  const [showModal, setShowModal] = useState(false);
  const [scriptGerado, setScriptGerado] = useState("");
  const [nomeArquivo, setNomeArquivo] = useState("scripts_liberacao");
  const [copied, setCopied] = useState(false);
  const scriptCounter = useRef(0);
  const modoRef = useRef(modo);
  modoRef.current = modo;

  useEffect(() => {
    if (!router.isReady) return;
    const proximo = router.query.modo === "atm" ? "atm" : "convencional";
    if (modoRef.current === proximo) return;
    setModo(proximo);
    setNovoScript(formularioVazio(proximo));
  }, [router.isReady, router.query.modo]);

  useEffect(() => {
    const carregarModelo = async (arquivo) => {
      const response = await fetch(arquivo);
      if (!response.ok) throw new Error(arquivo);
      const data = await response.json();
      return {
        script: data.script || "",
        desativacao: data.desativacao || "",
      };
    };

    const carregar = async () => {
      try {
        const [convencional, atm] = await Promise.all([
          carregarModelo("/modeloLib.json"),
          carregarModelo("/modeloATM.json"),
        ]);
        setModelos({ convencional, atm });
      } catch (error) {
        console.error("Erro ao carregar modelo:", error);
        alert(
          "Não foi possível carregar o modelo de script. Verifique se os arquivos modeloLib.json e modeloATM.json estão disponíveis.",
        );
      }
    };

    carregar();
  }, []);

  const alterarModo = (proximo) => {
    if (proximo === modo) return;
    modoRef.current = proximo;
    setModo(proximo);
    setNovoScript(formularioVazio(proximo));
    router.replace(
      proximo === "atm" ? "/liberacao?modo=atm" : "/liberacao",
      undefined,
      { shallow: true },
    );
  };

  const atualizarNovoScript = (campo, valor) => {
    setNovoScript((prev) => ({
      ...prev,
      [campo]: valor,
      error: { ...prev.error, [campo]: false },
    }));
  };

  const tratarNovoCPF = (valor) => {
    const apenasNumeros = (valor || "").replace(/\D/g, "");
    if (apenasNumeros.length > 0 && apenasNumeros.length < 11) {
      atualizarNovoScript("cpf", apenasNumeros.padStart(11, "0"));
    }
  };

  const atualizarScript = (id, campo, valor) => {
    setScripts((prevScripts) =>
      prevScripts.map((script) =>
        script.id === id
          ? {
              ...script,
              [campo]: valor,
              error: { ...script.error, [campo]: false },
            }
          : script,
      ),
    );
  };

  const tratarCPF = (id, valor) => {
    const apenasNumeros = (valor || "").replace(/\D/g, "");
    if (apenasNumeros.length > 0 && apenasNumeros.length < 11) {
      atualizarScript(id, "cpf", apenasNumeros.padStart(11, "0"));
    }
  };

  const copiarUltimoScript = () => {
    const ultimo = scripts.find((script) => script.modo === modo);
    if (!ultimo) return;
    setNovoScript({
      ...formularioVazio(modo),
      numeroDemanda: ultimo.numeroDemanda,
      tipoAcesso: ultimo.tipoAcesso,
      nomeSolicitante: ultimo.nomeSolicitante,
      idMachine: ultimo.idMachine || "",
      agencia: ultimo.agencia || "",
      conta: ultimo.conta || "",
      titular: ultimo.titular || "TITULAR1",
      cpf: "",
    });
  };

  const adicionarScript = () => {
    const candidato = { ...novoScript, modo };
    const obrigatorios = camposObrigatorios(candidato);
    const errorFields = {};
    let isValid = true;

    obrigatorios.forEach((campo) => {
      if (!candidato[campo]) {
        errorFields[campo] = true;
        isValid = false;
      }
    });

    if (!isValid) {
      setNovoScript((prev) => ({ ...prev, error: errorFields }));
      return;
    }

    scriptCounter.current += 1;
    setScripts((prevScripts) => [
      {
        id: scriptCounter.current,
        modo,
        numeroDemanda: novoScript.numeroDemanda,
        tipoAcesso: novoScript.tipoAcesso,
        nomeSolicitante: novoScript.nomeSolicitante,
        cpf: novoScript.cpf,
        idMachine: novoScript.idMachine,
        agencia: novoScript.agencia,
        conta: novoScript.conta,
        titular: novoScript.titular || "TITULAR1",
        error: {},
      },
      ...prevScripts,
    ]);
    setNovoScript(formularioVazio(modo));
  };

  const removerScript = (id) => {
    setScripts((prevScripts) =>
      prevScripts.filter((script) => script.id !== id),
    );
  };

  const visualizarScripts = () => {
    if (scripts.length === 0) {
      alert("Adicione pelo menos um script para gerar.");
      return;
    }

    const precisaConvencional = scripts.some(
      (script) => script.modo === "convencional",
    );
    const precisaAtm = scripts.some((script) => script.modo === "atm");

    if (
      (precisaConvencional && !modelos.convencional.script) ||
      (precisaAtm && !modelos.atm.script)
    ) {
      alert("Modelo de script não foi carregado. Tente recarregar a página.");
      return;
    }

    const scriptGerar = [];
    let isValid = true;
    let faltaDesativacao = false;

    const scriptsAtualizados = scripts.map((script) => {
      const obrigatorios = camposObrigatorios(script);
      const errorFields = {};

      obrigatorios.forEach((campo) => {
        if (!script[campo]) {
          errorFields[campo] = true;
          isValid = false;
        }
      });

      if (Object.keys(errorFields).length > 0) {
        return { ...script, error: errorFields };
      }

      if (script.modo === "atm") {
        scriptGerar.push(gerarAtm(script, modelos.atm));
        return { ...script, error: {} };
      }

      const textos = gerarConvencional(script, modelos.convencional.desativacao);
      if (textos === null) {
        faltaDesativacao = true;
        return script;
      }

      scriptGerar.push(...textos);
      return { ...script, error: {} };
    });

    setScripts(scriptsAtualizados);

    if (faltaDesativacao) {
      alert(
        "Modelo de desativação não foi carregado. Tente recarregar a página.",
      );
      return;
    }

    if (!isValid) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setNomeArquivo(precisaAtm && !precisaConvencional ? "scripts_atm" : "scripts_liberacao");
    setScriptGerado(scriptGerar.join("\n\n"));
    setShowModal(true);
  };

  const copiarScript = async () => {
    try {
      await navigator.clipboard.writeText(scriptGerado);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Erro ao copiar:", err);
    }
  };

  const baixarScript = () => {
    const blob = new Blob([scriptGerado], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${nomeArquivo}_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
  };

  const temScriptDoModo = scripts.some((script) => script.modo === modo);

  return (
    <div className={styles.container}>
      <div className={`${isDarkMode ? styles.mainDark : styles.mainLight}`}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Liberação de Dispositivos</h1>
          <p className={styles.pageSubtitle}>
            Preencha o formulário para gerar os scripts de liberação.
          </p>
        </div>

        <div
          className={`${styles.modeSwitch} ${
            isDarkMode ? styles.modeSwitchDark : ""
          }`}
          role="radiogroup"
          aria-label="Modelo do script"
        >
          <button
            type="button"
            role="radio"
            aria-checked={modo === "convencional"}
            className={`${styles.modeButton} ${
              modo === "convencional" ? styles.modeButtonActive : ""
            } ${isDarkMode ? styles.modeButtonDark : ""}`}
            onClick={() => alterarModo("convencional")}
          >
            Convencional
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={modo === "atm"}
            className={`${styles.modeButton} ${
              modo === "atm" ? styles.modeButtonActive : ""
            } ${isDarkMode ? styles.modeButtonDark : ""}`}
            onClick={() => alterarModo("atm")}
          >
            ATM
          </button>
        </div>
        <p className={styles.modeHint}>
          {modo === "atm"
            ? "Usa modeloATM.json. Campos: demanda, tipo, solicitante e CPF."
            : "Usa modeloLib.json. Além dos campos comuns, pede ID Machine, agência, conta e titular."}
        </p>

        <div className={styles.toolbar}>
          <button
            type="button"
            onClick={copiarUltimoScript}
            className={styles.primaryButton}
            disabled={!temScriptDoModo}
          >
            Copiar último script
          </button>
        </div>

        <div
          className={`${styles.composer} ${
            isDarkMode ? styles.composerDark : styles.composerLight
          }`}
        >
          <CamposScript
            isDarkMode={isDarkMode}
            modo={modo}
            valores={novoScript}
            onChange={atualizarNovoScript}
            onCpfBlur={() => tratarNovoCPF(novoScript.cpf)}
          />
          <div className={styles.formActions}>
            <button
              type="button"
              onClick={adicionarScript}
              className={styles.primaryButton}
            >
              <PlusCircle className={styles.buttonIcon} size={20} />
              Adicionar Script
            </button>
            <button
              type="button"
              onClick={visualizarScripts}
              className={styles.successButton}
            >
              <Eye className={styles.buttonIcon} size={20} />
              Visualizar Script
            </button>
          </div>
        </div>

        {scripts.length === 0 ? (
          <div className={styles.emptyState}>
            <p>
              Nenhum script adicionado. Preencha o formulário acima e clique em
              &quot;Adicionar Script&quot;.
            </p>
          </div>
        ) : (
          <div className={styles.scriptsContainer}>
            {scripts.map((script) => (
              <div
                key={script.id}
                className={`${styles.scriptBlock} ${
                  isDarkMode ? styles.scriptBlockDark : styles.scriptBlockLight
                }`}
              >
                <button
                  type="button"
                  onClick={() => removerScript(script.id)}
                  className={`${styles.removeButton} ${
                    isDarkMode
                      ? styles.removeButtonDark
                      : styles.removeButtonLight
                  }`}
                  aria-label="Remover script"
                >
                  <X size={20} />
                </button>

                <div className={styles.formContainer}>
                  <span
                    className={`${styles.modeBadge} ${
                      script.modo === "atm" ? styles.modeBadgeAtm : ""
                    }`}
                  >
                    {script.modo === "atm" ? "ATM" : "Convencional"}
                  </span>
                  <CamposScript
                    isDarkMode={isDarkMode}
                    modo={script.modo}
                    valores={script}
                    onChange={(campo, valor) =>
                      atualizarScript(script.id, campo, valor)
                    }
                    onCpfBlur={() => tratarCPF(script.id, script.cpf)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div
          className={styles.modalOverlay}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div
            className={`${styles.modal} ${
              isDarkMode ? styles.modalDark : styles.modalLight
            }`}
          >
            <div
              className={`${styles.modalHeader} ${
                isDarkMode ? styles.modalHeaderDark : ""
              }`}
            >
              <h2 className={styles.modalTitle}>Script Gerado</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className={`${styles.modalClose} ${
                  isDarkMode ? styles.removeButtonDark : styles.removeButtonLight
                }`}
                aria-label="Fechar"
              >
                <X size={24} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <textarea
                value={scriptGerado}
                onChange={(e) => setScriptGerado(e.target.value)}
                className={`${styles.scriptTextarea} ${
                  isDarkMode
                    ? styles.scriptTextareaDark
                    : styles.scriptTextareaLight
                }`}
                spellCheck={false}
              />
            </div>

            <div
              className={`${styles.modalFooter} ${
                isDarkMode ? styles.modalHeaderDark : ""
              }`}
            >
              <button
                type="button"
                onClick={copiarScript}
                className={styles.primaryButton}
                style={{ backgroundColor: copied ? "#10b981" : undefined }}
              >
                {copied ? (
                  <Check className={styles.buttonIcon} size={20} />
                ) : (
                  <Copy className={styles.buttonIcon} size={20} />
                )}
                {copied ? "Copiado!" : "Copiar"}
              </button>
              <button
                type="button"
                onClick={baixarScript}
                className={styles.successButton}
              >
                <Download className={styles.buttonIcon} size={20} />
                Baixar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function CamposScript({ isDarkMode, modo, valores, onChange, onCpfBlur }) {
  const tipos = modo === "atm" ? TIPOS_ATM : TIPOS_CONVENCIONAL;
  const mostraMaquina = modo !== "atm" && valores.tipoAcesso !== "EXCLUSAO";
  const mostraCpf =
    modo === "atm" ||
    valores.tipoAcesso === "EXCLUSAO" ||
    valores.tipoAcesso === "EXCLUSAO_LIBERACAO_PRIMEIRO_ACESSO";

  const classeInput = (tipo, temErro) => {
    const base = tipo === "select" ? styles.selectInput : styles.textInput;
    const tema = isDarkMode
      ? tipo === "select"
        ? styles.selectInputDark
        : styles.textInputDark
      : tipo === "select"
        ? styles.selectInputLight
        : styles.textInputLight;
    const erro = temErro
      ? `${styles.inputError} ${
          isDarkMode ? styles.inputErrorDark : styles.inputErrorLight
        }`
      : "";
    return `${base} ${tema} ${erro}`;
  };

  const labelClass = `${styles.inputLabel} ${
    isDarkMode ? styles.inputLabelDark : styles.inputLabelLight
  }`;

  return (
    <>
      <div className={styles.formRowThree}>
        <div className={styles.formGroup}>
          <label className={labelClass}>Número da Demanda</label>
          <input
            type="number"
            value={valores.numeroDemanda}
            onChange={(e) => onChange("numeroDemanda", e.target.value)}
            className={classeInput("text", valores.error?.numeroDemanda)}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label className={labelClass}>Tipo</label>
          <select
            value={valores.tipoAcesso}
            onChange={(e) => onChange("tipoAcesso", e.target.value)}
            className={classeInput("select", valores.error?.tipoAcesso)}
            required
          >
            {tipos.map((tipo) => (
              <option key={tipo.value} value={tipo.value}>
                {tipo.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={labelClass}>Usuário Solicitante</label>
          <input
            type="text"
            value={valores.nomeSolicitante}
            onChange={(e) => onChange("nomeSolicitante", e.target.value)}
            className={classeInput("text", valores.error?.nomeSolicitante)}
            required
          />
        </div>
      </div>

      {mostraMaquina && (
        <div className={styles.formRowThree}>
          <div className={styles.formGroup}>
            <label className={labelClass}>ID Machine</label>
            <input
              type="text"
              value={valores.idMachine}
              onChange={(e) => onChange("idMachine", e.target.value)}
              className={classeInput("text", valores.error?.idMachine)}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={labelClass}>Agência</label>
            <input
              type="text"
              value={valores.agencia}
              onChange={(e) => onChange("agencia", e.target.value)}
              className={classeInput("text", valores.error?.agencia)}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={labelClass}>Conta</label>
            <input
              type="text"
              value={valores.conta}
              onChange={(e) => onChange("conta", e.target.value)}
              className={classeInput("text", valores.error?.conta)}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={labelClass}>Titular</label>
            <input
              type="text"
              value={valores.titular}
              onChange={(e) => onChange("titular", e.target.value)}
              className={classeInput("text", valores.error?.titular)}
            />
          </div>
        </div>
      )}

      {mostraCpf && (
        <div className={styles.formRowTwo}>
          <div className={styles.formGroup}>
            <label className={labelClass}>
              {modo === "atm" ? "CPF do titular" : "CPF do Cliente"}
            </label>
            <input
              type="text"
              value={valores.cpf}
              onChange={(e) => onChange("cpf", e.target.value)}
              onBlur={onCpfBlur}
              className={classeInput("text", valores.error?.cpf)}
              placeholder="000.000.000-00"
              required
            />
          </div>
        </div>
      )}
    </>
  );
}

export default LiberacaoDispositivos;
