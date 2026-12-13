import {
 StatusActionLink,
 StatusPage,
} from "@/components/status/status-page";
import { ArrowLeftIcon, ArrowRightIcon } from "@/lib/icons";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getLocale } from "@/lib/i18n/server";

export default async function UrunNotFound() {
 const locale = await getLocale();
 const dictionary = getDictionary(locale);
 const { product: productCopy } = dictionary;

 return (
  <StatusPage
   code="404"
   title={productCopy.notFound}
   description={productCopy.notFoundDescription}
  >
   <StatusActionLink href="/urunler" primary>
    <ArrowLeftIcon className="size-4 shrink-0" aria-hidden="true" />
    {productCopy.backToAllProducts}
   </StatusActionLink>
   <StatusActionLink href="/">
    {dictionary.status.notFound.goHome}
    <ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
   </StatusActionLink>
  </StatusPage>
 );
}
