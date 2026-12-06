import Shell from "../_ui/Shell";
import OrganizerForm from "../_ui/forms/OrganizerForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Become an organiser · EUNOIA 2nd edition",
  description: "Apply to organise EUNOIA 2nd edition with Skill&Tell at ENSIA on 12 December 2026.",
  path: "/register/eunoia-2nd/organizer",
});

export default function OrganizerPage() {
  return (
    <Shell tabs="forms" activeTab="crew">
      <OrganizerForm />
    </Shell>
  );
}
