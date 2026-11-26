import "@/styles/eunoia-2nd.css";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "EUNOIA 2nd edition",
  description:
    "EUNOIA, 2nd edition: a day between technology & human nature at ENSIA on 12 December 2026. Cultural Village, an offline Ideathon, a Business Challenge, the EUNOIA Run and live music. By Skill&Tell.",
  path: "/register/eunoia-2nd",
  keywords: ["EUNOIA", "EUNOIA 2nd edition", "ideathon", "ENSIA", "Skill&Tell", "cultural village"],
});

export const viewport = {
  themeColor: "#a9bceb",
  colorScheme: "light",
};

export default function Eunoia2Layout({ children }) {
  return children;
}
