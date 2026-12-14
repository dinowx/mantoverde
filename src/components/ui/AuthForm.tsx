const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-3 outline-none focus:border-accent";
export function AuthForm({ title, action, cta, erro, ok, nextPath }: { title: string; action: (fd: FormData) => Promise<void>; cta: string; erro?: string; ok?: string; nextPath?: string }) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="font-display text-4xl font-extrabold">{title}</h1>
      {erro && <p role="alert" className="mt-4 rounded bg-red-500/15 p-3 text-sm text-red-300">{erro}</p>}
      {ok && <p role="status" className="mt-4 rounded bg-brand/20 p-3 text-sm text-brand-soft">{ok}</p>}
      <form action={action} className="mt-6 space-y-4">
        {nextPath && <input type="hidden" name="next" value={nextPath} />}
        <label className="block text-sm text-muted">E-mail<input name="email" type="email" required autoComplete="email" className={f} /></label>
        <label className="block text-sm text-muted">Senha<input name="password" type="password" required minLength={8} autoComplete="current-password" className={f} /></label>
        <button className="w-full rounded-md bg-brand py-3 font-semibold text-void hover:bg-brand-soft">{cta}</button>
      </form>
    </div>
  );
}
