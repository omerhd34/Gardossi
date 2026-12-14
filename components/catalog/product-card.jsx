"use client";

import Link from "next/link";
import { ProductFavoriteButton } from "@/components/favorites/product-favorite-button";
import { OverlaySurface } from "@/components/ui/overlay-surface";
import { ProductImagePicture } from "@/components/ui/product-image-picture";
import { useLocale } from "@/contexts/locale-provider";
import {
 formatProductPrice,
 getPrimaryImageUrl,
 getPrimaryProductImage,
 getProductCardBottomLabel,
 getProductDisplayPrice,
} from "@/lib/product-utils";
import { navPressClass, productCardKalifClass } from "@/lib/layout/shared-styles";
import { catalogProductCardClass } from "@/lib/layout/product-styles";
import { cn } from "@/lib/utils";

function SaleHangTag({ label, isLarge, hasPrice }) {
 return (
  <span
   className={cn(
    "relative flex origin-[82%_0.3125rem] -rotate-3",
    "animate-[sale-tag-swing_2.8s_ease-in-out_infinite] motion-reduce:animate-none!",
    "-mr-2 lg:-mr-2.5 ultra:-mr-3.5 tv:-mr-4",
    hasPrice ? "mt-5 lg:mt-6 ultra:mt-8 tv:mt-10" : "mt-1"
   )}
  >
   {hasPrice ? (
    <svg
     viewBox="0 0 10 40"
     preserveAspectRatio="none"
     className="absolute bottom-[calc(100%-0.3125rem)] left-[82%] h-7 w-2.5 -translate-x-1/2 overflow-visible drop-shadow-[0_1px_1px_rgb(0_0_0/40%)] lg:h-8 ultra:h-10 ultra:w-3 tv:h-12 tv:w-3.5"
     aria-hidden
    >
     <path
      d="M5 1 C 0.5 11, 0.5 29, 5 39 C 9.5 29, 9.5 11, 5 1 Z"
      fill="none"
      stroke="#d8bb88"
      strokeWidth="2"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
     />
     <path
      d="M5 1 C 0.5 11, 0.5 29, 5 39 C 9.5 29, 9.5 11, 5 1 Z"
      fill="none"
      stroke="#9a7743"
      strokeWidth="2"
      strokeDasharray="1.2 2.2"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
     />
    </svg>
   ) : null}
   <span
    className={cn(
     "relative rounded-[0.65rem] border border-[#f4b4b4]/55 ultra:rounded-xl tv:rounded-2xl bg-linear-to-b from-[#cf2a32] to-[#931821] flex items-center justify-center text-center leading-none font-bold uppercase tracking-wide text-white",
     "shadow-[0_6px_16px_rgb(0_0_0/28%),inset_0_1px_0_rgb(255_255_255/25%)]",
     isLarge
      ? "px-2.5 py-2 text-[0.65rem] lg:px-3 lg:py-2.5 lg:text-xs ultra:px-4 ultra:py-3 ultra:text-base tv:px-5 tv:py-3.5 tv:text-lg"
      : "px-2 py-1.5 text-[0.55rem] lg:px-2.5 lg:py-2 lg:text-[0.65rem] ultra:px-3.5 ultra:py-2.5 ultra:text-xs tv:px-4 tv:py-3 tv:text-sm"
    )}
   >
    <span
     className="pointer-events-none absolute inset-[1.5px] rounded-[0.55rem] border border-[#ffd2d2]/70 ultra:inset-0.5 ultra:rounded-[0.6rem] tv:inset-0.75 tv:rounded-[0.8rem]"
     aria-hidden
    />
    <span
     className="absolute top-0.75 left-[82%] size-1 -translate-x-1/2 rounded-full bg-black/55 ring-1 ring-[#c9b48a] shadow-[inset_0_1px_1px_rgb(0_0_0/50%)]"
     aria-hidden
    />
    {label}
   </span>
  </span>
 );
}

export function ProductCard({
 product,
 className,
 priority = false,
 variant = "default",
 showFavoriteButton = false,
 omitCategoryInLabel = false,
}) {
 const { locale, t } = useLocale();
 const primaryImage = getPrimaryProductImage(product);
 const imageUrl = getPrimaryImageUrl(product);
 const isCatalog = variant === "catalog";
 const isFeatured = variant === "featured";
 const bottomLabel = getProductCardBottomLabel(product, locale, {
  omitCategory: omitCategoryInLabel,
 });
 const displayPrice = getProductDisplayPrice(product);
 const priceLabel = formatProductPrice(displayPrice, locale);
 const isOnSale = Boolean(product.isOnSale);
 const badgeClassName = cn(
  "inline-flex scale-100 rounded-full font-medium transition-[scale] duration-200 ease-out active:duration-75 hover:scale-[1.08] motion-reduce:duration-150",
  isCatalog
   ? "px-3 py-1.5 text-xs lg:px-4 lg:py-2 lg:text-sm ultra:px-6 ultra:py-3 ultra:text-lg tv:px-7 tv:py-3.5 tv:text-xl"
   : "px-2.5 py-1 text-[0.65rem] lg:px-3 lg:py-1.5 lg:text-xs ultra:px-4 ultra:py-2 ultra:text-sm tv:px-5 tv:py-2.5 tv:text-base"
 );

 return (
  <article className={cn("group/card", className)}>
   <div
    className={cn(
     productCardKalifClass,
     "group/card relative",
     isCatalog
      ? cn(
       "product-card-kalif--catalog aspect-5/4 rounded-3xl ultra:rounded-[1.75rem] tv:rounded-[2rem]",
       catalogProductCardClass
      )
      : isFeatured
       ? "aspect-5/4 sm:aspect-3/2 ultra:rounded-[1.5rem] tv:rounded-[1.75rem]"
       : "aspect-4/5"
    )}
   >
    <Link
     href={`/urunler/${product.slug}`}
     className={cn("absolute inset-0 block cursor-pointer", navPressClass)}
    >
     {imageUrl && primaryImage ? (
      <ProductImagePicture
       image={primaryImage}
       alt={primaryImage.alt ?? product.name}
       sizes={
        isCatalog
         ? "(max-width: 640px) 100vw, (max-width: 1440px) 50vw, 1600px"
         : isFeatured
          ? "(max-width: 640px) 100vw, (max-width: 1440px) 50vw, 1400px"
          : "(max-width: 768px) 50vw, 25vw"
       }
       quality={75}
       className="size-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
       priority={priority}
      />
     ) : (
      <div className="absolute inset-0 bg-cream/70" aria-hidden />
     )}

     <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/15" />

     {priceLabel || isOnSale ? (
      <div
       className={cn(
        "absolute top-3 right-3 z-10 flex flex-col items-end",
        "lg:top-4 lg:right-4 ultra:top-5 ultra:right-5 tv:top-6 tv:right-6"
       )}
      >
       {priceLabel ? (
        <OverlaySurface
         className={cn(badgeClassName, "w-fit shrink-0 origin-top-right")}
        >
         {priceLabel}
        </OverlaySurface>
       ) : null}
       {isOnSale ? (
        <SaleHangTag
         label={t("product.onSale")}
         isLarge={isCatalog}
         hasPrice={Boolean(priceLabel)}
        />
       ) : null}
      </div>
     ) : null}

     <div
      className={cn(
       "absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-2",
       "lg:inset-x-4 lg:bottom-4 ultra:inset-x-5 ultra:bottom-5 ultra:gap-3 tv:inset-x-6 tv:bottom-6 tv:gap-4"
      )}
     >
      <OverlaySurface
       className={cn(
        badgeClassName,
        "w-fit max-w-full min-w-0 origin-bottom-left text-left leading-snug line-clamp-2"
       )}
      >
       {bottomLabel}
      </OverlaySurface>
     </div>
    </Link>

    {showFavoriteButton ? (
     <ProductFavoriteButton
      product={product}
      className={cn(
       "absolute top-3 left-3 z-20 lg:top-4 lg:left-4 ultra:top-5 ultra:left-5 tv:top-6 tv:left-6",
       (isCatalog || isFeatured) &&
       "size-10 sm:size-9 [&_svg]:size-5.5 sm:[&_svg]:size-5 lg:size-11 lg:[&_svg]:size-6 ultra:size-12 ultra:[&_svg]:size-6.5 tv:size-14 tv:[&_svg]:size-7"
      )}
     />
    ) : null}
   </div>
  </article>
 );
}
