import Shell from "../_ui/Shell";
import VisitorForm from "../_ui/forms/VisitorForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Visit · EUNOIA 2nd edition",
  description: "Register as a visitor for EUNOIA on 12 December 2026: the Cultural Village, activities and state-approved trainings.",
  path: "/register/eunoia-2nd/visit",
});

export default function VisitPage() {
  return (
    <Shell tabs="forms" activeTab="visit">
      <VisitorForm />
    </Shell>
  );
}
