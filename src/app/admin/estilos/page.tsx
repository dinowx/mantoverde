import { StylePlayground } from "@/components/admin/StylePlayground";
import { requireRole } from "@/lib/auth/permissions";

export const metadata = { title: "Estúdio de estilos", robots: { index: false } };

export default async function Page() {
  await requireRole(["admin"]);
  return <StylePlayground />;
}
