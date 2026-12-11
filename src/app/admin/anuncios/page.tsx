import Link from "next/link";
import { requireRole } from "@/lib/auth/permissions";
import { setListingStatus } from "@/features/admin/actions";
export default async function Page() {
  const { sb } = await requireRole(["admin", "moderator"]);
  const { data } = await sb.from("listings").select("id,title,status,authenticity,price,profiles(username)").order("created_at", { ascending: false }).limit(100);
  const B = ({ id, st, l }: { id: string; st: string; l: string }) => <form action={setListingStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={st} /><button className="rounded border border-white/20 px-2 py-1 text-xs hover:border-accent">{l}</button></form>;
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Anúncios</h1>
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 p-3">
            <Link href={`/marketplace/${l.id}`} className="flex-1 hover:text-accent">{l.title} <span className="text-xs text-muted">· {l.authenticity} · @{(l as unknown as { profiles: { username: string } | null }).profiles?.username} · {l.status}</span></Link>
            <B id={l.id} st="active" l="Aprovar" /><B id={l.id} st="rejected" l="Rejeitar" /><B id={l.id} st="removed" l="Remover" />
          </li>))}
      </ul>
    </>
  );
}
