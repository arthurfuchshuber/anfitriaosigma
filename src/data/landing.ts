// Conteúdo editável da landing (versão desktop).
// Para incluir ou remover um depoimento, caso de resultado ou pergunta, edite as listas abaixo.

export type Depoimento = {
  texto: string;
  nome: string;
  iniciais: string;
  local: string;
  destaque: string; // etiqueta no canto do card (ex.: "Recorde no período")
};

export const DEPOIMENTOS: Depoimento[] = [
  {
    texto: "“Saí de um aluguel de R$ 3.200 fixo para uma média de R$ 7.800/mês. A operação é impecável e os hóspedes amam o imóvel.”",
    nome: "Camila Albuquerque",
    iniciais: "CA",
    local: "Proprietária · Foz do Iguaçu",
    destaque: "R$ 3.200 → R$ 7.800/mês",
  },
  {
    texto: "“Realmente nunca vi nada parecido com este valor que vocês reservaram para este período.”",
    nome: "Patrícia Regina",
    iniciais: "PR",
    local: "Proprietária · Foz do Iguaçu",
    destaque: "Recorde no período",
  },
];

export type CasoResultado = { imovel: string; antes: string; depois: string; variacao: string };

export const CASOS: CasoResultado[] = [
  { imovel: "Suíte 12m² · Foz do Iguaçu", antes: "R$ 2.800", depois: "R$ 7.200", variacao: "+157%" },
  { imovel: "Casa 3 quartos · Foz do Iguaçu", antes: "R$ 6.500", depois: "R$ 16.400", variacao: "+152%" },
  { imovel: "Stúdio 35m² · Foz do Iguaçu", antes: "R$ 1.900", depois: "R$ 5.100", variacao: "+168%" },
];

export const FAQ_LANDING: { q: string; a: string }[] = [
  {
    q: "Como funciona a gestão completa?",
    a: "Cuidamos de absolutamente tudo: fotos profissionais, criação dos anúncios em múltiplas plataformas, precificação dinâmica diária, atendimento ao hóspede 24/7, check-in, limpeza, enxoval e manutenção. Você recebe um relatório mensal e o repasse na sua conta.",
  },
  {
    q: "Qual a comissão cobrada?",
    a: "Trabalhamos com modelo de performance: só ganhamos quando você ganha. A taxa é apresentada na análise gratuita e varia conforme tipo de imóvel, localização e nível de serviço escolhido.",
  },
  {
    q: "Quanto tempo até meu imóvel começar a faturar?",
    a: "O processo completo (vistoria, fotos, anúncios e otimização) leva em média 7 a 14 dias. Em períodos de alta demanda, as primeiras reservas costumam acontecer já na primeira semana de anúncio publicado.",
  },
  {
    q: "Em quais regiões vocês atuam?",
    a: "Atuamos em Foz do Iguaçu, gerindo studios, apartamentos e casas em toda a cidade. Fale com a gente para avaliarmos o seu imóvel.",
  },
  {
    q: "E se meu imóvel não for adequado para temporada?",
    a: "Na análise gratuita avaliamos o potencial real. Se não fizer sentido, somos transparentes e dizemos. Não trabalhamos com imóveis que não têm potencial de gerar resultado de verdade.",
  },
];

// Opções da janela de contato flutuante.
export const TIPOS_IMOVEL = ["Apartamento", "Casa", "Studio", "Suíte", "Outro"];
export const QUARTOS = ["1 quarto", "2 quartos", "3 quartos", "4+ quartos"];
export const SITUACOES = ["Liberado", "Aluguel fixo", "Já anuncio"];
export const DISPONIBILIDADE = ["Imediata", "Em até 30 dias", "De 30 a 60 dias", "Mais de 60 dias"];
