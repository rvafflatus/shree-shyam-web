import type { Metadata } from "next";
import ServicesDirectory from "@/components/ServicesDirectory";

export const metadata: Metadata = {
  title: "Quick Services & Document Portals | Shree Shyam",
  description: "Quick access to official document and government service portals.",
};

export default function ServicesPage() {
  return <ServicesDirectory />;
}
