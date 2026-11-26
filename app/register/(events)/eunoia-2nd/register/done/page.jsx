import Shell from "../../_ui/Shell";
import { FormPage, Sealed } from "../../_ui/forms/kit";
import { BASE, EVENT, TRACKS } from "../../_ui/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: "You're in · EUNOIA 2nd edition", description: "Your EUNOIA 2nd edition registration is in.", path: "/register/eunoia-2nd/register/done" }),
  robots: { index: false },
};

export default async function RegisterDone({ searchParams }) {
  const { track, ref } = await searchParams;
  const t = TRACKS[typeof track === "string" ? track : ""] ?? TRACKS.ideathon;
  const reference = typeof ref === "string" && /^[A-Z]{3,4}-[A-F0-9]{6}$/.test(ref) ? ref : null;
  return (
    <Shell tabs="forms" activeTab={t.id}>
      <FormPage
        kicker="registration received"
        title="YOU'RE IN"
        rose={[7, 8]}
        done={
          <Sealed
            title={t.team ? "SEE YOU, TEAM!" : "SEE YOU THERE!"}
            reference={reference}
            backHref={`${BASE}#top`}
            lines={[`${t.title}, ${EVENT.date} at ${EVENT.place}.`, "We will confirm by email. Check your spam folder too."]}
          />
        }
      />
    </Shell>
  );
}
