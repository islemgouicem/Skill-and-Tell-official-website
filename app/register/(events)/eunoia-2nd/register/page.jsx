import Shell from "../_ui/Shell";
import ParticipantForm from "../_ui/forms/ParticipantForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Join the Ideathon · EUNOIA 2nd edition",
  description: "Register your team of 4 for the EUNOIA Ideathon on 12 December 2026: pick Off the Grid (no computers, no phones) or Open Canvas.",
  path: "/register/eunoia-2nd/register",
});

export default function RegisterPage() {
  return (
    <Shell tabs="forms" activeTab="ideathon">
      <ParticipantForm />
    </Shell>
  );
}
