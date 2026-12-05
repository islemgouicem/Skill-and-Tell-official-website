import Shell from "../../_ui/Shell";
import { FormPage, Sealed } from "../../_ui/forms/kit";
import { BASE, EVENT } from "../../_ui/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: "See you there · EUNOIA 2nd edition", description: "Your EUNOIA visitor registration is in.", path: "/register/eunoia-2nd/visit/done" }),
  robots: { index: false },
};

export default function VisitDone() {
  return (
    <Shell tabs="forms" activeTab="visit">
      <FormPage
        kicker="registration received"
        title="SEE YOU THERE"
        rose={[8, 9, 10, 11, 12]}
        done={
          <Sealed
            title="WELCOME, GUEST!"
            backHref={`${BASE}#top`}
            lines={[`${EVENT.date}, ${EVENT.venue}, from ${EVENT.doors}.`, "Bring your student ID: we use it to check you in."]}
          />
        }
      />
    </Shell>
  );
}
