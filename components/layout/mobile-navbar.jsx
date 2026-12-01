"use client";

import { usePathname } from "next/navigation";
import { Menu, Search } from "@/lib/icons";
import {
 BrandLogoLink,
 brandLogoMobileNavHomeWrapperClass,
 brandLogoMobileNavLinkClass,
 brandLogoMobileNavWrapperClass,
} from "@/components/layout/brand-logo";
import { HeaderSearchForm } from "@/components/layout/header-search-form";
import { useTranslations } from "@/contexts/locale-provider";
import {
 headerIconBtnClass,
 headerPillCircleClass,
 pillCircleIconActiveClass,
} from "@/lib/layout/header-styles";
import { containerPremiumClass } from "@/lib/layout/shared-styles";
import { cn } from "@/lib/utils";

const compactIconClass = "size-[var(--glass-mobile-icon-size)] text-white/96";
const compactBtnClass = cn(
 headerPillCircleClass,
 headerIconBtnClass,
 "size-[var(--glass-mobile-btn-size)] shrink-0 cursor-pointer p-0 text-white/96 hover:opacity-100"
);

export function MobileNavbar({
 searchOpen,
 onSearchToggle,
 onMenuOpen,
 searchQuery,
 onSearchQueryChange,
 onSearchSubmit,
 onSearchClear,
}) {
 const pathname = usePathname();
 const isHome = pathname === "/";
 const { t } = useTranslations();

 const searchButton = (
  <button
   type="button"
   onClick={onSearchToggle}
   className={cn(compactBtnClass, searchOpen && pillCircleIconActiveClass)}
   aria-label={t("common.search")}
   aria-expanded={searchOpen}
  >
   <Search className={compactIconClass} aria-hidden />
  </button>
 );

 const menuButton = (
  <button
   type="button"
   onClick={onMenuOpen}
   className={compactBtnClass}
   aria-label={t("nav.openMenu")}
  >
   <Menu className={compactIconClass} aria-hidden />
  </button>
 );

 return (
  <div className={containerPremiumClass} aria-label={t("nav.mobileMenu")}>
   <div
    className={cn(
     "mobile-nav-bar__row flex items-center justify-between gap-3 py-3.5 md:mobile-layout:gap-4 md:mobile-layout:py-4 lg:min-h-24 lg:gap-6 lg:py-3.5"
    )}
   >
    <div
     className={cn(
      "mobile-nav-bar__logo flex min-h-0 shrink-0 items-center",
      isHome ? brandLogoMobileNavHomeWrapperClass : brandLogoMobileNavWrapperClass
     )}
    >
     <BrandLogoLink fitNav className={brandLogoMobileNavLinkClass} />
    </div>

    <div className="mobile-nav-bar__actions flex shrink-0 flex-nowrap items-center gap-1.5 md:mobile-layout:gap-2 lg:gap-2.5">
     <span className="inline-flex items-center lg:hidden">{searchButton}</span>
     <div className="hidden items-center lg:flex">
      <HeaderSearchForm
       query={searchQuery}
       onQueryChange={onSearchQueryChange}
       onSubmit={onSearchSubmit}
       onClear={onSearchClear}
       compact
      />
     </div>
     {menuButton}
    </div>
   </div>
  </div>
 );
}