import { notFound, redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";
import { ListingForm } from "@/components/marketplace/ListingForm";
import { updateListing } from "@/features/marketplace/actions";
export const metadata = { title: "Editar anúncio" };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { id } = await params;
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar");
  const { data: l } = await sb.from("listings").select("*").eq("id", id).eq("seller_id", user.id).maybeSingle();
  if (!l) notFound();
  return <ListingForm action={updateListing} d={l} withPhotos={false} erro={(await searchParams).erro} />;
}
