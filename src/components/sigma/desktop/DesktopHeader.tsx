import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { css } from "@/lib/css";

const LINKS = [
  { label: "Solução", href: "#transformacao" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Recursos", href: "#recursos" },
  { label: "Resultados", href: "#depoimentos" },
  { label: "Planos", href: "#planos" },
  { label: "FAQ", href: "#faq" },
];

// Áreas de acesso. "Proprietário" segue desativado até existir a página.
const ACCESS = [
  { label: "Intranet", href: "/intranet", enabled: true },
  { label: "Proprietário", href: "", enabled: false },
];

/** Cabeçalho fixo: ao rolar, a pílula encolhe, fica mais branca e ganha uma linha de progresso. */
export const DesktopHeader = () => {
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, y / max) : 0));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header ref={ref} className={`sgd-header${scrolled ? " is-scrolled" : ""}`}>
      <a href="#top" style={css("display: flex; align-items: center; gap: 11px; color: #120a1c")}>
        <span style={css("width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: linear-gradient(145deg,#431171,#2A0A47)")}>
          <img src="/logo-sigma-mark.png" alt="Anfitrião Sigma" style={css("width: 15px; height: auto")} />
        </span>
        <span className="hd" style={css("font-weight: 600; font-size: 16px; letter-spacing: -0.02em")}>Anfitrião Sigma</span>
      </a>
      <nav style={css("display: flex; gap: 28px; font-size: 14.5px; font-weight: 500; color: #5f5870")}>
        {LINKS.map((l) => (
          <a key={l.href} className="navlink" href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <div style={css("display: flex; align-items: center; gap: 8px")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              style={css("display: inline-flex; align-items: center; gap: 6px; cursor: pointer; border-radius: 999px; padding: 10px 16px; font-weight: 600; font-size: 14.5px; color: #120a1c; border: 1px solid #d2c5e3; background: transparent")}
            >
              Entrar{" "}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={10}
            style={css("min-width: 210px; border-radius: 16px; padding: 6px; background: #fff; border: 1px solid #e7e2ee; box-shadow: 0 24px 50px -20px rgba(67,17,113,.45); font-family: 'DM Sans', sans-serif")}
          >
            {ACCESS.map((a) => (
              <DropdownMenuItem
                key={a.label}
                disabled={!a.enabled}
                onSelect={() => a.enabled && a.href && navigate(a.href)}
                style={css("display: flex; justify-content: space-between; gap: 16px; padding: 11px 12px; border-radius: 10px; font-size: 14.5px; font-weight: 600; color: #120a1c")}
              >
                {a.label}
                {!a.enabled && <span style={css("font-size: 11px; font-weight: 600; color: #8c849c")}>em breve</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <a className="btn" href="#cta" style={css("background: #431171; color: #fff; font-weight: 600; font-size: 14.5px; padding: 11px 22px; border-radius: 999px")}>
          Análise gratuita
        </a>
      </div>
      <span className="sgd-progress" aria-hidden="true" />
    </header>
  );
};
