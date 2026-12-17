import React from "react";
import {
  BadgeCheck,
  Brain,
  CircleHelp,
  ImageIcon,
  PawPrint,
  Stethoscope,
  Ticket,
} from "lucide-react";
import styles from "/styles/PopupCreator.module.css";

// Catálogo de ícones da lib do app (layout 333 - campo Complemento.Icone).
// O preview usa um ícone equivalente do lucide apenas para visualização.
export const ICONES_POPUP_333 = [
  {
    value: "ic_base_help_circle.svg",
    label: "Ajuda (help circle)",
    Icon: CircleHelp,
  },
  {
    value: "ic_base_check_verified_blue.svg",
    label: "Verificado (check verified)",
    Icon: BadgeCheck,
  },
  {
    value: "ic_base_stethoscope.svg",
    label: "Estetoscópio",
    Icon: Stethoscope,
  },
  { value: "ic_base_ticket_03.svg", label: "Ticket", Icon: Ticket },
  { value: "ic_base_paw.svg", label: "Pata (pet)", Icon: PawPrint },
  { value: "ic_base_brain_02.svg", label: "Cérebro", Icon: Brain },
];

const getIconComponent = (icone) => {
  if (!icone) return null;
  const encontrado = ICONES_POPUP_333.find((i) => i.value === icone);
  return encontrado ? encontrado.Icon : ImageIcon;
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
  const Icon = getIconComponent(icone);
  const mostrarTag = Boolean(Icon || textoTag);
  const estiloBotao = {
    color: corTextoCTA || "#ffffff",
    backgroundColor: corFundoCTA || "#1E33DE",
    border: `1px solid ${corBordaCTA || corFundoCTA || "#1E33DE"}`,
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
              {Icon && <Icon size={20} strokeWidth={2} />}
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
          >
            {subtitulo}
          </div>
        </div>

        {/* Regra BACEN: CTA e Fechar com as mesmas cores (texto, fundo e borda) */}
        <div className={styles.popup333Actions}>
          <div className={styles.popup333CTA} style={estiloBotao}>
            {textoCTA}
          </div>
          <div className={styles.popup333CTA} style={estiloBotao}>
            {textoBtnFechar}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup333Preview;
