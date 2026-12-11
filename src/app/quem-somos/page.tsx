export const metadata = {
  title: "Quem Somos — Manto Verde",
  description: "Conheça a história do Manto Verde e a paixão que deu origem ao projeto.",
};

export default function Page() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-muted [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink">
      <h1 className="font-display text-5xl font-extrabold text-ink">Quem Somos — Manto Verde</h1>
      <h2>Nossa história</h2>
      <p>
        Em 2012, eu e mais dois amigos palmeirenses resolvemos criar uma página sobre o Palmeiras
        para criticar a situação do time, que havia acabado de ser rebaixado e não tinha perspectiva
        de melhora. Na página, além de muita corneta, criamos personagens, memes e um dos projetos
        era refazer no Paint as 199 camisas do Palmeiras.
      </p>
      <p>
        Foi assim que surgiu a ideia de migrar da página para um site com muito mais informações,
        aproveitando a tecnologia atual para contar a história do Palmeiras de um jeito mais
        divertido. E assim nasceu o <strong className="text-ink">Manto Verde</strong>: um lugar para
        matar a saudade dos antigos mantos, dar notas, adicionar camisas à sua coleção e, através
        do marketplace, até conseguir comprar aquele manto que sempre foi tão sonhado.
      </p>
      <p>Esperamos que gostem!</p>
    </article>
  );
}
