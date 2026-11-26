import Shell from "../_ui/Shell";
import ParticipantForm from "../_ui/forms/ParticipantForm";
import { TRACKS } from "../_ui/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Register · EUNOIA 2nd edition",
  description: "Register for EUNOIA 2nd edition at ENSIA on 12 December 2026: the Ideathon, the Business Challenge or the EUNOIA Run.",
  path: "/register/eunoia-2nd/register",
});

export default async function RegisterPage({ searchParams }) {
  const { track } = await searchParams;
  const initial = typeof track === "string" && TRACKS[track] ? track : "ideathon";
  return (
    <Shell tabs="forms" activeTab={initial}>
      <ParticipantForm key={initial} initialTrack={initial} />
    </Shell>
  );
}
