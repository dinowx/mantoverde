export const metadata = { title: "Política de privacidade" };
export default function Page() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-muted [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink">
      <h1 className="font-display text-5xl font-extrabold text-ink">Política de privacidade</h1>
      <p>Última atualização: 15 de dezembro de 2026.</p>

      <h2>1. Sobre o projeto e o controlador</h2>
      <p>
        O Manto Verde é um projeto independente, sem vínculo oficial com a Sociedade Esportiva Palmeiras, voltado
        à preservação e consulta histórica de camisas e à conexão entre colecionadores de todo o Brasil. O site não
        fabrica, produz nem vende camisas. O Marketplace apenas permite que usuários publiquem anúncios e conversem
        entre si; o Manto Verde não processa pagamentos nem participa das negociações.
      </p>
      <p>
        A operação é conduzida pelo responsável independente pelo projeto Manto Verde. A identificação nominal do
        controlador ainda está pendente de publicação. Para assuntos de privacidade e exercício dos seus direitos,
        escreva para <a href="mailto:estacao1914contato@gmail.com" className="text-accent hover:underline">estacao1914contato@gmail.com</a>.
      </p>

      <h2>2. Dados tratados</h2>
      <ul className="list-inside list-disc space-y-2">
        <li><strong className="text-ink">Conta:</strong> e-mail e credencial de acesso. A senha é gerenciada pelo serviço de autenticação do Supabase e não é exibida no perfil público.</li>
        <li><strong className="text-ink">Perfil:</strong> nome de usuário e configurações de visibilidade da coleção; o banco também prevê dados opcionais de perfil, como biografia, cidade e imagem.</li>
        <li><strong className="text-ink">Atividade:</strong> camisas da coleção e seus status, camisa favorita, avaliações, comentários e curtidas em coleções.</li>
        <li><strong className="text-ink">Marketplace:</strong> dados do anúncio, preço ou intenção de troca, tamanho, estado, autenticidade declarada, localização aproximada e fotos enviadas.</li>
        <li><strong className="text-ink">Comunicações e segurança:</strong> mensagens entre participantes, denúncias e registros técnicos necessários para autenticação, funcionamento e prevenção de abuso.</li>
      </ul>
      <p>
        Não solicitamos que você publique dados sensíveis. Evite incluí-los em comentários, fotos, anúncios ou mensagens.
      </p>

      <h2>3. Finalidades e bases legais</h2>
      <ul className="list-inside list-disc space-y-2">
        <li>Criar e proteger a conta, autenticar o usuário e oferecer coleção, avaliações, mensagens e Marketplace, conforme solicitado por você (execução do serviço).</li>
        <li>Exibir perfis, coleções e contribuições de acordo com as configurações de visibilidade escolhidas pelo usuário.</li>
        <li>Moderar conteúdos, responder a denúncias, proteger a plataforma e prevenir fraude e abuso (legítimo interesse, respeitados os direitos do titular).</li>
        <li>Atender obrigações legais e exercer direitos em processos administrativos ou judiciais, quando aplicável.</li>
      </ul>

      <h2>4. Visibilidade e compartilhamento</h2>
      <p>
        O nome de usuário, as avaliações e os comentários podem aparecer publicamente. Coleções são exibidas conforme
        a opção pública/privada do perfil; perfis e coleções podem ser acessados pela equipe com permissões de
        administração quando necessário para operar o serviço.
      </p>
      <p>
        Anúncios aprovados e ativos são públicos. As fotos de anúncios ficam em armazenamento público e podem ser
        acessadas por URL; não envie imagens que contenham documentos, endereços, rostos de terceiros sem autorização
        ou outras informações que não queira tornar acessíveis.
      </p>
      <p>
        Conversas não são exibidas publicamente e são acessíveis aos participantes. Não use o chat para compartilhar
        senhas, códigos de autenticação, dados bancários ou documentos.
      </p>
      <p>
        Não vendemos dados pessoais. Os dados podem ser tratados por fornecedores necessários para operar o site,
        incluindo Supabase (autenticação, banco e armazenamento) e Vercel (hospedagem). Vídeos incorporados podem ser
        servidos pelo YouTube quando acessados. Esses fornecedores tratam dados segundo seus próprios termos e
        políticas.
      </p>

      <h2>5. Cookies e dados técnicos</h2>
      <p>
        Cookies técnicos são usados para manter a sessão de autenticação e permitir o funcionamento dos recursos
        solicitados. O código do site não utiliza cookies próprios de publicidade nem ferramenta própria de
        analytics/marketing. Provedores de hospedagem e infraestrutura podem gerar registros técnicos e de segurança
        para operar e proteger seus serviços.
      </p>

      <h2>6. Armazenamento e transferências</h2>
      <p>
        Os dados ficam nos serviços de hospedagem, banco de dados, autenticação e armazenamento usados pelo projeto.
        A região de processamento depende da configuração desses fornecedores; pode haver tratamento fora do Brasil,
        observadas as condições e salvaguardas aplicáveis a transferências internacionais de dados.
      </p>

      <h2>7. Retenção e exclusão</h2>
      <p>
        Mantemos os dados enquanto forem necessários para a conta e para as finalidades descritas. O site ainda não
        oferece um botão de exclusão de conta. Para solicitar exclusão ou anonimização, escreva ao e-mail de
        privacidade; poderemos manter informações quando necessário para cumprir obrigações legais, resolver disputas,
        prevenir fraude ou concluir a exclusão de cópias de segurança conforme os ciclos dos fornecedores.
      </p>

      <h2>8. Direitos do titular</h2>
      <p>
        Nos termos da LGPD, você pode solicitar confirmação e acesso aos dados, correção, anonimização, bloqueio,
        eliminação quando cabível, informação sobre compartilhamentos, portabilidade quando aplicável e revisão de
        decisões automatizadas, além de revogar consentimentos quando essa for a base utilizada.
      </p>
      <p>
        Envie o pedido para <a href="mailto:estacao1914contato@gmail.com" className="text-accent hover:underline">estacao1914contato@gmail.com</a>,
        descrevendo o que deseja e usando o e-mail associado à conta. Podemos solicitar informações razoáveis para
        confirmar sua identidade e proteger seus dados.
      </p>

      <h2>9. Segurança</h2>
      <p>
        O projeto utiliza controles de acesso no banco, autenticação e conexão HTTPS. Nenhum sistema conectado à
        internet pode garantir segurança absoluta; se suspeitar de acesso indevido à conta, entre em contato pelo
        e-mail informado e altere sua senha.
      </p>

      <h2>10. Alterações nesta política</h2>
      <p>
        Esta política pode ser atualizada para refletir mudanças no serviço ou nas exigências legais. A data no início
        da página indica a revisão mais recente.
      </p>
    </article>
  );
}
