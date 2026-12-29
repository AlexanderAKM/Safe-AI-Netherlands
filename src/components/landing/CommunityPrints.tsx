import ClientMessages from "@/i18n/ClientMessages";

import CommunityPrintsClient from "./CommunityPrintsClient";

/* The strip of event photographs (CommunityPrintsClient), with the words it
   reads: its label, its two buttons and the photographs' alt text. It
   brings its own messages rather than asking the page to know which ones it
   needs. */
export default function CommunityPrints() {
  return (
    <ClientMessages namespaces={["home.communityPrints"]}>
      <CommunityPrintsClient />
    </ClientMessages>
  );
}
