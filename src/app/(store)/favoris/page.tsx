import { WishlistView } from "@/components/store/wishlist-view";
import { getDict } from "@/lib/lang";

export const metadata = { title: "Favoris", robots: { index: false } };

export default async function WishlistPage() {
  const { dict } = await getDict();
  return (
    <div className="container-x pb-10 pt-12 md:pt-16">
      <h1 className="mb-10 font-display text-5xl font-medium md:text-6xl">{dict.wishlist}</h1>
      <WishlistView />
    </div>
  );
}
