import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ServicesDirectory from "@/components/ServicesDirectory";

export const metadata: Metadata = {
  title: "Quick Services & Document Portals | Shree Shyam",
  description: "Quick access to official document and government service portals.",
};

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <ServicesDirectory />
      <SiteFooter />
    </div>
  );
}
