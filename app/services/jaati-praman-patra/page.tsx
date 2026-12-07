import type { Metadata } from "next";
import CasteCertificateForm from "@/components/CasteCertificateForm";

export const metadata: Metadata = {
  title: "जाति प्रमाण पत्र | Shree Shyam e-Mitra",
  description:
    "Fill the general-category caste certificate application and affidavit online, then print the completed Hindi form.",
};

export default function CasteCertificatePage() {
  return <CasteCertificateForm />;
}
