"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Search, X } from "lucide-react";

const fillableForms = [
  {
    title: "आय का घोषणा-पत्र भरें",
    searchText: "income declaration affidavit applicant family income आय का घोषणा-पत्र",
    description: "Enter applicant, family income, affidavit and witness details, then print the Hindi form.",
    href: "/services/aaya-praman-patra",
    accent: "blue",
  },
  {
    title: "मूल निवास प्रमाण पत्र भरें",
    searchText: "domicile residence mool niwas मूल निवास प्रमाण पत्र",
    description: "Fill the domicile application, choose evidence, and prepare the applicable affidavit.",
    href: "/services/mool-niwas",
    accent: "emerald",
  },
  {
    title: "जाति प्रमाण पत्र भरें",
    searchText: "caste certificate jaati praman patra जाति प्रमाण पत्र",
    description: "Fill the general-category caste application, witness details, and affidavit.",
    href: "/services/jaati-praman-patra",
    accent: "amber",
  },
] as const;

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
] as const;

const accentStyles = {
  blue: {
    card: "border-blue-200 bg-gradient-to-r from-blue-50 to-white hover:border-blue-300",
    icon: "bg-blue-800",
    label: "text-blue-700",
    button: "bg-blue-800 hover:bg-blue-900",
  },
  emerald: {
    card: "border-emerald-200 bg-gradient-to-r from-emerald-50 to-white hover:border-emerald-300",
    icon: "bg-emerald-700",
    label: "text-emerald-700",
    button: "bg-emerald-700 hover:bg-emerald-800",
  },
  amber: {
    card: "border-amber-200 bg-gradient-to-r from-amber-50 to-white hover:border-amber-300",
    icon: "bg-amber-700",
    label: "text-amber-700",
    button: "bg-amber-700 hover:bg-amber-800",
  },
};

export default function ServicesDirectory() {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredForms = useMemo(
    () =>
      fillableForms.filter((form) =>
        `${form.title} ${form.searchText} ${form.description}`.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const filteredServices = useMemo(
    () =>
      services.filter((service) =>
        `${service.title} ${service.description}`.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const totalResults = filteredForms.length + filteredServices.length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center sm:mb-10">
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

        <div className="mx-auto mb-8 max-w-2xl">
          <label htmlFor="services-search" className="sr-only">
            Search services
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            />
            <input
              id="services-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Aadhaar, GST, PAN, certificate..."
              className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Clear search"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            )}
          </div>
          {normalizedQuery && (
            <p className="mt-3 text-center text-sm text-slate-500" aria-live="polite">
              {totalResults} {totalResults === 1 ? "service" : "services"} found
            </p>
          )}
        </div>

        {filteredForms.length > 0 && (
          <section aria-label="Online fillable forms" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredForms.map((form) => {
              const styles = accentStyles[form.accent];
              return (
                <Link
                  key={form.href}
                  href={form.href}
                  className={`group flex flex-col items-start justify-between gap-5 rounded-2xl border p-6 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:p-7 ${styles.card}`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${styles.icon}`}>
                      <FileText aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <div>
                      <span className={`text-xs font-bold uppercase tracking-wider ${styles.label}`}>Online form + print</span>
                      <h2 className="mt-1 text-xl font-bold text-slate-950">{form.title}</h2>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{form.description}</p>
                    </div>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition ${styles.button}`}>
                    Open form <span aria-hidden="true">→</span>
                  </span>
                </Link>
              );
            })}
          </section>
        )}

        {filteredServices.length > 0 && (
          <section
            aria-label="Available service portals"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredServices.map((service) => (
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
        )}

        {totalResults === 0 && (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-lg font-bold text-slate-900">No matching services found</p>
            <p className="mt-2 text-sm text-slate-600">Try GST, Aadhaar, PAN, licence or certificate.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-5 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Show all services
            </button>
          </section>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-slate-500">
          You will be redirected to the selected government portal in a new tab.
        </p>
      </div>
    </main>
  );
}
