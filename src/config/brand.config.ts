// Único lugar para trocar nome, logo e cores da plataforma.
export const brand = {
  name: "Manto Verde",
  tagline: "O museu digital das camisas do Palmeiras",
  disclaimer: "Projeto independente de colecionadores. Não é o site oficial da Sociedade Esportiva Palmeiras.",
  logoText: "MV", // substitua por <Image> quando houver logotipo
  nav: [
    { href: "/museu", label: "Museu" },
    { href: "/ranking", label: "Ranking" },
    { href: "/historia", label: "História" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/comunidade", label: "Comunidade" },
    { href: "/quem-somos", label: "Quem somos" },
  ],
} as const;
