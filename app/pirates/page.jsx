import PiratesView from "./PiratesView";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Skill&Tell Pirates: Join the Crew",
  description: "Skill&Tell Pirates forms crews of students who compete in CTFs, hackathons, datathons and more organised by other clubs. Apply in 4 minutes: 100% guaranteed participation.",
  path: "/pirates",
  keywords: ["Skill&Tell Pirates", "student competition team Algeria", "CTF team ENSIA", "hackathon team"],
});

export default function PiratesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Pirates", path: "/pirates" }])} />
      <PiratesView />
    </>
  );
}
