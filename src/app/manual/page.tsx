import Link from "next/link";

export const metadata = {
  title: "Manual do usuário",
  description: "Como usar o Museu, montar coleções, conversar e anunciar no Manto Verde.",
};

export default function ManualPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-muted [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-soft">Manto Verde</p>
      <h1 className="font-display text-5xl font-extrabold text-ink">Manual do usuário</h1>
      <p>
        O Manto Verde é um projeto independente de caráter histórico e comunitário. O site não produz nem vende
        camisas: ajuda colecionadores de todo o Brasil a pesquisar uniformes, compartilhar coleções e se conectar.
      </p>

      <nav aria-label="Neste manual" className="rounded-xl border border-white/10 bg-surface p-5">
        <h2 className="mt-0">Neste manual</h2>
        <ul className="mt-3 list-inside list-disc space-y-1">
          <li><a className="text-accent hover:underline" href="#conta">Criar conta</a></li>
          <li><a className="text-accent hover:underline" href="#museu">Explorar o Museu</a></li>
          <li><a className="text-accent hover:underline" href="#colecao">Montar e compartilhar uma coleção</a></li>
          <li><a className="text-accent hover:underline" href="#comunidade">Participar da comunidade</a></li>
          <li><a className="text-accent hover:underline" href="#marketplace">Usar o Marketplace</a></li>
        </ul>
      </nav>

      <section id="conta">
        <h2>1. Criar e acessar sua conta</h2>
        <ol className="list-inside list-decimal space-y-2">
          <li>Acesse <Link href="/cadastrar" className="text-accent hover:underline">Criar conta</Link> e informe seu e-mail e uma senha com pelo menos oito caracteres.</li>
          <li>Abra o e-mail de confirmação enviado pelo serviço e confirme o cadastro antes de entrar.</li>
          <li>Se esquecer a senha, use <Link href="/recuperar-senha" className="text-accent hover:underline">Recuperar senha</Link>.</li>
        </ol>
      </section>

      <section id="museu">
        <h2>2. Explorar o Museu</h2>
        <p>
          No <Link href="/museu" className="text-accent hover:underline">Museu</Link>, pesquise camisas por texto e
          filtre por década, ano, fabricante, patrocinador ou categoria. Você também pode ordenar por mais recentes,
          mais bem avaliadas ou mais populares.
        </p>
        <p>
          Abra uma camisa para consultar as informações históricas, títulos associados, avaliações e comentários.
          Contas conectadas podem dar uma nota de 0 a 10, comentar e marcar a camisa como “Tenho”, “Já tive” ou
          “Quero ter”. Algumas camisas raras podem exigir que você responda a um quiz para ver os detalhes.
        </p>
      </section>

      <section id="colecao">
        <h2>3. Montar e compartilhar sua coleção</h2>
        <p>
          Em <Link href="/minha-colecao" className="text-accent hover:underline">Minha coleção</Link>, marque as
          camisas que tem, já teve ou deseja ter. Nas configurações do perfil, escolha sua camisa favorita, altere
          seu nome de usuário e defina se a coleção será pública.
        </p>
        <p>
          Coleções públicas podem ser vistas em páginas de colecionadores e receber curtidas. A partir de um perfil
          público, usuários conectados também podem iniciar uma conversa privada. A opção de coleção pública pode ser
          alterada nas configurações do perfil.
        </p>
      </section>

      <section id="comunidade">
        <h2>4. Participar da comunidade</h2>
        <p>
          A página <Link href="/comunidade" className="text-accent hover:underline">Comunidade</Link> reúne atividade
          recente, avaliações, comentários e coleções públicas. Seu nome de usuário, avaliações, comentários e
          interações em áreas públicas podem ser vistos por outras pessoas.
        </p>
        <p>
          As conversas iniciadas por perfis ou anúncios ficam em <Link href="/mensagens" className="text-accent hover:underline">Mensagens</Link>.
          Elas não são atualizadas em tempo real: atualize a página para conferir novas mensagens. Não compartilhe
          senhas, códigos de acesso ou dados bancários no chat.
        </p>
      </section>

      <section id="marketplace">
        <h2>5. Usar o Marketplace</h2>
        <p>
          O Marketplace é um espaço de anúncios publicados pelos próprios usuários para venda ou troca. Para anunciar,
          entre na conta, escolha <Link href="/marketplace/novo" className="text-accent hover:underline">Anunciar</Link>,
          preencha as informações e envie de uma a cinco fotos reais da peça, em JPG, PNG ou WebP, com até 5 MB cada.
        </p>
        <p>
          Um anúncio novo ou editado fica pendente de aprovação da moderação; só depois de aprovado aparece como ativo
          para os demais usuários. Ao editar, ele volta para análise. O anunciante pode favoritar anúncios e denunciar
          conteúdo que pareça enganoso ou irregular.
        </p>
        <p className="rounded-lg border border-accent/30 bg-surface-2 p-4 text-sm">
          O Manto Verde não fabrica, não vende camisas, não processa pagamentos e não participa da negociação.
          Comprador e vendedor tratam diretamente entre si. O site não garante autenticidade, estado, pagamento ou
          entrega. Confira as informações, peça detalhes e use meios de pagamento com proteção.
        </p>
      </section>

      <section>
        <h2>6. Privacidade e ajuda</h2>
        <p>
          Você pode configurar sua coleção como pública ou privada nas configurações do perfil. Para entender quais
          dados são usados ou solicitar acesso, correção ou exclusão, consulte a{" "}
          <Link href="/privacidade" className="text-accent hover:underline">Política de Privacidade</Link> ou escreva
          para <a href="mailto:estacao1914contato@gmail.com" className="text-accent hover:underline">estacao1914contato@gmail.com</a>.
        </p>
        <p>
          Consulte também os <Link href="/termos" className="text-accent hover:underline">Termos de uso</Link>.
        </p>
      </section>
    </article>
  );
}
