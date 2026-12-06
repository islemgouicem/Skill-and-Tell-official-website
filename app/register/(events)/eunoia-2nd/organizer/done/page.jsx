import Shell from "../../_ui/Shell";
import { FormPage, Sealed } from "../../_ui/forms/kit";
import { BASE } from "../../_ui/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: "Organiser application received · EUNOIA 2nd edition", description: "Your EUNOIA organiser application is in.", path: "/register/eunoia-2nd/organizer/done" }),
  robots: { index: false },
};

export default function OrganizerDone() {
  return (
    <Shell tabs="forms" activeTab="crew">
      <FormPage
        kicker="application received"
        title="WELCOME ABOARD"
        rose={[8, 9, 10, 11, 12, 13]}
        done={
          <Sealed
            title="THANK YOU!"
            backHref={`${BASE}#top`}
            lines={["We read every application and will email you with next steps."]}
          />
        }
      />
    </Shell>
  );
}
