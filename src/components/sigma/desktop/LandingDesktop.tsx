import { useEffect, useRef, useState } from "react";
import "@/styles/sigma-desktop.css";
import { css } from "@/lib/css";
import { openWhatsAppAnalise } from "@/lib/whatsapp";
import { CASOS, DEPOIMENTOS, DISPONIBILIDADE, FAQ_LANDING } from "@/data/landing";
import { DesktopHeader } from "./DesktopHeader";
import { ContatoFlutuante } from "./ContatoFlutuante";
import { useEndereco } from "./useEndereco";

/*
 * Landing desktop — transposição 1:1 do mockup aprovado no canvas (17/12/2026).
 * Estilos inline mantidos exatamente como no mockup (via css()); conteúdo repetível em src/data/landing.ts.
 * Não alterar layout sem validar um novo mockup.
 */

/** Conta de 1,0 até o valor ao abrir a página (efeito do "2,5x"). */
const useCountUp = (to: number) => {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = 1;
    const dur = 1600;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setV(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    setV(from);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v.toFixed(1).replace(".", ",");
};

type Endereco = ReturnType<typeof useEndereco>;

/** Lista de sugestões do autocompletar de endereço (formulário da seção final). */
const Sugestoes = ({ end }: { end: Endereco }) =>
  end.aberto && end.sugestoes.length > 0 ? (
    <div
      className="sgd-sugg"
      style={css("position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 5; background: #fff; border: 1px solid #e7e2ee; border-radius: 14px; padding: 6px; box-shadow: 0 24px 50px -24px rgba(67,17,113,.45); text-align: left")}
    >
      {end.sugestoes.map((s) => (
        <button
          key={s.label}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => end.escolher(s)}
          style={css("display: block; width: 100%; text-align: left; padding: 10px 12px; border-radius: 10px; font-size: 14px; color: #120a1c; background: transparent; cursor: pointer")}
        >
          <span style={css("display: block; font-weight: 600")}>{s.curto}</span>
          <span style={css("display: block; font-size: 12px; color: #8c849c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{s.label}</span>
        </button>
      ))}
    </div>
  ) : null;

export const LandingDesktop = () => {
  const root = useRef<HTMLDivElement>(null);
  const mult = useCountUp(2.5);
  const [faqOpen, setFaqOpen] = useState(0);
  const [cta, setCta] = useState({ nome: "", inicio: DISPONIBILIDADE[0] });
  const [ctaErro, setCtaErro] = useState("");
  const ctaEnd = useEndereco();

  // Liga os efeitos de cada seção quando ela entra na tela.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sections = Array.from(el.querySelectorAll("section"));
    if (!("IntersectionObserver" in window)) {
      sections.forEach((s) => s.classList.add("fx-on"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("fx-on");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const enviarCta = () => {
    if (!cta.nome.trim() || ctaEnd.valor.trim().length < 5) {
      setCtaErro("Informe seu nome e o endereço do imóvel.");
      return;
    }
    setCtaErro("");
    openWhatsAppAnalise({ nome: cta.nome, endereco: ctaEnd.valor, inicio: cta.inicio });
  };

  return (
    <div ref={root} className="sg sgd min-h-screen" style={css("position: relative; overflow: hidden")}>
      <DesktopHeader />
      <section id="top" style={css("position: relative; overflow: hidden; padding: 215px 32px 0")}>
      <div style={css("position: absolute; inset: 0; background-image: linear-gradient(rgba(67,17,113,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(67,17,113,.07) 1px,transparent 1px); background-size: 64px 64px; -webkit-mask-image: radial-gradient(ellipse 60% 55% at 50% 30%,#000 10%,transparent 78%); mask-image: radial-gradient(ellipse 60% 55% at 50% 30%,#000 10%,transparent 78%)")}></div>
      <div className="fx-mist" style={css("position: absolute; left: 50%; top: -220px; margin-left: -560px; width: 1120px; height: 680px; border-radius: 50%; background: radial-gradient(circle,rgba(67,17,113,.16),transparent 68%); filter: blur(30px)")}></div>
      <div style={css("position: absolute; right: -160px; top: 260px; width: 560px; height: 560px; border-radius: 50%; background: radial-gradient(circle,rgba(255,71,0,.08),transparent 68%); filter: blur(40px)")}></div>
      <div aria-hidden="true" style={css("position: absolute; left: 0; right: 0; top: 420px; height: 620px; pointer-events: none; -webkit-mask-image: linear-gradient(180deg,transparent,#000 30%,#000 62%,transparent); mask-image: linear-gradient(180deg,transparent,#000 30%,#000 62%,transparent)")}><svg viewBox="0 0 1440 620" preserveAspectRatio="none" fill="none" stroke="#cbbde0" strokeWidth="1" style={css("width: 100%; height: 100%; opacity: .6")}><path d="M-20 30 C 230 0, 432 70, 691 36 S 1152 -6, 1460 42" /><path d="M-20 68 C 230 40, 432 108, 691 74 S 1152 32, 1460 80" /><path d="M-20 106 C 230 80, 432 146, 691 112 S 1152 70, 1460 118" /><path d="M-20 144 C 230 120, 432 184, 691 150 S 1152 108, 1460 156" /><path d="M-20 182 C 230 160, 432 222, 691 188 S 1152 146, 1460 194" /><path d="M-20 220 C 230 200, 432 260, 691 226 S 1152 184, 1460 232" /><path d="M-20 258 C 230 240, 432 298, 691 264 S 1152 222, 1460 270" /><path d="M-20 296 C 230 280, 432 336, 691 302 S 1152 260, 1460 308" /><path d="M-20 334 C 230 320, 432 374, 691 340 S 1152 298, 1460 346" /><path d="M-20 372 C 230 360, 432 412, 691 378 S 1152 336, 1460 384" /><path d="M-20 410 C 230 400, 432 450, 691 416 S 1152 374, 1460 422" /><path d="M-20 448 C 230 440, 432 488, 691 454 S 1152 412, 1460 460" /><path d="M-20 486 C 230 480, 432 526, 691 492 S 1152 450, 1460 498" /><path d="M-20 524 C 230 520, 432 564, 691 530 S 1152 488, 1460 536" /><path d="M-20 562 C 230 560, 432 602, 691 568 S 1152 526, 1460 574" /></svg></div>
      <div style={css("position: relative; max-width: 1240px; margin: 0 auto; text-align: center")}>
      <h1 className="hd" style={css("margin: 0px auto; max-width: 1200px; font-weight: 600; font-size: 74px; line-height: 1.02; letter-spacing: -0.045em")}>{`Seu imóvel pode render ${mult}x mais.`}<br /><span className="gt">Por que ainda não rende?</span></h1>
      <p style={css("margin: 40px auto 0px; max-width: 1080px; font-size: 20px; line-height: 1.65; color: rgb(95, 88, 112)")}>Gestão completa de imóveis de hospedagem em Foz do Iguaçu, com precificação dinâmica e inteligente das diárias e padrão hoteleiro na limpeza e organização. Você recebe os resultados, nós cuidamos de tudo.</p>
      <div style={css("margin-top: 52px; display: flex; gap: 14px; justify-content: center")}>
      <a className="btn" href="#cta" style={css("display: inline-flex; align-items: center; gap: 12px; background: #431171; color: #fff; font-weight: 600; font-size: 17px; padding: 17px 18px 17px 30px; border-radius: 999px; box-shadow: 0 18px 40px -18px rgba(67,17,113,.55)")}>Quero minha análise gratuita<span style={css("width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,.16); display: flex; align-items: center; justify-content: center")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></a>
      <a className="btn" href="#como-funciona" style={css("display: inline-flex; align-items: center; gap: 10px; color: #120a1c; font-weight: 600; font-size: 17px; padding: 16px 28px; border-radius: 999px; border: 1px solid #d2c5e3; background: rgba(255,255,255,.8)")}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m10 8 6 4-6 4z" /></svg>Ver como funciona</a>
      </div>
      </div>
      <div style={css("position: relative; max-width: 1120px; margin: 72px auto 0")}>
      <div style={css("position: absolute; left: 6%; right: 6%; top: 40px; bottom: -40px; background: radial-gradient(ellipse at 50% 40%,rgba(67,17,113,.28),transparent 70%); filter: blur(44px)")}></div>
      <div style={css("position: relative; border-radius: 28px 28px 0 0; background: rgba(255,255,255,.85); backdrop-filter: blur(18px); border: 1px solid rgba(67,17,113,.12); border-bottom: 0; box-shadow: 0 -10px 90px -30px rgba(67,17,113,.35); overflow: hidden; display: flex; -webkit-mask-image: linear-gradient(180deg,#000 80%,transparent 100%); mask-image: linear-gradient(180deg,#000 80%,transparent 100%)")}>
      <div style={css("width: 220px; flex: none; border-right: 1px solid #ece8f2; padding: 24px 18px 80px; background: #faf8fc; text-align: left")}>
      <div style={css("display: flex; align-items: center; gap: 10px")}><span style={css("width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: linear-gradient(145deg,#431171,#2A0A47)")}><img src="/logo-sigma-mark.png" alt="" style={css("width: 13px; height: auto")} /></span><span className="hd" style={css("font-weight: 600; font-size: 12.8px; white-space: nowrap")}>Portal do Proprietário</span></div>
      <div style={css("margin-top: 26px; display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 500; color: #5f5870")}>
      <div style={css("padding: 10px 12px; border-radius: 12px; background: #f2ecf8; color: #431171; font-weight: 600")}>Visão geral</div>
      <div style={css("padding: 10px 12px")}>Reservas</div><div style={css("padding: 10px 12px")}>Repasses</div><div style={css("padding: 10px 12px")}>Rotina do imóvel</div><div style={css("padding: 10px 12px")}>Relatórios</div>
      </div>
      </div>
      <div style={css("flex: 1; min-width: 0; padding: 24px 28px 90px; text-align: left")}>
      <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid #ece8f2")}><span style={css("font-size: 14px; font-weight: 600; color: #5f5870")}>Studio 35m² · Foz do Iguaçu</span><span style={css("font-size: 12px; font-weight: 600; color: #431171; background: #f2ecf8; padding: 5px 12px; border-radius: 999px")}>Exemplo real do portfólio</span></div>
      <div style={css("margin-top: 22px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px")}>
      <div style={css("border: 1px solid #ece8f2; border-radius: 18px; padding: 16px 18px; background: #fff")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Receita mensal</div><div className="hd" style={css("margin-top: 4px; font-weight: 600; font-size: 28px; letter-spacing: -0.04em")}>R$ 5.100</div><div style={css("margin-top: 4px; display: flex; gap: 8px; align-items: center")}><span style={css("font-size: 13px; color: #8c849c; text-decoration: line-through")}>R$ 1.900</span><span style={css("font-size: 12px; font-weight: 700; color: #431171; background: #f2ecf8; padding: 2px 8px; border-radius: 999px")}>+168%</span></div></div>
      <div style={css("border: 1px solid #ece8f2; border-radius: 18px; padding: 16px 18px; background: #fff")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Ocupação</div><div className="hd" style={css("margin-top: 4px; font-weight: 600; font-size: 28px; letter-spacing: -0.04em")}>92%</div><div style={css("margin-top: 10px; height: 6px; border-radius: 99px; background: #ece8f2")}><div style={css("width: 92%; height: 6px; border-radius: 99px; background: linear-gradient(90deg,#A68CC4,#431171)")}></div></div></div>
      <div style={css("border: 1px solid #ece8f2; border-radius: 18px; padding: 16px 18px; background: #fff")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Valor de diária</div><div className="hd" style={css("margin-top: 6px; font-weight: 600; font-size: 17px; letter-spacing: -0.03em; line-height: 1.25")}>Ajustado todos os dias</div></div>
      <div style={css("border: 1px solid #ece8f2; border-radius: 18px; padding: 16px 18px; background: #fff")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Avaliação</div><div className="hd" style={css("margin-top: 4px; font-weight: 600; font-size: 28px; letter-spacing: -0.04em")}>4.9 <span style={css("color: #FF4700; font-size: 20px")}>★</span></div></div>
      </div>
      <div style={css("margin-top: 16px; display: flex; gap: 14px")}>
      <div style={css("flex: 2; border: 1px solid #ece8f2; border-radius: 18px; padding: 18px 20px 10px; background: #fff")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center")}><span style={css("font-size: 13px; font-weight: 600; color: #5f5870")}>Evolução da receita</span><span style={css("font-size: 12px; color: #8c849c")}>Antes × depois da gestão Sigma</span></div>
      <svg width="100%" height="180" viewBox="0 0 600 180" preserveAspectRatio="none" fill="none" aria-hidden="true" style={css("display: block; margin-top: 10px")}><defs><linearGradient id="ha" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#431171" stopOpacity=".22" /><stop offset="1" stopColor="#431171" stopOpacity="0" /></linearGradient><linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#A68CC4" /><stop offset="1" stopColor="#431171" /></linearGradient></defs><g stroke="#ece8f2"><path d="M0 45H600M0 90H600M0 135H600" /></g><path d="M0 160 C 60 156, 100 142, 150 132 S 240 114, 285 92 S 375 78, 420 58 S 525 26, 600 14 L600 180 L0 180 Z" fill="url(#ha)" className="fx-area" /><path d="M0 160 C 60 156, 100 142, 150 132 S 240 114, 285 92 S 375 78, 420 58 S 525 26, 600 14" pathLength="1" className="fx-line" stroke="url(#hl)" strokeWidth="3.5" strokeLinecap="round" style={css("vector-effect: non-scaling-stroke")} /></svg>
      </div>
      <div style={css("flex: 1; border-radius: 18px; padding: 18px 20px; background: linear-gradient(150deg,#5A2394,#431171); color: #fff")}>
      <div style={css("font-size: 11.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #d9cfe8")}>Rotina do seu imóvel</div>
      <div style={css("margin-top: 10px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-top: 1px solid rgba(255,255,255,.18); font-size: 13px; gap: 8px")}>Limpeza após cada hospedagem<span style={css("font-size: 11px; font-weight: 600; background: rgba(255,255,255,.2); padding: 2px 8px; border-radius: 999px; white-space: nowrap; flex: none")}>✓ Em dia</span></div>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-top: 1px solid rgba(255,255,255,.18); font-size: 13px")}>Manutenção preventiva<span style={css("font-size: 11px; font-weight: 600; background: rgba(255,255,255,.2); padding: 2px 8px; border-radius: 999px; white-space: nowrap; flex: none")}>✓ Em dia</span></div>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-top: 1px solid rgba(255,255,255,.18); font-size: 13px")}>Relatório mensal ao proprietário<span style={css("font-size: 11px; font-weight: 600; background: rgba(255,255,255,.2); padding: 2px 8px; border-radius: 999px; white-space: nowrap; flex: none")}>✓ Em dia</span></div>
      </div>
      </div>
      </div>
      </div>
      </div>
      </div>
      </section>
      <section style={css("position: relative; background: #fff; padding: 8px 32px 40px")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 1px solid #e7e2ee; border-radius: 28px; background: linear-gradient(180deg,#fff,#faf8fc); box-shadow: 0 30px 60px -40px rgba(67,17,113,.35)")}>
      <div style={css("padding: 28px 30px")}><div className="hd gt" style={css("font-weight: 600; font-size: 42px; letter-spacing: -0.05em; line-height: 1; white-space: nowrap")}>150%</div><div style={css("margin-top: 10px; font-size: 14.5px; color: #5f5870")}>Aumento médio de receita</div></div>
      <div style={css("padding: 28px 30px; border-left: 1px solid #e7e2ee")}><div className="hd gt" style={css("font-weight: 600; font-size: 42px; letter-spacing: -0.05em; line-height: 1; white-space: nowrap")}>100+</div><div style={css("margin-top: 10px; font-size: 14.5px; color: #5f5870")}>Imóveis sob gestão</div></div>
      <div style={css("padding: 28px 30px; border-left: 1px solid #e7e2ee")}><div className="hd gt" style={css("font-weight: 600; font-size: 42px; letter-spacing: -0.05em; line-height: 1; white-space: nowrap")}>92%</div><div style={css("margin-top: 10px; font-size: 14.5px; color: #5f5870")}>Taxa média de ocupação</div></div>
      <div style={css("padding: 28px 30px; border-left: 1px solid #e7e2ee")}><div className="hd gt" style={css("font-weight: 600; font-size: 42px; letter-spacing: -0.05em; line-height: 1; white-space: nowrap")}>4,9★</div><div style={css("margin-top: 10px; font-size: 14.5px; color: #5f5870")}>Avaliação dos hóspedes</div></div>
      <div style={css("padding: 28px 30px; border-left: 1px solid #e7e2ee")}><div className="hd gt" style={css("font-weight: 600; font-size: 42px; letter-spacing: -0.05em; line-height: 1; white-space: nowrap")}>R$ 83 mil</div><div style={css("margin-top: 10px; font-size: 14.5px; color: #5f5870")}>Faturamento 2025 de um studio 35m²</div></div>
      </div>
      </div>
      </section>
      <section id="transformacao" style={css("position: relative; padding: 127px 32px 32px; background: linear-gradient(rgb(255, 255, 255) 0%, rgb(250, 248, 252) 18%, rgb(247, 243, 251) 50%, rgb(250, 248, 252) 82%, rgb(255, 255, 255) 100%)")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("text-align: center")}>
      <h2 className="hd" style={css("margin: 0px; font-weight: 600; font-size: 58px; line-height: 1.04; letter-spacing: -0.045em")}><span className="gt">Quanto o aluguel fixo te rende por mês?</span></h2>
      </div>
      <div style={css("margin-top: 56px; display: grid; grid-template-columns: 1fr 72px 1fr; align-items: stretch")}>
      <div style={css("background: #fff; border: 1px solid #e7e2ee; border-radius: 30px; padding: 36px")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center")}><span style={css("font-size: 12.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #8c849c")}>Antes · Aluguel tradicional</span><span style={css("font-size: 12px; font-weight: 600; color: #5f5870; background: #f6f4f8; padding: 5px 12px; border-radius: 999px")}>Mensal fixo</span></div>
      <div style={css("margin-top: 22px; font-size: 13px; font-weight: 600; color: #8c849c; text-transform: uppercase; letter-spacing: .1em")}>Receita líquida mensal</div>
      <div className="hd" style={css("margin-top: 6px; font-weight: 600; font-size: 52px; letter-spacing: -0.05em; line-height: 1; color: #8c849c")}>R$ 3.050</div>
      <div style={css("margin-top: 18px; height: 8px; border-radius: 99px; background: #ece8f2")}><div style={css("width: 32%; height: 8px; border-radius: 99px; background: #cdc6d6")}></div></div>
      <div style={css("margin-top: 26px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Receita bruta<b style={css("color: #120a1c")}>R$ 3.500</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Custos<b style={css("color: #120a1c")}>- R$ 450</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Ocupação<b style={css("color: #120a1c")}>12 meses fixos</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Valorização do ativo<b style={css("color: #120a1c")}>Baixa</b></div>
      </div>
      <div style={css("margin-top: 18px; display: flex; flex-direction: column; gap: 10px")}>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #5f5870")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f6f4f8; color: #8c849c; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700")}>×</span>Inadimplência e calote</div>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #5f5870")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f6f4f8; color: #8c849c; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700")}>×</span>Dor de cabeça com inquilinos</div>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #5f5870")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f6f4f8; color: #8c849c; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700")}>×</span>Receita estagnada por anos</div>
      </div>
      </div>
      <div style={css("display: flex; align-items: center; justify-content: center")}><span style={css("width: 52px; height: 52px; border-radius: 50%; background: #fff; border: 1px solid #d2c5e3; box-shadow: 0 0 0 8px rgba(255,255,255,.8),0 14px 30px -12px rgba(67,17,113,.5); display: flex; align-items: center; justify-content: center")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></div>
      <div style={css("position: relative; background: #fff; border: 1px solid #d2c5e3; border-radius: 30px; padding: 36px; box-shadow: 0 50px 90px -46px rgba(67,17,113,.55); overflow: hidden")}>
      <div style={css("position: absolute; right: -90px; top: -90px; width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle,rgba(67,17,113,.12),transparent 68%)")}></div>
      <div style={css("position: relative; display: flex; justify-content: space-between; align-items: center")}><span style={css("font-size: 12.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #431171")}>Depois · Temporada Sigma</span><span style={css("font-size: 12px; font-weight: 700; color: #431171; background: #f2ecf8; padding: 5px 12px; border-radius: 999px; text-transform: uppercase; letter-spacing: .08em")}>Recomendado</span></div>
      <div style={css("position: relative; margin-top: 22px; font-size: 13px; font-weight: 600; color: #8c849c; text-transform: uppercase; letter-spacing: .1em")}>Receita líquida mensal</div>
      <div className="hd" style={css("position: relative; margin-top: 6px; font-weight: 600; font-size: 52px; letter-spacing: -0.05em; line-height: 1")}>R$ 9.400</div>
      <div style={css("position: relative; margin-top: 18px; height: 8px; border-radius: 99px; background: #ece8f2")}><div style={css("width: 100%; height: 8px; border-radius: 99px; background: linear-gradient(90deg,#A68CC4,#431171)")}></div></div>
      <div style={css("position: relative; margin-top: 26px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Receita bruta<b style={css("color: #120a1c")}>R$ 11.800</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Custos<b style={css("color: #120a1c")}>- R$ 2.400</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Ocupação<b style={css("color: #120a1c")}>78% médio</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #ece8f2; font-size: 15px; color: #5f5870")}>Valorização do ativo<b style={css("color: #120a1c")}>Alta (premium)</b></div>
      </div>
      <div style={css("position: relative; margin-top: 18px; display: flex; flex-direction: column; gap: 10px")}>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #120a1c")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Pagamento antecipado por hóspede</div>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #120a1c")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Precificação dinâmica diária</div>
      <div style={css("display: flex; align-items: center; gap: 10px; font-size: 15px; color: #120a1c")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Crescimento contínuo de receita</div>
      </div>
      </div>
      </div>
      </div>
      </section>
      <section id="como-funciona" style={css("position: relative; padding: 16px 32px 60px")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("position: relative; margin-top: 16px; display: grid; grid-template-columns: repeat(3, minmax(0px, 1fr)); gap: 24px")}>
      <div className="fx-conn" style={css("position: absolute; left: 16%; right: 16%; top: 61px; height: 2px; background: linear-gradient(90deg,#d9cfe6,#431171,#d9cfe6)")}></div>
      <div className="lift" style={css("position: relative; background: rgba(255,255,255,.9); border: 1px solid #e7e2ee; border-radius: 28px; padding: 30px 32px 34px")}>
      <div className="hd fx-step fx-s1" style={css("width: 62px; height: 62px; border-radius: 50%; background: #fff; border: 1px solid #d2c5e3; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 18px; color: #431171")}>01</div>
      <h3 className="hd" style={css("margin-top: 26px; font-weight: 600; font-size: 24px; letter-spacing: -0.03em")}>Análise gratuita</h3>
      <p style={css("margin-top: 10px; font-size: 16px; line-height: 1.6; color: #5f5870")}>Avaliamos o potencial real do seu imóvel e apresentamos a projeção de receita.</p>
      </div>
      <div className="lift" style={css("position: relative; background: rgba(255,255,255,.9); border: 1px solid #e7e2ee; border-radius: 28px; padding: 30px 32px 34px")}>
      <div className="hd fx-step fx-s2" style={css("width: 62px; height: 62px; border-radius: 50%; background: #fff; border: 1px solid #d2c5e3; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 18px; color: #431171")}>02</div>
      <h3 className="hd" style={css("margin-top: 26px; font-weight: 600; font-size: 24px; letter-spacing: -0.03em")}>Anúncio e preço dinâmico</h3>
      <p style={css("margin-top: 10px; font-size: 16px; line-height: 1.6; color: #5f5870")}>Padronização hoteleira, fotos profissionais e anúncios otimizados, com precificação inteligente dinamizada diariamente.</p>
      </div>
      <div className="lift" style={css("position: relative; background: rgba(255,255,255,.9); border: 1px solid #e7e2ee; border-radius: 28px; padding: 30px 32px 34px")}>
      <div className="hd fx-step fx-s3" style={css("width: 62px; height: 62px; border-radius: 50%; background: #431171; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 18px; color: #fff")}>03</div>
      <h3 className="hd" style={css("margin-top: 26px; font-weight: 600; font-size: 24px; letter-spacing: -0.03em")}>Repasse mensal</h3>
      <p style={css("margin-top: 10px; font-size: 16px; line-height: 1.6; color: #5f5870")}>Operação 24/7 por nossa conta, com relatório transparente e repasse na sua conta.</p>
      </div>
      </div>
      </div>
      </section>
      <section id="recursos" style={css("position: relative; padding: 100px 32px 57px; background: linear-gradient(rgb(255, 255, 255) 0%, rgb(250, 248, 252) 10%, rgb(247, 243, 251) 50%, rgb(250, 248, 252) 90%, rgb(255, 255, 255) 100%)")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("text-align: center")}>
      <h2 className="hd" style={css("margin: 0px; font-weight: 600; font-size: 58px; line-height: 1.16; letter-spacing: -0.045em; white-space: nowrap")}>Com o Sigma, você tem&nbsp;<span className="spin"><span className="spin-in"><span className="gt">tarifa inteligente.</span><span className="gt">zero preocupação.</span><span className="gt">dinheiro na conta.</span><span className="gt">tarifa inteligente.</span></span></span></h2>
      </div>
      <div style={css("margin-top: 56px; display: flex; flex-direction: column; gap: 28px")}>
      <div style={css("display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: center; background: #fff; border: 1px solid #e7e2ee; border-radius: 36px; padding: 48px")}>
      <div>
      <h3 className="hd" style={css("margin-top: 0px; font-weight: 600; font-size: 34px; line-height: 1.12; letter-spacing: -0.05em; white-space: nowrap")}>A tarifa das diárias é inteligente!</h3>
      <p style={css("margin-top: 14px; font-size: 17px; color: #5f5870")}>Precificação dinâmica baseada em demanda e sazonalidade.</p>
      <div style={css("margin-top: 22px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Fotos profissionais e anúncios</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Anúncios otimizados em múltiplas plataformas</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Pagamento antecipado por hóspede</div>
      </div>
      </div>
      <div style={css("position: relative")}>
      <div style={css("background: #fff; border: 1px solid #ece8f2; border-radius: 18px; padding: 20px; box-shadow: 0 30px 60px -40px rgba(67,17,113,.5)")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center")}><span style={css("font-size: 13px; font-weight: 600; color: #5f5870")}>Valor de diária</span><span style={css("font-size: 12px; font-weight: 600; color: #431171; background: #f2ecf8; padding: 4px 10px; border-radius: 999px")}>Ajustado todos os dias</span></div>
      <div style={css("margin-top: 18px; display: flex; align-items: flex-end; gap: 8px; height: 196px")} className="fx-bars">
      <div style={css("flex: 1; height: 42%; border-radius: 8px 8px 3px 3px; background: #d9cfe6")}></div><div style={css("flex: 1; height: 50%; border-radius: 8px 8px 3px 3px; background: #d9cfe6")}></div><div style={css("flex: 1; height: 46%; border-radius: 8px 8px 3px 3px; background: #d9cfe6")}></div><div style={css("flex: 1; height: 64%; border-radius: 8px 8px 3px 3px; background: #c9b8e0")}></div><div style={css("flex: 1; height: 88%; border-radius: 8px 8px 3px 3px; background: linear-gradient(180deg,#5A2394,#431171)")}></div><div style={css("flex: 1; height: 100%; border-radius: 8px 8px 3px 3px; background: linear-gradient(180deg,#5A2394,#431171)")}></div><div style={css("flex: 1; height: 72%; border-radius: 8px 8px 3px 3px; background: #c9b8e0")}></div>
      </div>
      <div style={css("margin-top: 8px; display: flex; gap: 8px; font-size: 11.5px; color: #8c849c; text-align: center")}><span style={css("flex: 1")}>Seg</span><span style={css("flex: 1")}>Ter</span><span style={css("flex: 1")}>Qua</span><span style={css("flex: 1")}>Qui</span><span style={css("flex: 1")}>Sex</span><span style={css("flex: 1")}>Sáb</span><span style={css("flex: 1")}>Dom</span></div>
      </div>
      <div style={css("margin-top: 14px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px")}>
      <div style={css("background: #fff; border: 1px solid #ece8f2; border-radius: 16px; padding: 14px 16px")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Ocupação</div><div className="hd" style={css("font-weight: 600; font-size: 24px; letter-spacing: -0.04em")}>78% médio</div></div>
      <div style={css("background: #fff; border: 1px solid #ece8f2; border-radius: 16px; padding: 14px 16px")}><div style={css("font-size: 11.5px; font-weight: 600; color: #8c849c; letter-spacing: .1em; text-transform: uppercase")}>Receita bruta</div><div className="hd" style={css("font-weight: 600; font-size: 24px; letter-spacing: -0.04em")}>R$ 11.800</div></div>
      </div>
      </div>
      </div>
      <div style={css("display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: center; background: #fff; border: 1px solid #e7e2ee; border-radius: 36px; padding: 48px")}>
      <div style={css("position: relative; border-radius: 26px; padding: 28px; background: linear-gradient(160deg,#f7f3fb,#efe8f7); border: 1px solid #ece8f2")}>
      <div style={css("padding: 2px 4px")}>
      <div style={css("font-size: 11.5px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #431171")}>Rotina do seu imóvel</div>
      <div style={css("margin-top: 12px")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 1px solid rgba(67,17,113,.12); color: #120a1c; font-size: 15px")}>Limpeza após cada hospedagem</div>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 1px solid rgba(67,17,113,.12); color: #120a1c; font-size: 15px")}>Manutenção preventiva</div>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 1px solid rgba(67,17,113,.12); color: #120a1c; font-size: 15px")}>Reposição de itens e danos</div>
      <div style={css("display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 1px solid rgba(67,17,113,.12); color: #120a1c; font-size: 15px")}>Relatório mensal ao proprietário</div>
      </div>
      </div>
      <div style={css("margin-top: 14px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center")}><span style={css("font-size: 13px; font-weight: 600; color: #431171; background: #fff; border: 1px solid #d9cfe6; padding: 7px 14px; border-radius: 999px")}>Atendimento 24/7</span><span style={css("font-size: 13px; font-weight: 600; color: #431171; background: #fff; border: 1px solid #d9cfe6; padding: 7px 14px; border-radius: 999px")}>Check-in e limpeza</span><span style={css("font-size: 13px; font-weight: 600; color: #431171; background: #fff; border: 1px solid #d9cfe6; padding: 7px 14px; border-radius: 999px")}>Relatório mensal</span></div>
      </div>
      <div>
      <h3 className="hd" style={css("margin-top: 0px; font-weight: 600; font-size: 34px; line-height: 1.12; letter-spacing: -0.05em; white-space: nowrap")}>Você não precisa resolver nada!</h3>
      <p style={css("margin-top: 14px; font-size: 17px; color: #5f5870")}>Tratamos cada imóvel como nosso patrimônio. Limpeza, manutenção e reposição sempre em dia, para que ele esteja impecável a cada hóspede e valorizado a cada mês.</p>
      <div style={css("margin-top: 22px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px")}>
      <div><div className="hd" style={css("font-weight: 600; font-size: 17px")}>Limpeza constante</div><div style={css("margin-top: 4px; font-size: 14.5px; color: #5f5870")}>Enxoval em padrão hoteleiro após cada hospedagem.</div></div>
      <div><div className="hd" style={css("font-weight: 600; font-size: 17px")}>Manutenção em dia</div><div style={css("margin-top: 4px; font-size: 14.5px; color: #5f5870")}>Problemas resolvidos antes que afetem hóspedes e receita.</div></div>
      <div><div className="hd" style={css("font-weight: 600; font-size: 17px")}>Reposição de danos</div><div style={css("margin-top: 4px; font-size: 14.5px; color: #5f5870")}>Itens repostos com agilidade, imóvel sempre completo.</div></div>
      <div><div className="hd" style={css("font-weight: 600; font-size: 17px")}>Atendimento 24/7</div><div style={css("margin-top: 4px; font-size: 14.5px; color: #5f5870")}>Ocorrências resolvidas antes de virarem problema.</div></div>
      </div>
      </div>
      </div>
      <div style={css("display: grid; grid-template-columns: minmax(0px, 620px) minmax(0px, 1fr); gap: 48px; align-items: center; background: rgb(255, 255, 255); border: 1px solid rgb(231, 226, 238); border-radius: 36px; padding: 48px")}>
      <div>
      <h3 className="hd" style={css("margin-top: 0px; font-weight: 600; font-size: 34px; line-height: 1.12; letter-spacing: -0.04em")}>O dinheiro cairá direto em sua conta!</h3>
      <p style={css("margin-top: 14px; font-size: 17px; color: #5f5870")}>Hóspedes pagam antes de entrar: zero inadimplência e mais segurança para você. Relatórios financeiros detalhados em tempo real.</p>
      <div style={css("margin-top: 22px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Você não responde mensagem</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Não emite recibo</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 6px; height: 6px; border-radius: 50%; background: #431171")}></span>Não administra nada</div>
      </div>
      </div>
      <div style={css("position: relative; display: flex")}>
      <div style={css("flex: 1; display: flex; flex-direction: column; justify-content: center; background: #fff; border: 1px solid #e7e2ee; border-radius: 26px; padding: 51px 34px; box-shadow: 0 30px 60px -40px rgba(67,17,113,.45)")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center")}><span className="hd" style={css("font-weight: 600; font-size: 17px")}>Relatório mensal</span><span style={css("font-size: 12px; font-weight: 600; color: #431171; background: #f2ecf8; padding: 4px 10px; border-radius: 999px")}>Studio 35m² · Foz do Iguaçu</span></div>
      <div style={css("margin-top: 14px")}>
      <div style={css("display: flex; justify-content: space-between; padding: 11px 0; border-top: 1px solid #ece8f2; font-size: 14.5px; color: #5f5870")}>Receita mensal<b style={css("color: #120a1c")}>R$ 5.100</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 11px 0; border-top: 1px solid #ece8f2; font-size: 14.5px; color: #5f5870")}>Ocupação<b style={css("color: #120a1c")}>92%</b></div>
      <div style={css("display: flex; justify-content: space-between; padding: 11px 0; border-top: 1px solid #ece8f2; font-size: 14.5px; color: #5f5870")}>Avaliação<b style={css("color: #120a1c")}>4.9 ★</b></div>
      </div>
      <div style={css("margin-top: 12px; display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-radius: 14px; background: #f2ecf8")}><span style={css("font-size: 14px; font-weight: 600; color: #5f5870")}>Repasse na sua conta</span><span style={css("font-size: 12px; font-weight: 700; color: #fff; background: #431171; padding: 4px 10px; border-radius: 999px")}><span className="fx-pop">✓ Pago</span></span></div>
      </div>
      </div>
      </div>
      </div>
      </div>
      </section>
      <section id="comparativo" style={css("position: relative; padding: 110px 32px 50px")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("text-align: center")}>
      <h2 className="hd" style={css("margin: 0px; font-weight: 600; font-size: 58px; line-height: 1.04; letter-spacing: -0.045em")}>O que você deixa de ganhar&nbsp;<span className="gt">ao não contratar a gestão do Anfitrião Sigma?</span></h2>
      </div>
      <div style={css("margin-top: 56px; border: 1px solid #e7e2ee; border-radius: 30px; overflow: hidden; background: #fff; box-shadow: 0 40px 80px -56px rgba(67,17,113,.45)")}>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; background: #faf8fc; border-bottom: 1px solid #e7e2ee")}>
      <div style={css("padding: 22px 32px; font-size: 13px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #8c849c")}></div>
      <div style={css("padding: 22px 32px; font-size: 13px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #8c849c")}>Aluguel tradicional</div>
      <div style={css("padding: 22px 32px; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #431171; background: #f2ecf8")}>Gestão Sigma</div>
      </div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; border-bottom: 1px solid #ece8f2; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Receita líquida mensal</div><div style={css("padding: 20px 32px; color: #5f5870")}>R$ 3.050</div><div style={css("padding: 20px 32px; font-weight: 700; color: #120a1c; background: #f7f3fb")}>R$ 9.400</div></div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; border-bottom: 1px solid #ece8f2; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Preço</div><div style={css("padding: 20px 32px; color: #5f5870")}>Fixo por anos</div><div style={css("padding: 20px 32px; font-weight: 600; background: #f7f3fb")}>Precificação dinâmica diária</div></div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; border-bottom: 1px solid #ece8f2; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Recebimento</div><div style={css("padding: 20px 32px; color: #5f5870")}>Risco de inadimplência e calote</div><div style={css("padding: 20px 32px; font-weight: 600; background: #f7f3fb")}>Hóspede paga antes de entrar</div></div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; border-bottom: 1px solid #ece8f2; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Cuidado com o imóvel</div><div style={css("padding: 20px 32px; color: #5f5870")}>Depende do inquilino</div><div style={css("padding: 20px 32px; font-weight: 600; background: #f7f3fb")}>Limpeza, manutenção e reposição em dia</div></div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; border-bottom: 1px solid #ece8f2; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Valorização do ativo</div><div style={css("padding: 20px 32px; color: #5f5870")}>Baixa</div><div style={css("padding: 20px 32px; font-weight: 600; background: #f7f3fb")}>Alta (premium)</div></div>
      <div style={css("display: grid; grid-template-columns: 1.1fr 1fr 1fr; font-size: 16px")}><div style={css("padding: 20px 32px; font-weight: 600")}>Seu tempo</div><div style={css("padding: 20px 32px; color: #5f5870")}>Dor de cabeça com inquilinos</div><div style={css("padding: 20px 32px; font-weight: 600; background: #f7f3fb")}>Nenhum: nós fazemos tudo</div></div>
      </div>
      </div>
      </section>
      <section id="depoimentos" style={css("position: relative; padding: 110px 32px 0px; background: linear-gradient(180deg,#fff 0%,#faf8fc 12%,#f7f3fb 50%,#faf8fc 88%,#fff 100%)")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center; gap: 26px; flex-direction: column")}>
      <div style={css("text-align: center")}>
      </div>
      <div style={css("display: inline-flex; align-items: center; gap: 32px; padding: 16px 36px; background: #fff; border: 1px solid #e7e2ee; border-radius: 999px; box-shadow: 0 24px 50px -36px rgba(67,17,113,.35)")}><div style={css("display: flex; align-items: center; gap: 14px")}><span className="hd" style={css("font-weight: 600; font-size: 36px; letter-spacing: -0.05em; line-height: 1")}>4.9<span style={css("color: #FF4700; font-size: 22px")}> ★</span></span><span style={css("font-size: 14px; color: #5f5870; line-height: 1.4")}>Avaliação média<br />dos hóspedes</span></div><span style={css("width: 1px; height: 44px; background: #e7e2ee")}></span><div style={css("display: flex; align-items: center; gap: 12px")}><span style={css("flex: none; display: flex; align-items: center; justify-content: center")}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 20c-2.6-2-4-5-4-8.5C3 8 4.4 5.2 6.5 3.5" /><path d="M17 20c2.6-2 4-5 4-8.5 0-3.5-1.4-6.3-3.5-8" /><path d="M4.2 9.5c1.4.2 2.4 1 2.8 2.3M3.6 14c1.5-.1 2.7.5 3.4 1.7M5.6 17.8c1.3-.6 2.6-.5 3.6.3M19.8 9.5c-1.4.2-2.4 1-2.8 2.3M20.4 14c-1.5-.1-2.7.5-3.4 1.7M18.4 17.8c-1.3-.6-2.6-.5-3.6.3" /><path d="M12 8.2l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#431171" stroke="none" /></svg></span><span style={css("line-height: 1.3")}><span className="hd" style={css("display: block; font-weight: 600; font-size: 16px; letter-spacing: -0.02em; color: #120a1c")}>Queridinho dos hóspedes</span><span style={css("display: block; font-size: 13px; color: #8c849c")}>Selo Airbnb</span></span></div><span style={css("width: 1px; height: 44px; background: #e7e2ee")}></span><div style={css("display: flex; align-items: center; gap: 12px")}><span style={css("flex: none; display: flex; align-items: center; justify-content: center")}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6" /><path d="M8.5 13.8 7 22l5-3 5 3-1.5-8.2" /><path d="M12 6.4l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 8.5l2-.3z" fill="#431171" stroke="none" /></svg></span><span style={css("line-height: 1.3")}><span className="hd" style={css("display: block; font-weight: 600; font-size: 16px; letter-spacing: -0.02em; color: #120a1c")}>Superhost</span><span style={css("display: block; font-size: 13px; color: #8c849c")}>Selo Airbnb</span></span></div></div>
      </div>
      <div style={css("margin-top: 52px; display: grid; grid-template-columns: repeat(2, minmax(0px, 1fr)); gap: 22px")}>
      {DEPOIMENTOS.map((d) => (
      <figure key={d.nome} className="lift" style={css("margin: 0; background: #fff; border: 1px solid #e7e2ee; border-radius: 28px; padding: 30px; display: flex; flex-direction: column")}>
      <div style={css("display: flex; justify-content: space-between; align-items: center")}><span style={css("color: #FF4700; font-size: 16px; letter-spacing: 2px")}>★★★★★</span><span style={css("font-size: 12px; font-weight: 700; color: #431171; background: #f2ecf8; padding: 5px 12px; border-radius: 999px")}>{d.destaque}</span></div>
      <blockquote style={css("margin: 20px 0 0; font-size: 16.5px; line-height: 1.65; color: #120a1c; flex: 1")}>{d.texto}</blockquote>
      <figcaption style={css("margin-top: 24px; padding-top: 20px; border-top: 1px solid #ece8f2; display: flex; align-items: center; gap: 12px")}><span className="hd" style={css("width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(145deg,#f2ecf8,#d9cfe6); color: #431171; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 15px")}>{d.iniciais}</span><span><span style={css("display: block; font-weight: 600; font-size: 15.5px")}>{d.nome}</span><span style={css("display: block; font-size: 13.5px; color: #8c849c")}>{d.local}</span></span></figcaption>
      </figure>
      ))}
      </div>
      <div style={css("margin-top: 22px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px")}>
      {CASOS.map((c) => (
      <div key={c.imovel} style={css("background: rgba(255,255,255,.85); border: 1px solid #e7e2ee; border-radius: 22px; padding: 22px 26px; display: flex; align-items: center; justify-content: space-between; gap: 16px")}><div><div style={css("font-size: 13px; color: #8c849c; font-weight: 600")}>{c.imovel}</div><div style={css("margin-top: 4px; font-size: 15px; color: #5f5870")}><span style={css("text-decoration: line-through; color: #8c849c")}>{c.antes}</span> → <b style={css("color: #120a1c")}>{c.depois}</b></div></div><div className="hd gt" style={css("font-weight: 600; font-size: 34px; letter-spacing: -0.05em")}>{c.variacao}</div></div>
      ))}
      </div>
      </div>
      </section>
      <section id="planos" style={css("position: relative; padding: 104px 32px 56px")}>
      <div style={css("max-width: 1240px; margin: 0 auto")}>
      <div style={css("text-align: center")}>
      </div>
      <div style={css("margin: 56px auto 0px; display: grid; grid-template-columns: 1fr; gap: 24px; align-items: stretch; max-width: 1040px")}>
      <div className="lift" style={css("position: relative; background: rgb(255, 255, 255); border: 1.5px solid rgb(67, 17, 113); border-radius: 36px; padding: 48px; display: grid; flex-direction: column; box-shadow: rgba(67, 17, 113, 0.6) 0px 50px 100px -56px; overflow: hidden; grid-template-columns: minmax(0px, 1fr) minmax(0px, 1fr); gap: 28px 56px; align-content: start; align-items: stretch")}>
      <h3 className="hd" style={css("position: relative; margin-top: 0px; font-weight: 600; font-size: 34px; line-height: 1.1; letter-spacing: -0.045em; white-space: nowrap; grid-column: 1 / -1; margin-bottom: 12px")}>Você não faz nada. <br /><span className="gt">Nós fazemos tudo.</span></h3>
      <div style={css("grid-column: 1; grid-row: 2; display: flex; flex-direction: column")}><div style={css("position: relative; margin-top: 0px; flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 18px 24px; border-radius: 18px; background: rgb(247, 243, 251); border: 1px solid rgb(236, 232, 242)")}><div className="hd" style={css("font-weight: 600; font-size: 26px; letter-spacing: -0.04em")}>Taxa sob performance</div><div style={css("margin-top: 4px; font-size: 14.5px; color: #5f5870")}>Só ganhamos quando você ganha. Valor apresentado na análise gratuita.</div></div><a className="btn" href="#cta" style={css("position: relative; margin-top: 20px; display: flex; align-items: center; justify-content: center; background: rgb(67, 17, 113); color: rgb(255, 255, 255); font-weight: 600; font-size: 17px; height: 58px; border-radius: 18px; box-shadow: rgba(67, 17, 113, 0.7) 0px 18px 40px -20px")}>Agendar análise gratuita</a></div>
      <div style={css("position: relative; margin-top: 0px; flex: 1 1 0%; grid-area: 2 / 2; align-self: stretch; display: flex; flex-direction: column; justify-content: space-between")}>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Fotos profissionais e anúncios</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Precificação dinâmica diária</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Atendimento 24/7 ao hóspede</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Limpeza e enxoval premium</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Manutenção preventiva</div>
      <div style={css("display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #ece8f2; font-size: 16px")}><span style={css("width: 20px; height: 20px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700")}>✓</span>Relatórios mensais transparentes</div>
      </div>
      </div>
      </div>
      </div>
      </section>
      <section id="faq" style={css("position: relative; padding: 110px 32px 100px; background: linear-gradient(180deg,#fff 0%,#faf8fc 20%,#faf8fc 80%,#fff 100%)")}>
      <div style={css("max-width: 1240px; margin: 0px auto; display: block; grid-template-columns: 380px 1fr; gap: 72px")}>
      <div style={css("text-align: center")}>
      <h2 className="hd" style={css("margin: 0px; font-weight: 600; font-size: 50px; line-height: 1.06; letter-spacing: -0.045em; white-space: nowrap")}>Tudo que você precisa <span className="gt">saber para sair da inércia.</span></h2>
      <a className="btn" href="#cta" style={css("margin-top: 24px; display: inline-flex; align-items: center; gap: 10px; color: #120a1c; font-weight: 600; font-size: 15.5px; padding: 13px 22px; border-radius: 999px; border: 1px solid #d2c5e3; background: #fff")}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#431171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>Falar no WhatsApp</a>
      </div>
      <div style={css("background: rgb(255, 255, 255); border: 1px solid rgb(231, 226, 238); border-radius: 28px; padding: 6px 34px; max-width: 940px; margin: 48px auto 0px")}>
      {FAQ_LANDING.map((f, i) => {
        const on = faqOpen === i;
        const last = i === FAQ_LANDING.length - 1;
        return (
          <div key={f.q} style={css(last ? "border-bottom-width: medium; border-bottom-style: none; border-bottom-color: currentcolor" : "border-bottom: 1px solid #ece8f2")}><button type="button" aria-expanded={on} onClick={() => setFaqOpen(on ? -1 : i)} className="hd" style={css("width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 24px 0; cursor: pointer; text-align: left; font-weight: 500; font-size: 19px; letter-spacing: -0.025em; color: #120a1c")}>{f.q}<span style={css(on ? "width: 32px; height: 32px; border-radius: 50%; background: #431171; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; flex: none" : "width: 32px; height: 32px; border-radius: 50%; background: #f2ecf8; color: #431171; display: flex; align-items: center; justify-content: center; font-size: 18px; flex: none")}>{on ? "−" : "+"}</span></button>{on && <p style={css("margin: -6px 0 0; padding: 0 48px 24px 0; font-size: 16px; line-height: 1.7; color: #5f5870")}>{f.a}</p>}</div>
        );
      })}
      </div>
      </div>
      </section>
      <section id="cta" style={css("position: relative; padding: 60px 32px 120px")}>
      <div style={css("position: relative; max-width: 1240px; margin: 0 auto; border-radius: 44px; overflow: hidden; background: linear-gradient(160deg,#f7f3fb 0%,#efe6f8 55%,#e6dcf3 100%); border: 1px solid #d9cfe6; padding: 80px 72px; display: grid; grid-template-columns: 1fr 460px; gap: 64px; align-items: center")}>
      <div style={css("position: absolute; left: -120px; bottom: -200px; width: 520px; height: 520px; border-radius: 50%; background: radial-gradient(circle,rgba(255,71,0,.10),transparent 68%)")}></div>
      <div style={css("position: absolute; right: 200px; top: -220px; width: 560px; height: 560px; border-radius: 50%; background: radial-gradient(circle,rgba(67,17,113,.18),transparent 68%)")}></div>
      <div style={css("position: relative; text-align: center")}>
      <h2 className="hd" style={css("margin: 0px; font-weight: 600; font-size: 58px; line-height: 1.04; letter-spacing: -0.045em")}>Descubra quanto seu imóvel está <span className="gtl">deixando na mesa.</span></h2>
      <p style={css("margin: 22px auto 0px; max-width: 520px; font-size: 18px; color: rgb(95, 88, 112)")}>Avaliamos o potencial real. Se não fizer sentido para temporada, somos transparentes e dizemos.</p>
      <div style={css("margin-top: 28px; display: flex; gap: 22px; flex-wrap: wrap; font-size: 15px; color: rgb(95, 88, 112); font-weight: 500; justify-content: center")}><span style={css("display: flex; align-items: center; gap: 8px")}><span style={css("color: #431171; font-weight: 700")}>✓</span>Sem compromisso</span><span style={css("display: flex; align-items: center; gap: 8px")}><span style={css("color: #431171; font-weight: 700")}>✓</span>Primeira reserva em 7 a 14 dias</span></div>
      </div>
      <div style={css("position: relative; background: rgba(255,255,255,.92); backdrop-filter: blur(16px); border: 1px solid #fff; border-radius: 30px; padding: 32px; box-shadow: 0 50px 100px -50px rgba(67,17,113,.55)")}>
      <label htmlFor="cf1" style={css("font-size: 13.5px; font-weight: 600; color: #120a1c")}>Seu nome</label>
      <input id="cf1" type="text" value={cta.nome} onChange={(e) => setCta((c) => ({ ...c, nome: e.target.value }))} autoComplete="name" placeholder="Como podemos te chamar?" style={css("width: 100%; height: 52px; margin-top: 6px; padding: 0 16px; border: 1.5px solid #d2c5e3; border-radius: 14px; font-size: 16px; background: #faf8fc")} />
      <label htmlFor="cf2" style={css("display: block; margin-top: 16px; font-size: 13.5px; font-weight: 600; color: #120a1c")}>Endereço completo</label>
      <div style={css("position: relative")}><input id="cf2" type="text" value={ctaEnd.valor} onChange={(e) => ctaEnd.digitar(e.target.value)} onFocus={() => ctaEnd.setAberto(true)} onBlur={() => setTimeout(() => ctaEnd.setAberto(false), 150)} autoComplete="off" placeholder="Comece a digitar a rua, número e bairro…" style={css("width: 100%; height: 52px; margin-top: 6px; padding: 0 16px; border: 1.5px solid #d2c5e3; border-radius: 14px; font-size: 16px; background: #faf8fc")} /><Sugestoes end={ctaEnd} /></div>
      <label htmlFor="cf3" style={css("display: block; margin-top: 16px; font-size: 13.5px; font-weight: 600; color: #120a1c")}>Disponibilidade para início</label>
      <select id="cf3" value={cta.inicio} onChange={(e) => setCta((c) => ({ ...c, inicio: e.target.value }))} style={css("width: 100%; height: 52px; margin-top: 6px; padding: 0 16px; border: 1.5px solid #d2c5e3; border-radius: 14px; font-size: 16px; background: #faf8fc")}>{DISPONIBILIDADE.map((o) => <option key={o}>{o}</option>)}</select>
      <button type="button" onClick={enviarCta} className="btn" style={css("width: 100%; margin-top: 22px; display: flex; align-items: center; justify-content: center; gap: 10px; background: #431171; color: #fff; font-weight: 600; font-size: 17px; height: 58px; border-radius: 16px; cursor: pointer; box-shadow: 0 18px 40px -18px rgba(67,17,113,.7)")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>Receber minha análise no WhatsApp</button>
      {ctaErro && <p role="alert" style={css("margin: 10px 0 0; font-size: 13px; color: #b42318; text-align: center")}>{ctaErro}</p>}
      </div>
      </div>
      </section>
      <footer style={css("position: relative; padding: 56px 32px 48px; background: #faf8fc; border-top: 1px solid #ece8f2")}>
      <div style={css("max-width: 1240px; margin: 0 auto; display: flex; gap: 40px; justify-content: space-between; align-items: flex-start")}>
      <div style={css("max-width: 380px")}><div style={css("display: flex; align-items: center; gap: 12px")}><span style={css("width: 38px; height: 38px; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: linear-gradient(145deg,#431171,#2A0A47)")}><img src="/logo-sigma-mark.png" alt="" style={css("width: 16px; height: auto")} /></span><span className="hd" style={css("font-weight: 600; font-size: 18px; color: #120a1c; letter-spacing: -0.02em")}>Anfitrião Sigma</span></div><p style={css("margin: 16px 0 0; font-size: 15px; color: #5f5870")}>Gestão completa para anfitriões que querem transformar imóveis em ativos de alta renda.</p></div>
      <div style={css("font-size: 15px; line-height: 2; color: #5f5870")}><b style={css("color: #120a1c")}>Contato</b><br />WhatsApp (47) 99675-9381<br />sigma@anfitriaosigma.com.br</div>
      <div style={css("font-size: 15px; line-height: 2; color: #5f5870")}><b style={css("color: #120a1c")}>Cidade</b><br />Foz do Iguaçu · PR</div>
      </div>
      <div style={css("max-width: 1240px; margin: 36px auto 0; font-size: 12.5px; color: #8c849c")}>FUCHSHUBER THIS GESTÃO E TECNOLOGIA LTDA · CNPJ 57.851.613/0001-50</div>
      </footer>
      <ContatoFlutuante />
    </div>
  );
};
