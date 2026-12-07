import type { Metadata } from "next";
import IncomeDeclarationForm from "@/components/IncomeDeclarationForm";

export const metadata: Metadata = {
  title: "आय का घोषणा-पत्र | Shree Shyam e-Mitra",
  description:
    "Fill the income declaration application and affidavit online, then print the completed Hindi form.",
};

export default function IncomeDeclarationPage() {
  return <IncomeDeclarationForm />;
}
