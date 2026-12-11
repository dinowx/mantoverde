import { AuthForm } from "@/components/ui/AuthForm";
import { signUp } from "@/features/auth/actions";
export const metadata = { title: "Criar conta" };
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return <AuthForm title="Criar conta" action={signUp} cta="Cadastrar" erro={sp.erro} />;
}
