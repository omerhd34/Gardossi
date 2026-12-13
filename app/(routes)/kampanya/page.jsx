import Link from "next/link";
import { ProductCard } from "@/components/catalog/product-card";
import { getServerDictionary } from "@/lib/i18n/server";
import { t } from "@/lib/i18n/translate";
import {
 containerPremiumClass,
 headingDisplayClass,
 pageContentOffsetClass,
} from "@/lib/layout/shared-styles";
import { getOnSaleProducts } from "@/lib/queries/products";
import { buildSeoMetadataOutput } from "@/lib/site-metadata";
import { cn } from "@/lib/utils";

export const revalidate = 0;

export async function generateMetadata() {
 const { dictionary } = await getServerDictionary();
 const page = dictionary.pages.campaign;

 return buildSeoMetadataOutput({
  metaTitle: page.title,
  description: page.description,
  path: "/kampanya",
  keywords: dictionary.metadata.keywords,
 });
}

export default async function KampanyaPage() {
 const { dictionary } = await getServerDictionary();
 const products = await getOnSaleProducts();

 return (
  <div className={cn(containerPremiumClass, pageContentOffsetClass, "pb-12 md:pb-28")}>
   <div className="space-y-6 md:space-y-8">
    <div>
     <h1 className={cn(headingDisplayClass, "text-charcoal")}>
      {t(dictionary, "campaign.title")}
     </h1>
     <p className="text-muted-foreground mt-2 text-sm">
      {t(dictionary, "campaign.listing", { count: products.length })}
     </p>
    </div>

    {products.length > 0 ? (
     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:gap-6">
      {products.map((product, index) => (
       <ProductCard
        key={product.id}
        product={product}
        priority={index < 2}
        variant="catalog"
        showFavoriteButton
       />
      ))}
     </div>
    ) : (
     <div className="rounded-3xl border border-dashed border-charcoal/12 bg-cream/40 px-6 py-20 text-center">
      <p className="text-sm font-medium text-charcoal">{t(dictionary, "campaign.empty")}</p>
      <Link
       href="/urunler"
       className="mt-6 inline-flex rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-charcoal/90"
      >
       {t(dictionary, "campaign.browseProducts")}
      </Link>
     </div>
    )}
   </div>
  </div>
 );
}
