import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Quick Services & Document Portals | Shree Shyam",
  description: "Quick access to official document and government service portals.",
};

const services = [
  {
    title: "GST Portal",
    description: "Access GST registration, returns, payments and taxpayer services.",
    icon: "🧾",
    href: "https://www.gst.gov.in/",
  },
  {
    title: "Aadhaar Download",
    description: "Download your Aadhaar card from the UIDAI portal.",
    icon: "🪪",
    href: "https://myaadhaar.uidai.gov.in/genricDownloadAadhaar/en",
  },
  {
    title: "Instant E-PAN Download",
    description: "Apply for or download your Instant E-PAN.",
    icon: "💳",
    href: "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/instant-e-pan",
  },
  {
    title: "Driving Licence / Sarathi",
    description: "Access driving licence services through Parivahan Sarathi.",
    icon: "🚘",
    href: "https://sarathi.parivahan.gov.in/sarathiservice/stateSelectBean.do",
  },
  {
    title: "Voter ID Portal",
    description: "Visit the Election Commission of India voter services portal.",
    icon: "🗳️",
    href: "https://voters.eci.gov.in/",
  },
  {
    title: "Udyam Registration",
    description: "Register your enterprise through the official Udyam portal.",
    icon: "🏢",
    href: "https://udyamregistration.gov.in/",
  },
  {
    title: "Airtel Retailer Portal",
    description: "Access the Airtel Payments Bank retailer portal.",
    icon: "📲",
    href: "https://portal.airtelpayments.bank.in/RetailerPortal/",
  },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 text-center sm:mb-14">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
            e-Mitra Service Desk
          </span>
          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            Shree Shyam Quick Services &amp; Document Portals
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Open a trusted government portal below to access document and citizen services.
          </p>
        </header>

        <section aria-label="Online fillable forms" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/services/aaya-praman-patra"
            className="group flex flex-col items-start justify-between gap-5 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md sm:flex-row sm:items-center sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-800 text-white">
                <FileText aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Online form + print</span>
                <h2 className="mt-1 text-xl font-bold text-slate-950">आय का घोषणा-पत्र भरें</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Enter applicant, family income, affidavit and witness details, then print the Hindi form.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-blue-900">
              Open form <span aria-hidden="true">→</span>
            </span>
          </Link>
          <Link
            href="/services/mool-niwas"
            className="group flex flex-col items-start justify-between gap-5 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md sm:flex-row sm:items-center sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <FileText aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Online form + print</span>
                <h2 className="mt-1 text-xl font-bold text-slate-950">मूल निवास प्रमाण पत्र भरें</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Fill the domicile application, choose evidence, and prepare the applicable affidavit.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-emerald-800">
              Open form <span aria-hidden="true">→</span>
            </span>
          </Link>
          <Link
            href="/services/jaati-praman-patra"
            className="group flex flex-col items-start justify-between gap-5 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-6 shadow-sm transition hover:border-amber-300 hover:shadow-md sm:flex-row sm:items-center sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white">
                <FileText aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Online form + print</span>
                <h2 className="mt-1 text-xl font-bold text-slate-950">जाति प्रमाण पत्र भरें</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Fill the general-category caste application, witness details, and affidavit.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-amber-800">
              Open form <span aria-hidden="true">→</span>
            </span>
          </Link>
        </section>

        <section
          aria-label="Available service portals"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {services.map((service) => (
            <a
              key={service.title}
              href={service.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-60 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              <span
                aria-hidden="true"
                className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-3xl transition-colors group-hover:bg-blue-100"
              >
                {service.icon}
              </span>
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-700">
                {service.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                {service.description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
                Open official portal
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </a>
          ))}
        </section>

        <p className="mt-8 text-center text-xs leading-5 text-slate-500">
          You will be redirected to the selected government portal in a new tab.
        </p>
      </div>
    </main>
  );
}
