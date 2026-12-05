import Shell from "../../_ui/Shell";
import { FormPage, Sealed } from "../../_ui/forms/kit";
import { BASE, EVENT } from "../../_ui/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: "You're in · EUNOIA 2nd edition", description: "Your EUNOIA Ideathon registration is in.", path: "/register/eunoia-2nd/register/done" }),
  robots: { index: false },
};

export default function RegisterDone() {
  return (
    <Shell tabs="forms" activeTab="ideathon">
      <FormPage
        kicker="registration received"
        title="YOU'RE IN"
        rose={[7, 8]}
        done={
          <Sealed
            title="SEE YOU, TEAM!"
            backHref={`${BASE}#top`}
            lines={[
              `${EVENT.date}, ${EVENT.venue}.`,
              "We select the teams and confirm by email to the team leader. Check your spam folder too.",
            ]}
          />
        }
      />
    </Shell>
  );
}
