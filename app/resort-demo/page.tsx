import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import ResortDemo from "@/components/resort-demo/ResortDemo";
import "./resort-demo.css";

const displayFont = Playfair_Display({
  variable: "--resort-font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const bodyFont = Poppins({
  variable: "--resort-font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Shree Shyam Resort | Chandlai, Tonk, Rajasthan",
  description:
    "Discover Shree Shyam Resort in Chandlai, Tonk — a heritage-inspired lakeside retreat for serene stays, destination weddings and memorable celebrations.",
};

export default function ResortDemoPage() {
  return (
    <div className={`${displayFont.variable} ${bodyFont.variable}`}>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
        precedence="default"
      />
      <ResortDemo />
    </div>
  );
}
