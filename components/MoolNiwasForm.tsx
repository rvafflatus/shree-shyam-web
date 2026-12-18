"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import styles from "./MoolNiwasForm.module.css";

type Applicant = {
  aadhaar: string;
  bhamashah: string;
  name: string;
  parentName: string;
  address: string;
  parentNativePlace: string;
  parentOccupation: string;
  parentOccupationAddress: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  propertyDetails: string;
  voterList: string;
  rajasthanYears: string;
  mobile: string;
  femaleMarried: string;
  marriageDetails: string;
  husbandNative: string;
  livingWithHusband: string;
  applicationDate: string;
  applicationPlace: string;
  affidavitType: string;
  adultNativePlace: string;
  adultEducation: string;
  minorGuardianName: string;
  minorGuardianParentName: string;
  minorName: string;
  minorAge: string;
  minorBirthPlace: string;
  minorSchool: string;
  minorNativePlace: string;
  marriedName: string;
  marriedHusbandName: string;
  marriedAddress: string;
  marriedHusbandNativePlace: string;
  affidavitDate: string;
  affidavitPlace: string;
  infoCorrect: string;
  attachmentsComplete: string;
  incompleteDetails: string;
  reviewDecision: string;
  objections: string;
  issueDecision: string;
  rejectionReason: string;
};

type EducationRecord = {
  level: string;
  institution: string;
  place: string;
};

type Witness = {
  name: string;
  parentName: string;
  address: string;
  service: string;
  position: string;
  applicantRelation: string;
  applicantAddress: string;
  knownYears: string;
  district: string;
};

const initialApplicant: Applicant = {
  aadhaar: "",
  bhamashah: "",
  name: "",
  parentName: "",
  address: "",
  parentNativePlace: "",
  parentOccupation: "",
  parentOccupationAddress: "",
  birthPlace: "",
  birthDate: "",
  gender: "",
  propertyDetails: "",
  voterList: "",
  rajasthanYears: "",
  mobile: "",
  femaleMarried: "",
  marriageDetails: "",
  husbandNative: "",
  livingWithHusband: "",
  applicationDate: "",
  applicationPlace: "",
  affidavitType: "Adult / वयस्क",
  adultNativePlace: "",
  adultEducation: "",
  minorGuardianName: "",
  minorGuardianParentName: "",
  minorName: "",
  minorAge: "",
  minorBirthPlace: "",
  minorSchool: "",
  minorNativePlace: "",
  marriedName: "",
  marriedHusbandName: "",
  marriedAddress: "",
  marriedHusbandNativePlace: "",
  affidavitDate: "",
  affidavitPlace: "",
  infoCorrect: "",
  attachmentsComplete: "",
  incompleteDetails: "",
  reviewDecision: "",
  objections: "",
  issueDecision: "",
  rejectionReason: "",
};

const initialEducation: EducationRecord[] = [
  { level: "कक्षा 1 से 9 / Classes 1–9", institution: "", place: "" },
  { level: "10वीं / Class 10", institution: "", place: "" },
  { level: "12वीं / Class 12", institution: "", place: "" },
  { level: "स्नातक / Graduate", institution: "", place: "" },
  { level: "स्नातकोत्तर / Postgraduate", institution: "", place: "" },
  { level: "अन्य / Other", institution: "", place: "" },
];

const initialWitnesses: Witness[] = [
  { name: "", parentName: "", address: "", service: "", position: "", applicantRelation: "", applicantAddress: "", knownYears: "", district: "" },
  { name: "", parentName: "", address: "", service: "", position: "", applicantRelation: "", applicantAddress: "", knownYears: "", district: "" },
];

const evidenceOptions = [
  {
    id: "born-rajasthan",
    title: "राजस्थान में जन्म / Born in Rajasthan; parent(s) are Rajasthan natives",
    documents: [
      "Parent's domicile certificate and election ID / passport / driving licence / other photo ID",
      "Continuous 10-year electricity / water / telephone bills (one for each year) and photo ID",
      "10-year education proof and election ID / passport / driving licence / other photo ID",
    ],
  },
  {
    id: "parent-residence",
    title: "Parent(s) or grandparent(s) have lived in Rajasthan for 10+ years",
    documents: [
      "Parent's domicile certificate and election ID / passport / driving licence / other photo ID",
      "Continuous 10-year electricity / water / telephone bills and election ID / passport / photo ID",
      "10-year education proof and election ID / passport / driving licence / other photo ID",
    ],
  },
  {
    id: "rented-home",
    title: "Living in rented accommodation in Rajasthan for 10+ years",
    documents: [
      "Parent's domicile certificate and election ID / passport / driving licence / other photo ID",
      "Rent agreement and election ID / other photo ID",
      "Continuous 10-year bills or 10-year education proof, with photo ID",
    ],
  },
  {
    id: "married-woman",
    title: "Woman married to a Rajasthan native and living with her husband in Rajasthan",
    documents: [
      "Husband's domicile certificate",
      "Election ID / passport / driving licence / other photo ID",
      "Marriage certificate",
    ],
  },
  {
    id: "government-service",
    title: "Self or parent in Rajasthan State Government / public undertaking service for 3+ years",
    documents: [
      "Proof of three-year posting / service in Rajasthan",
      "Election ID / passport / driving licence / other photo ID",
    ],
    note: "The sample form says this evidence is not applicable to Scheduled Tribal Area (TSP).",
  },
];

const initialEvidenceChecks: Record<string, boolean> = {};

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  multiline = false,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
  inputMode?: "numeric" | "tel" | "text";
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {multiline ? (
        <textarea
          className={styles.fieldInput}
          id={id}
          onChange={(event) => onChange(event.target.value)}
          rows={3}
          value={value}
        />
      ) : (
        <input
          className={styles.fieldInput}
          id={id}
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
          type={type}
          value={value}
        />
      )}
    </label>
  );
}

function ChoiceField({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            className={`${styles.choiceOption} ${value === option ? styles.choiceSelected : ""}`}
            key={option}
          >
            <input
              checked={value === option}
              className="sr-only"
              name={name}
              onChange={() => onChange(option)}
              type="radio"
              value={option}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PrintValue({ value }: { value?: string }) {
  return <span className={styles.printValue}>{value || "\u00a0"}</span>;
}

export default function MoolNiwasForm() {
  const [applicant, setApplicant] = useState(initialApplicant);
  const [education, setEducation] = useState(initialEducation);
  const [witnesses, setWitnesses] = useState(initialWitnesses);
  const [selectedEvidence, setSelectedEvidence] = useState("");
  const [evidenceChecks, setEvidenceChecks] = useState(initialEvidenceChecks);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  function updateApplicant<K extends keyof Applicant>(key: K, value: Applicant[K]) {
    setApplicant((current) => ({ ...current, [key]: value }));
  }

  function updateEducation(index: number, key: "institution" | "place", value: string) {
    setEducation((rows) =>
      rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)),
    );
  }

  function updateWitness(index: number, key: keyof Witness, value: string) {
    setWitnesses((rows) =>
      rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)),
    );
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPhotoError("");
    if (!file) {
      setPhoto(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Please choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhoto(reader.result);
    };
    reader.onerror = () => setPhotoError("The photo could not be read. Please choose it again.");
    reader.readAsDataURL(file);
  }

  const educationSummary = education
    .filter((record) => record.institution || record.place)
    .map((record) => `${record.level}: ${[record.institution, record.place].filter(Boolean).join(", ")}`)
    .join("; ");

  return (
    <main className={`${styles.printShell} min-h-screen bg-slate-50 text-slate-900`}>
      <div className={`${styles.editor} mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8`}>
        <nav aria-label="Document form navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-blue-700">Home</Link>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            href="/services"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            e-Mitra services
          </Link>
        </nav>

        <header className="mt-6 rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-9">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
                <FileText aria-hidden="true" className="h-4 w-4" />
                e-Mitra document assistant
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">मूल निवास प्रमाण पत्र</h1>
              <p className="mt-2 text-lg font-medium text-blue-100">Domicile certificate application</p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/85">
                Complete the application, select the evidence you will attach, and print the application and applicable affidavit.
              </p>
            </div>
            <button
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => window.print()}
              type="button"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              Print filled form
            </button>
          </div>
        </header>

        <div className="mt-5 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-950">
          <span aria-hidden="true" className="mt-0.5 text-lg">🔒</span>
          <p>
            <strong>Your privacy:</strong> details are used only to prepare this printout. They are not submitted to or stored by this website. The sample is a reference; confirm current requirements with e-Mitra before submitting.
          </p>
        </div>

        <div className="mt-8 space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="01" title="आवेदन-पत्र" subtitle="Applicant details" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field id="mool-aadhaar" inputMode="numeric" label="आवेदक का आधार नम्बर / Applicant Aadhaar number" onChange={(value) => updateApplicant("aadhaar", value)} value={applicant.aadhaar} />
              <Field id="mool-bhamashah" label="आवेदक / परिवार मुखिया का भामाशाह कार्ड / Bhamashah card" onChange={(value) => updateApplicant("bhamashah", value)} value={applicant.bhamashah} />
              <Field id="mool-name" label="प्रार्थी का नाम / Applicant name" onChange={(value) => updateApplicant("name", value)} value={applicant.name} />
              <Field id="mool-parent" label="पिता / पति का नाम / Father's or husband's name" onChange={(value) => updateApplicant("parentName", value)} value={applicant.parentName} />
              <Field id="mool-address" label="वर्तमान स्थायी पता / Current permanent address" multiline onChange={(value) => updateApplicant("address", value)} value={applicant.address} />
              <Field id="mool-parent-native" label="पिता / पति का मूल स्थान / Parent's or husband's native place" onChange={(value) => updateApplicant("parentNativePlace", value)} value={applicant.parentNativePlace} />
              <Field id="mool-parent-job" label="पिता / पति का व्यवसाय / Parent's or husband's occupation" onChange={(value) => updateApplicant("parentOccupation", value)} value={applicant.parentOccupation} />
              <Field id="mool-parent-job-address" label="व्यवसाय का पता / Occupation address" multiline onChange={(value) => updateApplicant("parentOccupationAddress", value)} value={applicant.parentOccupationAddress} />
              <Field id="mool-birth-place" label="जन्म स्थान / Place of birth" onChange={(value) => updateApplicant("birthPlace", value)} value={applicant.birthPlace} />
              <Field id="mool-birth-date" label="जन्म दिनांक / Date of birth" onChange={(value) => updateApplicant("birthDate", value)} type="date" value={applicant.birthDate} />
              <Field id="mool-mobile" inputMode="tel" label="मोबाइल नम्बर / Mobile number" onChange={(value) => updateApplicant("mobile", value)} type="tel" value={applicant.mobile} />
              <Field id="mool-years" inputMode="numeric" label="परिवार राजस्थान में कितने वर्षों से रह रहा है? / Years family has lived in Rajasthan" onChange={(value) => updateApplicant("rajasthanYears", value)} value={applicant.rajasthanYears} />
            </div>
            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50 sm:flex-row sm:gap-4">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="Applicant photo preview" className="h-28 w-24 rounded-lg object-cover" src={photo} />
              ) : (
                <span className="text-sm font-semibold text-slate-700">प्रार्थी का पासपोर्ट साइज फोटो अपलोड करें / Upload applicant photo</span>
              )}
              <span className="text-xs text-slate-500">Image file, up to 5 MB</span>
              <input accept="image/*" className="sr-only" onChange={handlePhotoChange} type="file" />
            </label>
            {photoError && <p className="mt-2 text-sm text-red-700" role="alert">{photoError}</p>}

            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <ChoiceField label="आवेदक / Applicant" name="mool-gender" onChange={(value) => updateApplicant("gender", value)} options={["पुरुष / Male", "महिला / Female"]} value={applicant.gender} />
              <ChoiceField label="मतदाता सूची में स्वयं / पिता / पति का नाम है? / Name in voter list?" name="mool-voter" onChange={(value) => updateApplicant("voterList", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.voterList} />
            </div>

            <Field id="mool-property" label="स्वयं / पिता की अचल सम्पत्ति का विवरण मय स्थान / Self or parent's immovable property and location" multiline onChange={(value) => updateApplicant("propertyDetails", value)} value={applicant.propertyDetails} />

            <h3 className="mt-7 text-base font-bold text-slate-900">शिक्षा का विवरण / Education history</h3>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
              <table className={styles.educationTable}>
                <thead><tr><th>कक्षा / Level</th><th>शिक्षण संस्थान का नाम / Institution</th><th>स्थान / Place</th></tr></thead>
                <tbody>
                  {education.map((record, index) => (
                    <tr key={record.level}>
                      <th scope="row">{record.level}</th>
                      <td><input aria-label={`${record.level} institution`} onChange={(event) => updateEducation(index, "institution", event.target.value)} value={record.institution} /></td>
                      <td><input aria-label={`${record.level} place`} onChange={(event) => updateEducation(index, "place", event.target.value)} value={record.place} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {applicant.gender === "महिला / Female" && (
              <div className="mt-7 rounded-2xl border border-pink-200 bg-pink-50/50 p-4 sm:p-5">
                <h3 className="text-base font-bold text-slate-900">महिला के लिए / For women</h3>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <ChoiceField label="क्या आप विवाहित हैं? / Are you married?" name="mool-married" onChange={(value) => updateApplicant("femaleMarried", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.femaleMarried} />
                  <ChoiceField label="क्या आपके पति राजस्थान के मूल निवासी हैं? / Is your husband a Rajasthan native?" name="mool-husband-native" onChange={(value) => updateApplicant("husbandNative", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.husbandNative} />
                  <Field id="mool-marriage-details" label="विवाह कब और किसके साथ हुआ? / When and whom did you marry?" onChange={(value) => updateApplicant("marriageDetails", value)} value={applicant.marriageDetails} />
                  <Field id="mool-living-husband" label="पति के साथ कब से और कहाँ रह रही हैं? / Since when and where living with husband?" multiline onChange={(value) => updateApplicant("livingWithHusband", value)} value={applicant.livingWithHusband} />
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field id="mool-app-date" label="दिनांक / Date" onChange={(value) => updateApplicant("applicationDate", value)} type="date" value={applicant.applicationDate} />
              <Field id="mool-app-place" label="स्थान / Place" onChange={(value) => updateApplicant("applicationPlace", value)} value={applicant.applicationPlace} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="02" title="साक्ष्य का चयन" subtitle="Select one evidence basis and mark the documents you will attach" />
            <div className="mt-5 space-y-3">
              {evidenceOptions.map((option, index) => (
                <div className={`${styles.evidenceCard} ${selectedEvidence === option.id ? styles.evidenceSelected : ""}`} key={option.id}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      checked={selectedEvidence === option.id}
                      className="mt-1 h-4 w-4 accent-blue-700"
                      name="evidence-basis"
                      onChange={() => {
                        setSelectedEvidence(option.id);
                        setEvidenceChecks({});
                      }}
                      type="radio"
                      value={option.id}
                    />
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">{index + 1}. {option.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">Choose only if this basis applies to the applicant.</span>
                    </span>
                  </label>
                  {selectedEvidence === option.id && (
                    <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 sm:ml-7">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">Supporting documents to attach</p>
                      {option.documents.map((document, documentIndex) => {
                        const checkId = `${option.id}-${documentIndex}`;
                        return (
                          <label className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-slate-700" key={checkId}>
                            <input
                              checked={Boolean(evidenceChecks[checkId])}
                              className="mt-1 h-4 w-4 shrink-0 accent-blue-700"
                              onChange={(event) => setEvidenceChecks((checks) => ({ ...checks, [checkId]: event.target.checked }))}
                              type="checkbox"
                            />
                            <span>{document}</span>
                          </label>
                        );
                      })}
                      {option.note && <p className="text-xs text-amber-800">{option.note}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
              The checklist records what you plan to attach; it does not upload documents. The source form says to choose one applicable evidence basis.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="03" title="उत्तरदायी व्यक्तियों द्वारा सत्यापन" subtitle="Two responsible-person attestations" />
            <div className="mt-5 grid gap-5 xl:grid-cols-2">
              {witnesses.map((witness, index) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5" key={index}>
                  <h3 className="mb-4 text-base font-bold text-slate-900">उत्तरदायी व्यक्ति {index + 1} / Responsible person {index + 1}</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id={`mool-witness-${index}-name`} label="नाम / Name" onChange={(value) => updateWitness(index, "name", value)} value={witness.name} />
                    <Field id={`mool-witness-${index}-parent`} label="पुत्र / पुत्री / पत्नी / Parent or spouse" onChange={(value) => updateWitness(index, "parentName", value)} value={witness.parentName} />
                    <Field id={`mool-witness-${index}-address`} label="निवासी / Address" onChange={(value) => updateWitness(index, "address", value)} value={witness.address} />
                    <Field id={`mool-witness-${index}-service`} label="राजकीय सेवा / Government service" onChange={(value) => updateWitness(index, "service", value)} value={witness.service} />
                    <Field id={`mool-witness-${index}-position`} label="पद / Position" onChange={(value) => updateWitness(index, "position", value)} value={witness.position} />
                    <Field id={`mool-witness-${index}-relation`} label="आवेदक को किस रूप में जानते हैं? / Relation to applicant" onChange={(value) => updateWitness(index, "applicantRelation", value)} value={witness.applicantRelation} />
                    <Field id={`mool-witness-${index}-app-address`} label="आवेदक का पता / Applicant's address" onChange={(value) => updateWitness(index, "applicantAddress", value)} value={witness.applicantAddress} />
                    <Field id={`mool-witness-${index}-years`} inputMode="numeric" label="कितने वर्षों से जानते हैं? / Years known" onChange={(value) => updateWitness(index, "knownYears", value)} value={witness.knownYears} />
                    <Field id={`mool-witness-${index}-district`} label="निवास जिला / Residence district" onChange={(value) => updateWitness(index, "district", value)} value={witness.district} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              <strong>साथ में संलग्न करें / Attach with the application:</strong>
              <ol className="mt-2 list-inside list-decimal space-y-1">
                <li>Two recent applicant photographs; affix one without stapling and attach the second.</li>
                <li>Applicable affidavit, evidence documents and supporting papers selected above.</li>
                <li>Responsible person&apos;s certificate with official seal or government-service identification.</li>
              </ol>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="04" title="कार्यालय उपयोग हेतु" subtitle="For office use only" />
            <p className="mt-2 text-sm text-slate-600">These fields are optional and may be completed by the reviewing office.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <ChoiceField label="आवेदन में भरा विवरण सही व पूर्ण है? / Application details correct and complete?" name="mool-info-correct" onChange={(value) => updateApplicant("infoCorrect", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.infoCorrect} />
              <ChoiceField label="संलग्नक पूर्ण व सही हैं? / Attachments complete and correct?" name="mool-attachments" onChange={(value) => updateApplicant("attachmentsComplete", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.attachmentsComplete} />
              <Field id="mool-incomplete" label="यदि नहीं, तो विशेष विवरण / Details if incomplete" multiline onChange={(value) => updateApplicant("incompleteDetails", value)} value={applicant.incompleteDetails} />
              <ChoiceField label="आवेदन जाँच निर्णय / Review recommendation" name="mool-review-decision" onChange={(value) => updateApplicant("reviewDecision", value)} options={["मूल निवास जारी करना उचित / Recommend issue", "अपूर्ण होने से निरस्त / Reject as incomplete"]} value={applicant.reviewDecision} />
              <Field id="mool-objections" label="आपत्तियाँ / Objections" multiline onChange={(value) => updateApplicant("objections", value)} value={applicant.objections} />
              <ChoiceField label="मूल निवास जारी करने का आदेश / Issue decision" name="mool-issue-decision" onChange={(value) => updateApplicant("issueDecision", value)} options={["जारी करें / Approve", "खारिज करें / Reject"]} value={applicant.issueDecision} />
              <Field id="mool-rejection-reason" label="खारिज करने का कारण / Rejection reason" multiline onChange={(value) => updateApplicant("rejectionReason", value)} value={applicant.rejectionReason} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="05" title="शपथ-पत्र का प्रकार" subtitle="Choose the applicable affidavit for the final print page" />
            <div className="mt-5">
              <ChoiceField
                label="लागू प्रारूप / Applicant affidavit"
                name="mool-affidavit-type"
                onChange={(value) => updateApplicant("affidavitType", value)}
                options={["Adult / वयस्क", "Minor / नाबालिग", "Married woman / विवाहित महिला"]}
                value={applicant.affidavitType}
              />
            </div>

            {applicant.affidavitType === "Adult / वयस्क" && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field id="mool-adult-native" label="मूल निवासी किस स्थान के हैं? / Native place or district" onChange={(value) => updateApplicant("adultNativePlace", value)} value={applicant.adultNativePlace} />
                <Field id="mool-adult-education" label="समस्त शिक्षा / Education completed" onChange={(value) => updateApplicant("adultEducation", value)} value={applicant.adultEducation || educationSummary} />
              </div>
            )}
            {applicant.affidavitType === "Minor / नाबालिग" && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field id="mool-guardian-name" label="अभिभावक का नाम / Guardian name" onChange={(value) => updateApplicant("minorGuardianName", value)} value={applicant.minorGuardianName || applicant.parentName} />
                <Field id="mool-guardian-parent" label="अभिभावक के पिता / पति का नाम / Guardian's parent or spouse" onChange={(value) => updateApplicant("minorGuardianParentName", value)} value={applicant.minorGuardianParentName} />
                <Field id="mool-minor-name" label="नाबालिग का नाम / Minor's name" onChange={(value) => updateApplicant("minorName", value)} value={applicant.minorName || applicant.name} />
                <Field id="mool-minor-age" inputMode="numeric" label="लगभग उम्र / Approximate age" onChange={(value) => updateApplicant("minorAge", value)} value={applicant.minorAge} />
                <Field id="mool-minor-birth-place" label="जन्म स्थान / Birthplace" onChange={(value) => updateApplicant("minorBirthPlace", value)} value={applicant.minorBirthPlace || applicant.birthPlace} />
                <Field id="mool-minor-school" label="वर्तमान शिक्षा / Current studies" onChange={(value) => updateApplicant("minorSchool", value)} value={applicant.minorSchool} />
                <Field id="mool-minor-native" label="अभिभावक का मूल स्थान / Guardian's native place" onChange={(value) => updateApplicant("minorNativePlace", value)} value={applicant.minorNativePlace || applicant.parentNativePlace} />
              </div>
            )}
            {applicant.affidavitType === "Married woman / विवाहित महिला" && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field id="mool-married-name" label="विवाहित महिला का नाम / Applicant name" onChange={(value) => updateApplicant("marriedName", value)} value={applicant.marriedName || applicant.name} />
                <Field id="mool-married-husband" label="पति का नाम / Husband's name" onChange={(value) => updateApplicant("marriedHusbandName", value)} value={applicant.marriedHusbandName || applicant.parentName} />
                <Field id="mool-married-address" label="निवास पता / Residence address" multiline onChange={(value) => updateApplicant("marriedAddress", value)} value={applicant.marriedAddress || applicant.address} />
                <Field id="mool-married-husband-native" label="पति का राजस्थान मूल निवास स्थान / Husband's Rajasthan native place" onChange={(value) => updateApplicant("marriedHusbandNativePlace", value)} value={applicant.marriedHusbandNativePlace || applicant.parentNativePlace} />
              </div>
            )}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="mool-affidavit-date" label="शपथ-पत्र दिनांक / Affidavit date" onChange={(value) => updateApplicant("affidavitDate", value)} type="date" value={applicant.affidavitDate} />
              <Field id="mool-affidavit-place" label="शपथ-पत्र स्थान / Affidavit place" onChange={(value) => updateApplicant("affidavitPlace", value)} value={applicant.affidavitPlace} />
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:p-6">
          <p className="text-sm leading-6 text-slate-600">Review details and selected evidence before printing. Signatures, supporting documents and notarization may need to be completed in person.</p>
          <button
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-800 px-6 py-3 font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 sm:w-auto"
            onClick={() => window.print()}
            type="button"
          >
            <Printer aria-hidden="true" className="h-5 w-5" />
            Print filled form
          </button>
        </div>
      </div>

      <div className={styles.printDocument}>
        <PrintPage>
          <PrintHeader title="मूल निवास प्रमाण पत्र हेतु आवेदन पत्र" />
          <div className={styles.idNumbers}>
            <PrintLine label="आवेदक का आधार नम्बर" value={applicant.aadhaar} />
            <PrintLine label="आवेदक / परिवार मुखिया का भामाशाह कार्ड" value={applicant.bhamashah} />
            <div className={styles.printPhoto}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="आवेदक का फोटो" src={photo} />
              ) : (
                <span>प्रार्थी का फोटो<br />(पासपोर्ट साइज)</span>
              )}
            </div>
          </div>

          <div className={styles.applicationColumns}>
            <div className={styles.applicationPart}>
              <table className={styles.printTable}>
                <tbody>
                  <tr><th>I</th><th>1.</th><th>प्रार्थी का नाम</th><td><PrintValue value={applicant.name} /></td></tr>
                  <tr><th></th><th>2.</th><th>पिता / पति का नाम</th><td><PrintValue value={applicant.parentName} /></td></tr>
                  <tr><th></th><th>3.</th><th>वर्तमान स्थायी पता</th><td><PrintValue value={applicant.address} /></td></tr>
                  <tr><th></th><th>4.</th><th>पिता / पति का मूल स्थान</th><td><PrintValue value={applicant.parentNativePlace} /></td></tr>
                  <tr><th></th><th>5.</th><th>पिता / पति का व्यवसाय</th><td><PrintValue value={applicant.parentOccupation} /></td></tr>
                  <tr><th></th><th>6.</th><th>व्यवसाय का पता</th><td><PrintValue value={applicant.parentOccupationAddress} /></td></tr>
                  <tr><th></th><th>7.</th><th>जन्म स्थान</th><td><PrintValue value={applicant.birthPlace} /></td></tr>
                  <tr><th></th><th>8.</th><th>जन्म दिनांक</th><td><PrintValue value={applicant.birthDate} /></td></tr>
                  <tr><th></th><th>9.</th><th colSpan={2}>शिक्षा का विवरण / Education</th></tr>
                </tbody>
              </table>
              <table className={styles.educationPrintTable}>
                <thead><tr><th>कक्षा</th><th>शिक्षण संस्थान का नाम</th><th>स्थान</th></tr></thead>
                <tbody>{education.map((record) => <tr key={record.level}><th>{record.level}</th><td><PrintValue value={record.institution} /></td><td><PrintValue value={record.place} /></td></tr>)}</tbody>
              </table>
              <PrintLine label="10. स्वयं / पिता की अचल सम्पत्ति व स्थान" value={applicant.propertyDetails} />
              <PrintLine label="11. मतदाता सूची में नाम" value={applicant.voterList} />
              <PrintLine label="12. परिवार राजस्थान में निवासरत (वर्ष)" value={applicant.rajasthanYears} />
              <PrintLine label="13. मोबाइल नम्बर" value={applicant.mobile} />
              {applicant.gender === "महिला / Female" && (
                <div className={styles.womenPrint}>
                  <h2>II. महिला के लिए</h2>
                  <PrintLine label="1. क्या आप विवाहित हैं?" value={applicant.femaleMarried} />
                  <PrintLine label="2. विवाह कब और किसके साथ हुआ?" value={applicant.marriageDetails} />
                  <PrintLine label="3. क्या पति राजस्थान के मूल निवासी हैं?" value={applicant.husbandNative} />
                  <PrintLine label="4. पति के साथ कब से व कहाँ रह रही हैं?" value={applicant.livingWithHusband} />
                </div>
              )}
              <p className={styles.printParagraph}>
                मैं तस्दीक करता / करती हूँ कि उपरोक्त विवरण मेरी जानकारी एवं विश्वास में सही हैं। शपथ-पत्र में असत्य तथ्य देना दण्डनीय है।
              </p>
              <div className={styles.printGridTwo}>
                <PrintLine label="दिनांक" value={applicant.applicationDate} />
                <PrintLine label="स्थान" value={applicant.applicationPlace} />
              </div>
              <Signature label="प्रार्थी के हस्ताक्षर" />
            </div>

            <aside className={styles.evidencePrint}>
              <h2>किसी एक साक्ष्य पर सही का निशान लगायें और दस्तावेज संलग्न करें</h2>
              {evidenceOptions.map((option, index) => (
                <div className={styles.evidencePrintItem} key={option.id}>
                  <strong>{index + 1}. {selectedEvidence === option.id ? "☑" : "☐"} {option.title}</strong>
                  {selectedEvidence === option.id && (
                    <ul>{option.documents.map((document, documentIndex) => {
                      const checkId = `${option.id}-${documentIndex}`;
                      return <li key={checkId}>{evidenceChecks[checkId] ? "☑" : "☐"} {document}</li>;
                    })}</ul>
                  )}
                  {option.note && <small>{option.note}</small>}
                </div>
              ))}
            </aside>
          </div>
          <PrintPageNumber number="1" />
        </PrintPage>

        <PrintPage>
          <PrintHeader title="उत्तरदायी व्यक्तियों द्वारा सत्यापन" />
          <div className={styles.witnessPrintGrid}>
            {witnesses.map((witness, index) => (
              <section className={styles.witnessPrint} key={index}>
                <p>
                  ({index + 1}) मैं <PrintValue value={witness.name} /> पुत्र / पुत्री / पत्नी <PrintValue value={witness.parentName} /> निवासी <PrintValue value={witness.address} /> राजकीय सेवा <PrintValue value={witness.service} /> पद <PrintValue value={witness.position} /> पर कार्यरत हूँ और शपथपूर्वक बयान करता / करती हूँ कि प्रार्थी <PrintValue value={applicant.name} /> पिता / पति <PrintValue value={applicant.parentName} /> निवासी <PrintValue value={witness.applicantAddress || applicant.address} /> को भलीभांति जानता / जानती हूँ। यह <PrintValue value={witness.knownYears} /> वर्षों से उक्त निवास जिला <PrintValue value={witness.district} /> राजस्थान में निवास कर रहा / रही है।
                </p>
                <Signature label={`हस्ताक्षर ${index === 0 ? "प्रथम" : "द्वितीय"} उत्तरदायी व्यक्ति`} />
              </section>
            ))}
          </div>
          <div className={styles.attachmentNotes}>
            <strong>नोट: आवेदन के साथ निम्न दस्तावेज संलग्न करें</strong>
            <ol>
              <li>आवेदक के दो नवीनतम फोटो; एक आवेदन पत्र पर चिपकायें (स्टेपल न करें) और दूसरा साथ संलग्न करें।</li>
              <li>सम्बन्धित शपथ-पत्र।</li>
              <li>चयनित साक्ष्य के अनुसार लागू दस्तावेज।</li>
              <li>उत्तरदायी व्यक्ति का प्रमाण-पत्र, मुहर अथवा राजकीय सेवा का पहचान-पत्र।</li>
            </ol>
          </div>
          <h2 className={styles.officeTitle}>कार्यालय उपयोग के लिए</h2>
          <div className={styles.officePrint}>
            <PrintLine label="1. आवेदक का विवरण सही व पूर्ण है" value={applicant.infoCorrect} />
            <PrintLine label="2. प्रस्तुत संलग्नक पूर्ण एवं सही हैं" value={applicant.attachmentsComplete} />
            <PrintLine label="यदि नहीं, विशेष विवरण" value={applicant.incompleteDetails} />
            <PrintLine label="सिफारिश / जाँच निर्णय" value={applicant.reviewDecision} />
            <PrintLine label="आवेदन पर आपत्तियाँ" value={applicant.objections} />
            <PrintLine label="मूल निवास जारी करने का आदेश" value={applicant.issueDecision} />
            <PrintLine label="खारिज करने का कारण" value={applicant.rejectionReason} />
          </div>
          <div className={styles.printGridTwo}>
            <Signature label="हस्ताक्षर लिपिक" />
            <Signature label="हस्ताक्षर अधिकारी" />
          </div>
          <PrintPageNumber number="2" />
        </PrintPage>

        <PrintPage>
          <PrintHeader title="शपथ पत्र" />
          <p className={styles.notaryNote}>शपथ-पत्र को स्टाम्प पेपर पर नोटरी पब्लिक से प्रमाणित करवाना होगा। शपथ-पत्र में असत्य तथ्य देना दण्डनीय है।</p>
          {applicant.affidavitType === "Adult / वयस्क" && (
            <div className={styles.affidavitPrint}>
              <h2>(बालिग होने की दशा में / For an adult)</h2>
              <p>मैं <PrintValue value={applicant.name} /> पुत्र / पुत्री श्री <PrintValue value={applicant.parentName} /> निवासी <PrintValue value={applicant.address} /> राजस्थान का / की हूँ और शपथपूर्वक बयान करता / करती हूँ कि:</p>
              <p>01. मैं <PrintValue value={applicant.adultNativePlace} /> का मूल निवासी हूँ।</p>
              <p>02. मैं वर्तमान में उपरोक्त पते पर निवास कर रहा / रही हूँ।</p>
              <p>03. मेरी समस्त शिक्षा <PrintValue value={applicant.adultEducation || educationSummary} /> की है।</p>
              <p>04. मैंने अभी तक भारतवर्ष के किसी भी स्थान से मूल निवास प्रमाण-पत्र नहीं बनवाया है।</p>
              <p>05. मैं यह शपथ-पत्र अपना मूल निवास प्रमाण-पत्र बनवाने के लिए प्रस्तुत कर रहा / रही हूँ।</p>
            </div>
          )}
          {applicant.affidavitType === "Minor / नाबालिग" && (
            <div className={styles.affidavitPrint}>
              <h2>(नाबालिग होने की दशा में / For a minor)</h2>
              <p>मैं <PrintValue value={applicant.minorGuardianName || applicant.parentName} /> पुत्र / पुत्री श्री <PrintValue value={applicant.minorGuardianParentName} /> निवासी <PrintValue value={applicant.address} /> राजस्थान का / की हूँ और शपथपूर्वक बयान करता / करती हूँ कि:</p>
              <p>01. मैं <PrintValue value={applicant.minorNativePlace || applicant.parentNativePlace} /> का मूल निवासी हूँ।</p>
              <p>02. <PrintValue value={applicant.minorName || applicant.name} /> मेरा / मेरी पुत्र / पुत्री है, जो नाबालिग है और जिसकी आयु लगभग <PrintValue value={applicant.minorAge} /> वर्ष है।</p>
              <p>03. मेरे उक्त पुत्र / पुत्री का जन्म <PrintValue value={applicant.minorBirthPlace || applicant.birthPlace} /> में हुआ है।</p>
              <p>04. मेरा पुत्र / पुत्री <PrintValue value={applicant.minorSchool} /> में शिक्षा प्राप्त कर रहा / रही है।</p>
              <p>05. मैंने उक्त का मूल निवास प्रमाण-पत्र भारतवर्ष के किसी भी स्थान से नहीं बनवाया है।</p>
              <p>06. मैं अपने पुत्र / पुत्री का मूल निवास प्रमाण-पत्र बनवाने के लिए प्रस्तुत कर रहा / रही हूँ।</p>
            </div>
          )}
          {applicant.affidavitType === "Married woman / विवाहित महिला" && (
            <div className={styles.affidavitPrint}>
              <h2>(विवाहित महिला के लिए / For a married woman)</h2>
              <p>मैं <PrintValue value={applicant.marriedName || applicant.name} /> पत्नी श्री <PrintValue value={applicant.marriedHusbandName || applicant.parentName} /> निवासी <PrintValue value={applicant.marriedAddress || applicant.address} /> राजस्थान की हूँ और शपथपूर्वक बयान करती हूँ कि:</p>
              <p>01. मैं विवाह पश्चात उपरोक्त पते पर निवास करती हूँ।</p>
              <p>02. मेरे पति श्री <PrintValue value={applicant.marriedHusbandName || applicant.parentName} /> राजस्थान के मूल निवासी हैं। मूल स्थान: <PrintValue value={applicant.marriedHusbandNativePlace || applicant.parentNativePlace} />।</p>
              <p>03. मैंने अभी तक भारतवर्ष के किसी भी स्थान से अपना मूल निवास प्रमाण-पत्र नहीं बनवाया है।</p>
              <p>04. मैं यह शपथ-पत्र अपना मूल निवास प्रमाण-पत्र बनवाने के लिए प्रस्तुत कर रही हूँ।</p>
            </div>
          )}
          <Signature label="हस्ताक्षर शपथकर्ता" />
          <h2 className={styles.printSectionTitle}>सत्यापन</h2>
          <p className={styles.printParagraph}>मैं उपरोक्त शपथकर्ता सत्यापित करता / करती हूँ कि इस शपथ-पत्र में वर्णित समस्त तथ्य सत्य एवं सही हैं। ईश्वर मेरा साक्षी है।</p>
          <div className={styles.printGridTwo}>
            <PrintLine label="दिनांक" value={applicant.affidavitDate} />
            <PrintLine label="स्थान" value={applicant.affidavitPlace} />
          </div>
          <Signature label="हस्ताक्षर शपथकर्ता" />
          <PrintPageNumber number="3" />
        </PrintPage>
      </div>
    </main>
  );
}

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-800">{number}</span>
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function PrintPage({ children }: { children: React.ReactNode }) {
  return <section className={styles.printPage}>{children}</section>;
}

function PrintHeader({ title }: { title: string }) {
  return (
    <header className={styles.printHeader}>
      <h1>{title}</h1>
      <span />
    </header>
  );
}

function PrintLine({ label, value }: { label: string; value?: string }) {
  return (
    <div className={styles.printLine}>
      <span>{label}</span>
      <PrintValue value={value} />
    </div>
  );
}

function Signature({ label }: { label: string }) {
  return (
    <div className={styles.signature}>
      <span>{label}</span>
    </div>
  );
}

function PrintPageNumber({ number }: { number: string }) {
  return <div className={styles.pageNumber}>मूल निवास - {number}</div>;
}
