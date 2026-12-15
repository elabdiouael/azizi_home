import { getCategoriesWithCounts } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/category-manager";

export default async function CategoriesPage() {
  const rows = await getCategoriesWithCounts();
  return (
    <>
      <PageHeader title="Catégories" subtitle="Organisez votre catalogue par pièce ou par type de produit." />
      <CategoryManager rows={rows} />
    </>
  );
}
