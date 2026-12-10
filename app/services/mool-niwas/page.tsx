import type { Metadata } from "next";
import MoolNiwasForm from "@/components/MoolNiwasForm";

export const metadata: Metadata = {
  title: "मूल निवास प्रमाण पत्र | Shree Shyam e-Mitra",
  description:
    "Fill the Rajasthan domicile certificate application online and print the application and applicable affidavit.",
};

export default function MoolNiwasPage() {
  return <MoolNiwasForm />;
}
