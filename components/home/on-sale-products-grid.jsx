"use client";

import { ProductCard } from "@/components/catalog/product-card";
import {
 HomeShowcaseSlide,
 HomeShowcaseSlider,
} from "@/components/home/home-showcase-slider";
import { useLocale } from "@/contexts/locale-provider";

export function OnSaleProductsGrid({ products = [] }) {
 const { t } = useLocale();

 return (
  <div data-nosnippet>
   <HomeShowcaseSlider
    id="kampanyali-urunler"
    title={t("home.onSaleTitle")}
    description={t("home.onSaleDescription")}
    action={{ href: "/kampanya", label: t("home.onSaleAction") }}
    itemCount={products.length}
    slidesPerView={2}
   >
    {products.map((product) => (
     <HomeShowcaseSlide key={product.id}>
      <ProductCard
       product={product}
       variant="featured"
       showFavoriteButton
      />
     </HomeShowcaseSlide>
    ))}
   </HomeShowcaseSlider>
  </div>
 );
}
