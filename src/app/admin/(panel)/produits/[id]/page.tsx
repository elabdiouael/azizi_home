import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db, schema } from "@/db";
import { PageHeader, abtnGhost } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: PageProps<"/admin/produits/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.query.products.findFirst({ where: eq(schema.products.id, Number(id)) }),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
  ]);
  if (!product) notFound();
  return (
    <>
      <Link href="/admin/produits" className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone hover:text-ink">
        <ArrowLeft className="size-4" /> Produits
      </Link>
      <PageHeader
        title={product.name}
        actions={
          <Link href={`/produit/${product.slug}`} target="_blank" className={abtnGhost}>
            <ExternalLink className="size-4" /> Voir en boutique
          </Link>
        }
      />
      <ProductForm product={product} categories={categories} />
    </>
  );
}
