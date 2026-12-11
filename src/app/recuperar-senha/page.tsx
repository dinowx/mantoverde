import { requestPasswordReset } from "@/features/auth/actions";
export const metadata = { title: "Recuperar senha" };
export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="font-display text-4xl font-extrabold">Recuperar senha</h1>
      {sp.ok && <p role="status" className="mt-4 rounded bg-brand/20 p-3 text-sm text-brand-soft">{sp.ok}</p>}
      {sp.erro && <p role="alert" className="mt-4 rounded bg-red-500/15 p-3 text-sm text-red-300">{sp.erro}</p>}
      <form action={requestPasswordReset} className="mt-6 space-y-4">
        <label className="block text-sm text-muted">E-mail<input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-3" /></label>
        <button className="w-full rounded-md bg-brand py-3 font-semibold text-void hover:bg-brand-soft">Enviar link</button>
      </form>
    </div>
  );
}
