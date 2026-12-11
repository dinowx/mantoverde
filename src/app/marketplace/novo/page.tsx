import { ListingForm } from "@/components/marketplace/ListingForm";
import { createListing } from "@/features/marketplace/actions";
export const metadata = { title: "Novo anúncio" };
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  return <ListingForm action={createListing} erro={(await searchParams).erro} />;
}
