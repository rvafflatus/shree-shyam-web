import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import TravelDemo from "@/components/travel-demo/TravelDemo";
import "./travel-demo.css";

const displayFont = Playfair_Display({
  variable: "--travel-font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const bodyFont = Poppins({
  variable: "--travel-font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Shree Shyam's Travel | Tours, Cabs & Holiday Packages",
  description:
    "Discover memorable journeys with Shree Shyam's Travel. Curated India holiday packages, cabs and tempo travellers from Tonk and Jaipur.",
};

export default function TravelDemoPage() {
  return (
    <div className={`${displayFont.variable} ${bodyFont.variable}`}>
      <TravelDemo />
    </div>
  );
}
