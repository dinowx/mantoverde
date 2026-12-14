import Link from "next/link";
import { AuthForm } from "@/components/ui/AuthForm";
import { signIn } from "@/features/auth/actions";
export const metadata = { title: "Entrar" };
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; next?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <AuthForm title="Entrar" action={signIn} cta="Entrar" erro={sp.erro} ok={sp.ok}
        nextPath={sp.next && /^\/camisa\/[a-z0-9-]+$/.test(sp.next) ? sp.next : undefined} />
      <p className="-mt-10 pb-16 text-center text-sm"><Link href="/recuperar-senha" className="text-accent hover:underline">Esqueci a senha</Link></p>
    </>
  );
}
