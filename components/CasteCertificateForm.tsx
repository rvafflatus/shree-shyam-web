"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import styles from "./CasteCertificateForm.module.css";

type Applicant = {
  aadhaar: string;
  bhamashah: string;
  name: string;
  fatherName: string;
  currentAddress: string;
  permanentAddress: string;
  village: string;
  tehsil: string;
  district: string;
  birthDate: string;
  birthPlace: string;
  age: string;
  gender: string;
  maritalStatus: string;
  religion: string;
  subCaste: string;
  familyRajasthanNative: string;
  mobile: string;
  rajasthanNative: string;
  declarationDate: string;
  declarationPlace: string;
  patwariHalka: string;
  affidavitPurpose: string;
};

type Witness = {
  name: string;
  parentName: string;
  address: string;
  department: string;
  departmentName: string;
  officeName: string;
  position: string;
  mobile: string;
};

const initialApplicant: Applicant = {
  aadhaar: "",
  bhamashah: "",
  name: "",
  fatherName: "",
  currentAddress: "",
  permanentAddress: "",
  village: "",
  tehsil: "",
  district: "",
  birthDate: "",
  birthPlace: "",
  age: "",
  gender: "",
  maritalStatus: "",
  religion: "",
  subCaste: "",
  familyRajasthanNative: "",
  mobile: "",
  rajasthanNative: "",
  declarationDate: "",
  declarationPlace: "",
  patwariHalka: "",
  affidavitPurpose: "",
};

const initialWitness: Witness = {
  name: "",
  parentName: "",
  address: "",
  department: "",
  departmentName: "",
  officeName: "",
  position: "",
  mobile: "",
};

const attachmentOptions = [
  "आवेदक का नवीनतम फोटो; आवेदन पत्र पर लगाकर उत्तरदायी व्यक्ति से सत्यापित करवायें",
  "आवेदन में दिया गया शपथ-पत्र, उत्तरदायी व्यक्ति से सत्यापित",
  "राशन कार्ड / मतदाता सूची / अचल सम्पत्ति स्वामित्व / किरायानामा / गैस कनेक्शन / बिजली, पानी या टेलीफोन बिल की प्रमाणित प्रति",
  "पिता की जाति का प्रमाण: जाति प्रमाण-पत्र / जमाबंदी / मूल निवास / जन्म प्रमाण-पत्र / शिक्षा प्रमाण-पत्र",
  "दो उत्तरदायी व्यक्तियों के प्रमाण-पत्र",
];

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

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-sm font-bold text-amber-800">{number}</span>
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function PrintValue({ value }: { value?: string }) {
  return <span className={styles.printValue}>{value || "\u00a0"}</span>;
}

function PrintLine({ label, value }: { label: string; value?: string }) {
  return (
    <div className={styles.printLine}>
      <span>{label}</span>
      <PrintValue value={value} />
    </div>
  );
}

function PrintChoices({ value, options }: { value: string; options: string[] }) {
  return (
    <span className={styles.printChoices}>
      {options.map((option) => (
        <span key={option}>{value === option ? "☑" : "☐"} {option.split(" / ")[0]}</span>
      ))}
    </span>
  );
}

function PrintPageNumber({ number }: { number: string }) {
  return <div className={styles.pageNumber}>जाति - {number}</div>;
}

function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export default function CasteCertificateForm() {
  const [applicant, setApplicant] = useState(initialApplicant);
  const [witnesses, setWitnesses] = useState<Witness[]>([
    { ...initialWitness },
    { ...initialWitness },
  ]);
  const [attachments, setAttachments] = useState<boolean[]>(
    attachmentOptions.map(() => false),
  );
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  function updateApplicant<K extends keyof Applicant>(key: K, value: Applicant[K]) {
    setApplicant((current) => ({ ...current, [key]: value }));
  }

  function updateWitness(index: number, key: keyof Witness, value: string) {
    setWitnesses((current) =>
      current.map((witness, witnessIndex) =>
        witnessIndex === index ? { ...witness, [key]: value } : witness,
      ),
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
      setPhotoError("Choose an image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Choose an image smaller than 5 MB.");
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

  return (
    <main className={`${styles.printShell} min-h-screen bg-slate-50 text-slate-900`}>
      <div className={`${styles.editor} mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8`}>
        <nav aria-label="Document form navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-amber-700">Home</Link>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-amber-700"
            href="/services"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            e-Mitra services
          </Link>
        </nav>

        <header className="mt-6 rounded-3xl bg-gradient-to-br from-slate-950 via-amber-950 to-amber-800 p-6 text-white shadow-xl shadow-amber-950/10 sm:p-9">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-amber-100">
                <FileText aria-hidden="true" className="h-4 w-4" />
                e-Mitra document assistant
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">जाति प्रमाण पत्र</h1>
              <p className="mt-2 text-lg font-medium text-amber-100">Caste certificate application — सामान्य वर्ग</p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-amber-100/85">
                Fill the supplied general-category application, witness details, and affidavit, then print all three pages.
              </p>
            </div>
            <button
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => window.print()}
              type="button"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              Print filled form
            </button>
          </div>
        </header>

        <div className="mt-5 flex gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          <span aria-hidden="true" className="mt-0.5 text-lg">🔒</span>
          <p>
            <strong>Your privacy:</strong> details are used only to prepare this printout. They are not submitted to or stored by this website. The supplied PDF is for सामान्य वर्ग; confirm current requirements with e-Mitra before submitting.
          </p>
        </div>

        <div className="mt-8 space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="01" title="आवेदक सम्बन्धी आवश्यक सूचना" subtitle="Applicant information — fields marked * are shown as required on the sample" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field id="caste-aadhaar" inputMode="numeric" label="आवेदक का आधार नम्बर / Aadhaar number" onChange={(value) => updateApplicant("aadhaar", value)} value={applicant.aadhaar} />
              <Field id="caste-bhamashah" label="आवेदक / परिवार मुखिया का भामाशाह कार्ड / Bhamashah card" onChange={(value) => updateApplicant("bhamashah", value)} value={applicant.bhamashah} />
              <Field id="caste-name" label="प्रार्थी का नाम* / Applicant name" onChange={(value) => updateApplicant("name", value)} value={applicant.name} />
              <Field id="caste-father" label="पिता का नाम* / Father's name" onChange={(value) => updateApplicant("fatherName", value)} value={applicant.fatherName} />
              <Field id="caste-current-address" label="वर्तमान पता* / Current address" multiline onChange={(value) => updateApplicant("currentAddress", value)} value={applicant.currentAddress} />
              <Field id="caste-permanent-address" label="स्थाई पता* / Permanent address" multiline onChange={(value) => updateApplicant("permanentAddress", value)} value={applicant.permanentAddress} />
              <Field id="caste-village" label="गाँव / शहर* / Village or city" onChange={(value) => updateApplicant("village", value)} value={applicant.village} />
              <Field id="caste-tehsil" label="तहसील* / Tehsil" onChange={(value) => updateApplicant("tehsil", value)} value={applicant.tehsil} />
              <Field id="caste-district" label="जिला* / District" onChange={(value) => updateApplicant("district", value)} value={applicant.district} />
              <Field id="caste-birth-date" label="जन्म दिनांक* / Date of birth" onChange={(value) => updateApplicant("birthDate", value)} type="date" value={applicant.birthDate} />
              <Field id="caste-birth-place" label="जन्म स्थान / Place of birth" onChange={(value) => updateApplicant("birthPlace", value)} value={applicant.birthPlace} />
              <Field id="caste-age" inputMode="numeric" label="उम्र / Age" onChange={(value) => updateApplicant("age", value)} value={applicant.age} />
              <Field id="caste-religion" label="धर्म* / Religion" onChange={(value) => updateApplicant("religion", value)} value={applicant.religion} />
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="block text-sm font-medium text-slate-700">जाति* / Caste</span>
                <strong className="mt-1 block text-slate-950">सामान्य / General</strong>
              </div>
              <Field id="caste-sub-caste" label="उपजाति* / Sub-caste" onChange={(value) => updateApplicant("subCaste", value)} value={applicant.subCaste} />
              <Field id="caste-mobile" inputMode="tel" label="मोबाइल नम्बर / Mobile number" onChange={(value) => updateApplicant("mobile", value)} type="tel" value={applicant.mobile} />
            </div>

            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <ChoiceField label="लिंग* / Gender" name="caste-gender" onChange={(value) => updateApplicant("gender", value)} options={["पुरुष / Male", "महिला / Female"]} value={applicant.gender} />
              <ChoiceField label="वैवाहिक स्थिति / Marital status" name="caste-marital" onChange={(value) => updateApplicant("maritalStatus", value)} options={["विवाहित / Married", "अविवाहित / Unmarried"]} value={applicant.maritalStatus} />
              <ChoiceField label="क्या आप / आपका परिवार राजस्थान के मूल निवासी हैं?* / Is your family native to Rajasthan?" name="caste-family-native" onChange={(value) => updateApplicant("familyRajasthanNative", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.familyRajasthanNative} />
              <ChoiceField label="क्या आप राजस्थान के मूल निवासी हैं?* / Are you a native of Rajasthan?" name="caste-native" onChange={(value) => updateApplicant("rajasthanNative", value)} options={["हाँ / Yes", "नहीं / No"]} value={applicant.rajasthanNative} />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field id="caste-declaration-date" label="दिनांक / Declaration date" onChange={(value) => updateApplicant("declarationDate", value)} type="date" value={applicant.declarationDate} />
              <Field id="caste-declaration-place" label="स्थान / Place" onChange={(value) => updateApplicant("declarationPlace", value)} value={applicant.declarationPlace} />
            </div>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-amber-400 hover:bg-amber-50 sm:flex-row sm:gap-4">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="Applicant photo preview" className="h-28 w-24 rounded-lg object-cover" src={photo} />
              ) : (
                <span className="text-sm font-semibold text-slate-700">प्रार्थी का पासपोर्ट साइज फोटो अपलोड करें / Upload applicant photo</span>
              )}
              <span className="text-xs text-slate-500">Image file, up to 5 MB; kept in this page only</span>
              <input accept="image/*" className="sr-only" onChange={handlePhotoChange} type="file" />
            </label>
            {photoError && <p className="mt-2 text-sm text-red-700" role="alert">{photoError}</p>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="02" title="हल्का पटवार जाँच रिपोर्ट" subtitle="Patwari report section from the supplied form" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field id="caste-patwari-halka" label="हल्का नं. / Patwari halka number" onChange={(value) => updateApplicant("patwariHalka", value)} value={applicant.patwariHalka} />
            </div>
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              Applicant name, parent name, and caste are carried into the printed Patwari report. Signature and verification are left for the Patwari.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="03" title="गवाह / उत्तरदायी व्यक्ति" subtitle="Enter details for both witness certificates" />
            <div className="mt-6 space-y-6">
              {witnesses.map((witness, index) => (
                <fieldset className="rounded-xl border border-slate-200 p-4 sm:p-5" key={index}>
                  <legend className="px-2 font-semibold text-slate-800">गवाह {index + 1} / Witness {index + 1}</legend>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Field id={`caste-witness-${index}-name`} label="नाम / Name" onChange={(value) => updateWitness(index, "name", value)} value={witness.name} />
                    <Field id={`caste-witness-${index}-parent`} label="पुत्र / पुत्री श्री / Son or daughter of" onChange={(value) => updateWitness(index, "parentName", value)} value={witness.parentName} />
                    <Field id={`caste-witness-${index}-address`} label="निवासी / Address" multiline onChange={(value) => updateWitness(index, "address", value)} value={witness.address} />
                    <Field id={`caste-witness-${index}-department`} label="विभाग / Department" onChange={(value) => updateWitness(index, "department", value)} value={witness.department} />
                    <Field id={`caste-witness-${index}-department-name`} label="विभाग का नाम / Department name" onChange={(value) => updateWitness(index, "departmentName", value)} value={witness.departmentName} />
                    <Field id={`caste-witness-${index}-office`} label="कार्यालय का नाम / Office name" onChange={(value) => updateWitness(index, "officeName", value)} value={witness.officeName} />
                    <Field id={`caste-witness-${index}-position`} label="पद / Position" onChange={(value) => updateWitness(index, "position", value)} value={witness.position} />
                    <Field id={`caste-witness-${index}-mobile`} inputMode="tel" label="मोबाइल नम्बर / Mobile number" onChange={(value) => updateWitness(index, "mobile", value)} type="tel" value={witness.mobile} />
                  </div>
                </fieldset>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="04" title="संलग्न दस्तावेज" subtitle="Mark the supporting copies you plan to submit" />
            <div className="mt-6 space-y-3">
              {attachmentOptions.map((option, index) => (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700" key={option}>
                  <input
                    checked={attachments[index]}
                    className="mt-1 h-4 w-4 shrink-0 accent-amber-700"
                    onChange={(event) =>
                      setAttachments((current) =>
                        current.map((checked, itemIndex) => itemIndex === index ? event.target.checked : checked),
                      )
                    }
                    type="checkbox"
                  />
                  {option}
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="05" title="शपथ-पत्र / बयान" subtitle="Affidavit fields printed on page three" />
            <div className="mt-6">
              <Field id="caste-purpose" label="सामान्य वर्ग की जाति प्रमाण-पत्र किस कार्य हेतु चाहिए? / Purpose for requiring the certificate" multiline onChange={(value) => updateApplicant("affidavitPurpose", value)} value={applicant.affidavitPurpose} />
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:p-6">
          <p className="text-sm leading-6 text-slate-600">
            Review your details before printing. Signatures, witness verification, certified copies, and any required attestation must be completed as applicable.
          </p>
          <button
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3 font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 sm:w-auto"
            onClick={() => window.print()}
            type="button"
          >
            <Printer aria-hidden="true" className="h-5 w-5" />
            Print filled form
          </button>
        </div>
      </div>

      <div className={styles.printDocument}>
        <section className={styles.printPage}>
          <header className={styles.printHeader}>
            <h1>जाति प्रमाण पत्र हेतु आवेदन पत्र</h1>
            <strong>(सामान्य वर्ग)</strong>
            <span />
          </header>

          <div className={styles.identity}>
            <PrintLine label="आवेदक का आधार नम्बर" value={applicant.aadhaar} />
            <PrintLine label="आवेदक / परिवार के मुखिया का भामाशाह कार्ड संख्या" value={applicant.bhamashah} />
            <div className={styles.printPhoto}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="आवेदक का फोटो" src={photo} />
              ) : (
                <span>प्रार्थी का फोटो<br />(पासपोर्ट साइज)<br /><small>उत्तरदायी व्यक्ति से सत्यापित करवायें</small></span>
              )}
            </div>
          </div>

          <h2 className={styles.printSectionTitle}>1. आवेदक सम्बन्धी आवश्यक सूचना</h2>
          <table className={styles.detailsTable}>
            <tbody>
              <tr><th>1. प्रार्थी का नाम*</th><td><PrintValue value={applicant.name} /></td></tr>
              <tr><th>2. पिता का नाम*</th><td><PrintValue value={applicant.fatherName} /></td></tr>
              <tr><th>3 (क). वर्तमान पता*</th><td><PrintValue value={applicant.currentAddress} /></td></tr>
              <tr><th>3 (ख). स्थाई पता*</th><td><PrintValue value={applicant.permanentAddress} /></td></tr>
              <tr><th>4. गाँव / शहर, तहसील, जिला*</th><td>{[applicant.village, applicant.tehsil, applicant.district].filter(Boolean).join(" / ") || <PrintValue />}</td></tr>
              <tr><th>5. जन्म दिनांक*, जन्म स्थान, उम्र</th><td>{[formatDate(applicant.birthDate), applicant.birthPlace, applicant.age].filter(Boolean).join(" / ") || <PrintValue />}</td></tr>
              <tr>
                <th>6. लिंग*, वैवाहिक स्थिति</th>
                <td>
                  <PrintChoices value={applicant.gender} options={["पुरुष / Male", "महिला / Female"]} />
                  <PrintChoices value={applicant.maritalStatus} options={["विवाहित / Married", "अविवाहित / Unmarried"]} />
                </td>
              </tr>
              <tr><th>7. धर्म*, जाति*, उपजाति*</th><td>{[applicant.religion, "सामान्य", applicant.subCaste].filter(Boolean).join(" / ")}</td></tr>
              <tr>
                <th>9. परिवार राजस्थान का मूल निवासी?*</th>
                <td><PrintChoices value={applicant.familyRajasthanNative} options={["हाँ / Yes", "नहीं / No"]} /></td>
              </tr>
              <tr><th>10. मोबाइल नम्बर</th><td><PrintValue value={applicant.mobile} /></td></tr>
              <tr>
                <th>11. क्या आप राजस्थान के मूल निवासी हैं?*</th>
                <td><PrintChoices value={applicant.rajasthanNative} options={["हाँ / Yes", "नहीं / No"]} /></td>
              </tr>
            </tbody>
          </table>

          <p className={styles.declaration}>
            मैं तस्दीक करता / करती हूँ कि उपरोक्त विवरण मेरी जानकारी एवं विश्वास के अनुसार सही हैं।
          </p>
          <div className={styles.declarationDetails}>
            <PrintLine label="दिनांक" value={formatDate(applicant.declarationDate)} />
            <PrintLine label="स्थान" value={applicant.declarationPlace} />
            <strong>आवेदक के हस्ताक्षर</strong>
          </div>

          <section className={styles.patwari}>
            <h2>2. हल्का पटवार जाँच रिपोर्ट</h2>
            <p>
              श्रीमान् मुताबिक जाँच, गवाहों एवं शपथ-पत्र के आधार पर आवेदक श्री / श्रीमती / कुमारी <PrintValue value={applicant.name} /> पुत्र / पुत्री श्री <PrintValue value={applicant.fatherName} /> जाति <PrintValue value={applicant.subCaste || "सामान्य"} /> का / की है।
            </p>
            <div className={styles.patwariSignature}>
              <span>हस्ताक्षर पटवारी</span>
              <span>हल्का नं. <PrintValue value={applicant.patwariHalka} /></span>
            </div>
          </section>
          <PrintPageNumber number="1" />
        </section>

        <section className={styles.printPage}>
          <header className={styles.printHeader}>
            <h1>प्रमाण-पत्र एवं संलग्न दस्तावेज</h1>
            <span />
          </header>

          <h2 className={styles.printSectionTitle}>3. गवाह / उत्तरदायी व्यक्ति का प्रमाण-पत्र</h2>
          <div className={styles.witnessPrintList}>
            {witnesses.map((witness, index) => (
              <section className={styles.witnessPrint} key={index}>
                <p>
                  ({index + 1}) मैं <PrintValue value={witness.name} /> पुत्र / पुत्री श्री <PrintValue value={witness.parentName} /> निवासी <PrintValue value={witness.address} />, विभाग <PrintValue value={witness.department} />, विभाग का नाम <PrintValue value={witness.departmentName} />, कार्यालय का नाम <PrintValue value={witness.officeName} />, पद <PrintValue value={witness.position} />, मोबाइल नम्बर <PrintValue value={witness.mobile} /> पर कार्यरत हूँ एवं शपथपूर्वक बयान करता / करती हूँ कि प्रार्थी <PrintValue value={applicant.name} /> पुत्र / पुत्री श्री <PrintValue value={applicant.fatherName} /> निवासी <PrintValue value={applicant.currentAddress} /> को भली प्रकार से जानता / जानती हूँ। ये सामान्य वर्ग की जाति <PrintValue value={applicant.subCaste} /> का / की है तथा इनके द्वारा संलग्न बयान मेरे समक्ष दिया गया है जो पूर्ण सत्य है।
                </p>
                <div className={styles.witnessSignature}>हस्ताक्षर गवाह / उत्तरदायी व्यक्ति</div>
              </section>
            ))}
          </div>

          <section className={styles.attachmentsPrint}>
            <h2>4. नोट: आवेदन पत्र के साथ निम्न प्रमाण-पत्र की प्रतियाँ संलग्न करें</h2>
            <ul>
              {attachmentOptions.map((option, index) => (
                <li key={option}>{attachments[index] ? "☑" : "☐"} {option}</li>
              ))}
            </ul>
            <p>
              दो उत्तरदायी व्यक्तियों के प्रमाण-पत्र, जैसे सांसद / विधायक / जिला प्रमुख / प्रधान / जिला परिषद सदस्य / सरपंच / ग्राम सेवक / पटवारी / महापौर या नगर निकाय सदस्य / स्कूल प्रधानाध्यापक / सम्बन्धित स्वास्थ्य केन्द्र के डॉक्टर / बीडीओ / सहायक या कनिष्ठ अभियन्ता / बीट प्रभारी आदि।
            </p>
          </section>
          <PrintPageNumber number="2" />
        </section>

        <section className={styles.printPage}>
          <header className={styles.printHeader}>
            <h1>शपथ-पत्र / बयान</h1>
            <span />
          </header>
          <p className={styles.affidavitIntro}>
            मैं <PrintValue value={applicant.name} /> पुत्र / पुत्री श्री <PrintValue value={applicant.fatherName} /> निवासी <PrintValue value={applicant.permanentAddress || applicant.currentAddress} />, गाँव / शहर <PrintValue value={applicant.village} />, तहसील <PrintValue value={applicant.tehsil} />, जिला <PrintValue value={applicant.district} />, राजस्थान का / की हूँ। मैं शपथपूर्वक बयान करता / करती हूँ कि:
          </p>
          <ol className={styles.affidavitList}>
            <li>यह कि मैं उक्त पते पर निवास करता / करती हूँ।</li>
            <li>यह कि मैं राजस्थान के सामान्य वर्ग की जाति <PrintValue value={applicant.subCaste} /> का / की सदस्य हूँ।</li>
            <li>मैं उपरोक्त प्रकरणों के साक्ष्य हेतु आवश्यक प्रमाण / साक्ष्य उपलब्ध कराने को तैयार हूँ।</li>
            <li>मैं और मेरा परिवार अन्य राज्य से राजस्थान राज्य में माइग्रेट (विस्थापित) होकर नहीं आये हैं।</li>
            <li>यह कि मैंने किसी भी जिले / प्रदेश से जाति का प्रमाण-पत्र नहीं बनवाया है।</li>
            <li>मुझे सामान्य वर्ग की जाति के प्रमाण-पत्र की <PrintValue value={applicant.affidavitPurpose} /> कार्य हेतु आवश्यकता है।</li>
          </ol>
          <div className={styles.oathSignature}>हस्ताक्षर शपथकर्ता</div>
          <h2 className={styles.printSectionTitle}>सत्यापन</h2>
          <p className={styles.verification}>
            मैं सत्यापित करता / करती हूँ कि उपर्युक्त विशिष्टियाँ मेरे सर्वोत्तम ज्ञान और विश्वास के अनुसार सत्य हैं। ईश्वर मेरा साक्षी है।
          </p>
          <div className={styles.oathSignature}>हस्ताक्षर शपथकर्ता</div>
          <p className={styles.attestationNote}>अभिशंसा करने वाले उत्तरदायी व्यक्ति के हस्ताक्षर मय मोहर</p>
          <PrintPageNumber number="3" />
        </section>
      </div>
    </main>
  );
}
