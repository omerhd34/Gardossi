import {
 StatusActionLink,
 StatusPage,
} from "@/components/status/status-page";
import { ArrowRightIcon, ViewModule } from "@/lib/icons";
import { createStatusMetadata } from "@/lib/i18n/page-metadata";
import { getServerDictionary } from "@/lib/i18n/server";

export const generateMetadata = createStatusMetadata("notFound");

export default async function NotFoundPage() {
 const { dictionary } = await getServerDictionary();
 const copy = dictionary.status.notFound;

 return (
  <StatusPage code={copy.code} title={copy.title} description={copy.description}>
   <StatusActionLink href="/urunler">
    <ViewModule className="size-4 shrink-0" aria-hidden="true" />
    {copy.browseProducts}
   </StatusActionLink>
   <StatusActionLink href="/" primary>
    {copy.goHome}
    <ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
   </StatusActionLink>
  </StatusPage>
 );
}
