import { useEffect, useRef, useState } from "react";

type NominatimResult = { display_name: string; address?: Record<string, string> };
export type SugestaoEndereco = { label: string; curto: string };

// Caixa de busca em volta de Foz do Iguaçu (prioriza resultados da cidade).
const FOZ_VIEWBOX = "-54.70,-25.35,-54.45,-25.65";

function resumir(d: NominatimResult): string {
  const a = d.address || {};
  const rua = [a.road, a.house_number].filter(Boolean).join(", ");
  const bairro = a.suburb || a.neighbourhood || a.city_district || "";
  const cidade = a.city || a.town || a.village || a.municipality || "";
  const partes = [rua, [bairro, cidade].filter(Boolean).join(", ")].filter(Boolean);
  return partes.length ? partes.join(" · ") : d.display_name.split(",").slice(0, 3).join(",").trim();
}

/**
 * Autocompletar de endereço (OpenStreetMap/Nominatim, gratuito, sem chave).
 * Para volume alto, trocar por Google Places mantendo a mesma interface.
 */
export function useEndereco() {
  const [valor, setValor] = useState("");
  const [sugestoes, setSugestoes] = useState<SugestaoEndereco[]>([]);
  const [aberto, setAberto] = useState(false);
  const [escolhido, setEscolhido] = useState(false);
  const timer = useRef<number>();
  const pulou = useRef(false);

  useEffect(() => {
    window.clearTimeout(timer.current);
    if (pulou.current) {
      pulou.current = false;
      return;
    }
    const q = valor.trim();
    if (q.length < 4) {
      setSugestoes([]);
      return;
    }
    timer.current = window.setTimeout(async () => {
      try {
        const url =
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=br&limit=5` +
          `&accept-language=pt-BR&viewbox=${FOZ_VIEWBOX}&q=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        const data = (await res.json()) as NominatimResult[];
        setSugestoes(data.map((d) => ({ label: d.display_name, curto: resumir(d) })));
      } catch {
        setSugestoes([]);
      }
    }, 450);
    return () => window.clearTimeout(timer.current);
  }, [valor]);

  const digitar = (v: string) => {
    setValor(v);
    setEscolhido(false);
    setAberto(true);
  };
  const escolher = (s: SugestaoEndereco) => {
    pulou.current = true;
    setValor(s.curto);
    setEscolhido(true);
    setSugestoes([]);
    setAberto(false);
  };

  return { valor, digitar, escolher, sugestoes, aberto, setAberto, escolhido };
}
