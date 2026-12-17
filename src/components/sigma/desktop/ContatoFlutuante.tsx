import { useEffect, useState, type ReactNode } from "react";
import { css } from "@/lib/css";
import { openWhatsAppContato } from "@/lib/whatsapp";
import { QUARTOS, SITUACOES, TIPOS_IMOVEL } from "@/data/landing";
import { useEndereco } from "./useEndereco";

const ChatIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
);
const WhatsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.8-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-1.8z" fill="currentColor" stroke="none" />
  </svg>
);
const CloseIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
const Caret = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8c849c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);
const Pin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={css("flex: none")}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const LABEL = "display: block; font-size: 12.5px; font-weight: 600; color: #5f5870; margin-bottom: 6px";
const box = (filled: boolean) =>
  css(
    `position: relative; display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 14px; border-radius: 12px; border: 1px solid ${filled ? "#d2c5e3" : "#e7e2ee"}; background: #fff; font-size: 14.5px; color: #120a1c; white-space: nowrap; transition: border-color .2s, box-shadow .2s`,
  );

const Campo = ({ label, filled, children }: { label: string; filled: boolean; children: ReactNode }) => (
  <label style={css("display: block; min-width: 0")}>
    <span style={css(LABEL)}>{label}</span>
    <span className="sgd-field" style={box(filled)}>{children}</span>
  </label>
);

const Lista = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
  <label style={css("display: block; min-width: 0")}>
    <span style={css(LABEL)}>{label}</span>
    <span
      className="sgd-field"
      style={css(
        `position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 46px; padding: 0 12px 0 14px; border-radius: 12px; border: 1px solid ${value ? "#d2c5e3" : "#e7e2ee"}; background: #fff; font-size: 14px; color: ${value ? "#120a1c" : "#a79fb5"}; transition: border-color .2s, box-shadow .2s`,
      )}
    >
      <span style={css("white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{value || "Selecione"}</span>
      <Caret />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        <option value="" disabled>
          Selecione
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </span>
  </label>
);

/** Botão flutuante fixo (canto inferior direito, não arrastável) + janela de contato que envia o lead ao WhatsApp. */
export const ContatoFlutuante = () => {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [whats, setWhats] = useState("");
  const [tipo, setTipo] = useState("");
  const [quartos, setQuartos] = useState("");
  const [situacao, setSituacao] = useState("");
  const end = useEndereco();

  useEffect(() => {
    const open = () => setAberto(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("sgd:contato", open);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("sgd:contato", open);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const pronto =
    nome.trim().length >= 2 &&
    whats.replace(/\D/g, "").length >= 10 &&
    !!tipo &&
    !!quartos &&
    !!situacao &&
    end.valor.trim().length >= 5;

  const enviar = () => {
    if (!pronto) return;
    openWhatsAppContato({ nome, whatsapp: whats, tipo, quartos, situacao, endereco: end.valor });
  };

  const grid = css("display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px");

  return (
    <>
      {aberto && (
        <div aria-hidden="true" onClick={() => setAberto(false)} style={css("position: fixed; inset: 0; z-index: 55; background: rgba(42,10,71,.10)")} />
      )}
      {aberto && (
        <div
          className="sgd-panel"
          role="dialog"
          aria-label="Fale com o Anfitrião Sigma"
          style={css("position: fixed; right: 20px; bottom: 92px; z-index: 58; width: 420px; max-height: calc(100vh - 112px); overflow-y: auto; background: #fff; border: 1px solid #e7e2ee; border-radius: 26px; box-shadow: 0 50px 100px -40px rgba(67,17,113,.5); padding: 26px 26px 22px")}
        >
          <div style={css("display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px")}>
            <div>
              <div className="hd" style={css("font-weight: 600; font-size: 22px; letter-spacing: -0.03em; color: #120a1c")}>Fale com o Anfitrião Sigma</div>
              <div style={css("margin-top: 4px; font-size: 13.5px; color: #5f5870")}>Preencha e continue a conversa no WhatsApp.</div>
            </div>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setAberto(false)}
              style={css("flex: none; width: 34px; height: 34px; border-radius: 50%; border: 1px solid #e7e2ee; display: flex; align-items: center; justify-content: center; color: #5f5870; background: #fff; cursor: pointer")}
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div style={css("display: flex; flex-direction: column; gap: 16px")}>
            <Campo label="Nome completo" filled={!!nome}>
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" autoComplete="name" />
            </Campo>
            <div style={grid}>
              <Campo label="WhatsApp" filled={!!whats}>
                <input value={whats} onChange={(e) => setWhats(maskPhone(e.target.value))} placeholder="(45) 00000-0000" inputMode="tel" autoComplete="tel-national" />
              </Campo>
              <Lista label="Tipo de imóvel" value={tipo} options={TIPOS_IMOVEL} onChange={setTipo} />
            </div>
            <div style={grid}>
              <Lista label="Quartos" value={quartos} options={QUARTOS} onChange={setQuartos} />
              <Lista label="Situação atual" value={situacao} options={SITUACOES} onChange={setSituacao} />
            </div>
            <div style={css("position: relative")}>
              <Campo label="Endereço do imóvel" filled={!!end.valor}>
                <Pin />
                <input
                  value={end.valor}
                  onChange={(e) => end.digitar(e.target.value)}
                  onFocus={() => end.setAberto(true)}
                  onBlur={() => setTimeout(() => end.setAberto(false), 150)}
                  placeholder="Digite e escolha o endereço"
                  autoComplete="off"
                />
              </Campo>
              {end.aberto && end.sugestoes.length > 0 && (
                <div
                  className="sgd-sugg"
                  style={css("position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 5; background: #fff; border: 1px solid #e7e2ee; border-radius: 14px; padding: 6px; box-shadow: 0 24px 50px -24px rgba(67,17,113,.45)")}
                >
                  {end.sugestoes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => end.escolher(s)}
                      style={css("display: flex; align-items: flex-start; gap: 10px; width: 100%; text-align: left; padding: 10px 10px; border-radius: 10px; font-size: 13.5px; color: #120a1c; background: transparent; cursor: pointer")}
                    >
                      <Pin />
                      <span style={css("min-width: 0")}>
                        <span style={css("display: block; font-weight: 600")}>{s.curto}</span>
                        <span style={css("display: block; font-size: 12px; color: #8c849c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{s.label}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={css("margin-top: 22px")}>
            <button
              type="button"
              onClick={enviar}
              disabled={!pronto}
              className={pronto ? "btn" : undefined}
              style={css(
                pronto
                  ? "width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; height: 52px; border-radius: 14px; background: linear-gradient(145deg,#431171,#2A0A47); color: #fff; font-weight: 600; font-size: 15.5px; box-shadow: 0 18px 36px -16px rgba(67,17,113,.7); cursor: pointer"
                  : "width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; height: 52px; border-radius: 14px; background: linear-gradient(145deg,#431171,#2A0A47); opacity: .32; color: #fff; font-weight: 600; font-size: 15.5px; cursor: not-allowed",
              )}
            >
              <WhatsIcon />
              Chamar no WhatsApp
            </button>
            <span style={css("display: block; margin-top: 10px; text-align: center; font-size: 12px; color: #8c849c")}>
              {pronto ? "Suas informações vão junto na mensagem." : "Preencha os campos para liberar."}
            </span>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label={aberto ? "Fechar contato" : "Fale com o Anfitrião Sigma"}
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
        className="btn"
        style={css("position: fixed; right: 20px; bottom: 20px; z-index: 60; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: linear-gradient(145deg,#431171,#2A0A47); color: #fff; box-shadow: 0 18px 40px -14px rgba(67,17,113,.7); cursor: pointer")}
      >
        {aberto ? <CloseIcon size={22} /> : <ChatIcon size={24} />}
      </button>
    </>
  );
};
