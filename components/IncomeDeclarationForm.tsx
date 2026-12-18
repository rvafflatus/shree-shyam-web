"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import styles from "./IncomeDeclarationForm.module.css";

type Applicant = {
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
  caste: string;
  subCaste: string;
  rajasthanResident: string;
  incomeTaxPayer: string;
  mobile: string;
  pan: string;
  tin: string;
  declarationDate: string;
  declarationPlace: string;
  affidavitRelation: string;
  affidavitAge: string;
  affidavitYear: string;
  affidavitAddress: string;
  affidavitTehsil: string;
  affidavitDistrict: string;
  affidavitState: string;
  totalIncomeWords: string;
  verificationDate: string;
  verificationPlace: string;
  certifierName: string;
  certifierFatherName: string;
  certifierCaste: string;
  certifierAge: string;
  certifierAddress: string;
  identifiedBy: string;
  certifierPlace: string;
  certifierDate: string;
  certifyingOfficer: string;
};

type FamilyMember = {
  id: string;
  name: string;
  age: string;
  relation: string;
  occupation: string;
  annualIncome: string;
};

type LandEntry = {
  id: string;
  village: string;
  tehsil: string;
  khasra: string;
  area: string;
  irrigation: string;
  annualIncome: string;
};

type OtherIncome = {
  id: string;
  source: string;
  annualIncome: string;
};

type Witness = {
  name: string;
  parentName: string;
  address: string;
  department: string;
  position: string;
  applicantRelation: string;
  applicantAddress: string;
  knownIncome: string;
  date: string;
};

const initialApplicant: Applicant = {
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
  caste: "",
  subCaste: "",
  rajasthanResident: "",
  incomeTaxPayer: "",
  mobile: "",
  pan: "",
  tin: "",
  declarationDate: "",
  declarationPlace: "",
  affidavitRelation: "",
  affidavitAge: "",
  affidavitYear: "",
  affidavitAddress: "",
  affidavitTehsil: "",
  affidavitDistrict: "",
  affidavitState: "",
  totalIncomeWords: "",
  verificationDate: "",
  verificationPlace: "",
  certifierName: "",
  certifierFatherName: "",
  certifierCaste: "",
  certifierAge: "",
  certifierAddress: "",
  identifiedBy: "",
  certifierPlace: "",
  certifierDate: "",
  certifyingOfficer: "",
};

const initialFamily: FamilyMember[] = [
  { id: "family-1", name: "", age: "", relation: "", occupation: "", annualIncome: "" },
];

const initialLand: LandEntry[] = [
  { id: "land-1", village: "", tehsil: "", khasra: "", area: "", irrigation: "", annualIncome: "" },
];

const initialOtherIncome: OtherIncome[] = [
  { id: "income-1", source: "", annualIncome: "" },
];

const initialWitnesses: Witness[] = [
  {
    name: "",
    parentName: "",
    address: "",
    department: "",
    position: "",
    applicantRelation: "",
    applicantAddress: "",
    knownIncome: "",
    date: "",
  },
  {
    name: "",
    parentName: "",
    address: "",
    department: "",
    position: "",
    applicantRelation: "",
    applicantAddress: "",
    knownIncome: "",
    date: "",
  },
];

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  inputMode?: "text" | "numeric" | "decimal" | "tel";
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <input
        className={styles.fieldInput}
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
      />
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
              className="sr-only"
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PrintValue({ value }: { value?: string | number }) {
  return <span className={styles.printValue}>{value || "\u00a0"}</span>;
}

function formattedAmount(value: number) {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

function amountValue(value: string) {
  const parsed = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function IncomeDeclarationForm() {
  const [applicant, setApplicant] = useState(initialApplicant);
  const [family, setFamily] = useState(initialFamily);
  const [land, setLand] = useState(initialLand);
  const [otherIncome, setOtherIncome] = useState(initialOtherIncome);
  const [witnesses, setWitnesses] = useState(initialWitnesses);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  function updateApplicant<K extends keyof Applicant>(key: K, value: Applicant[K]) {
    setApplicant((current) => ({ ...current, [key]: value }));
  }

  function updateFamily(
    id: string,
    key: Exclude<keyof FamilyMember, "id">,
    value: string,
  ) {
    setFamily((rows) =>
      rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  }

  function updateLand(id: string, key: Exclude<keyof LandEntry, "id">, value: string) {
    setLand((rows) => rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  }

  function updateOtherIncome(
    id: string,
    key: Exclude<keyof OtherIncome, "id">,
    value: string,
  ) {
    setOtherIncome((rows) =>
      rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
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

  const familyIncomeTotal = family.reduce(
    (total, member) => total + amountValue(member.annualIncome),
    0,
  );
  const landIncomeTotal = land.reduce(
    (total, entry) => total + amountValue(entry.annualIncome),
    0,
  );
  const otherIncomeTotal = otherIncome.reduce(
    (total, entry) => total + amountValue(entry.annualIncome),
    0,
  );
  const grandTotal = familyIncomeTotal + landIncomeTotal + otherIncomeTotal;

  function resetForm() {
    if (!window.confirm("Clear all entered details and start again?")) return;
    setApplicant(initialApplicant);
    setFamily(initialFamily);
    setLand(initialLand);
    setOtherIncome(initialOtherIncome);
    setWitnesses(initialWitnesses);
    setPhoto(null);
    setPhotoError("");
  }

  return (
    <main className={`${styles.printShell} min-h-screen bg-slate-50 text-slate-900`}>
      <div className={`${styles.editor} mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8`}>
        <nav aria-label="Document form navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-blue-700">Home</Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            e-Mitra services
          </Link>
        </nav>

        <header className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-9">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
                <FileText aria-hidden="true" className="h-4 w-4" />
                e-Mitra document assistant
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                आय का घोषणा-पत्र
              </h1>
              <p className="mt-2 text-lg font-medium text-blue-100">
                Income declaration form
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/85">
                Fill the details below, then print the Hindi application, affidavit,
                verification and witness pages together.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                onClick={resetForm}
                type="button"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                Clear form
              </button>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                onClick={() => window.print()}
                type="button"
              >
                <Printer aria-hidden="true" className="h-4 w-4" />
                Print filled form
              </button>
            </div>
          </div>
        </header>

        <div className="mt-5 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-950">
          <span aria-hidden="true" className="mt-0.5 text-lg">🔒</span>
          <p>
            <strong>Your privacy:</strong> information is used only to prepare this printout.
            It is not submitted to or stored by this website. Confirm the latest official
            requirements with e-Mitra before submitting.
          </p>
        </div>

        <div className="mt-8 space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="01" title="आवेदन सम्बन्धी आवश्यक सूचना" subtitle="Applicant details" />

            <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_180px]">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="applicant-name" label="प्रार्थी का नाम / Applicant name" value={applicant.name} onChange={(value) => updateApplicant("name", value)} />
                <Field id="father-name" label="पिता का नाम / Father's name" value={applicant.fatherName} onChange={(value) => updateApplicant("fatherName", value)} />
                <Field id="current-address" label="वर्तमान पता / Current address" value={applicant.currentAddress} onChange={(value) => updateApplicant("currentAddress", value)} />
                <Field id="permanent-address" label="स्थाई पता / Permanent address" value={applicant.permanentAddress} onChange={(value) => updateApplicant("permanentAddress", value)} />
                <Field id="village" label="गांव / शहर / Village or city" value={applicant.village} onChange={(value) => updateApplicant("village", value)} />
                <Field id="tehsil" label="तहसील / Tehsil" value={applicant.tehsil} onChange={(value) => updateApplicant("tehsil", value)} />
                <Field id="district" label="जिला / District" value={applicant.district} onChange={(value) => updateApplicant("district", value)} />
                <Field id="birth-date" label="जन्म दिनांक / Date of birth" type="date" value={applicant.birthDate} onChange={(value) => updateApplicant("birthDate", value)} />
                <Field id="birth-place" label="जन्म स्थान / Place of birth" value={applicant.birthPlace} onChange={(value) => updateApplicant("birthPlace", value)} />
                <Field id="age" label="उम्र / Age" inputMode="numeric" value={applicant.age} onChange={(value) => updateApplicant("age", value)} />
                <Field id="mobile" label="मोबाइल नम्बर / Mobile number" type="tel" inputMode="tel" value={applicant.mobile} onChange={(value) => updateApplicant("mobile", value)} />
                <Field id="religion" label="धर्म / Religion" value={applicant.religion} onChange={(value) => updateApplicant("religion", value)} />
                <Field id="caste" label="जाति / Caste" value={applicant.caste} onChange={(value) => updateApplicant("caste", value)} />
                <Field id="sub-caste" label="उपजाति / Sub-caste" value={applicant.subCaste} onChange={(value) => updateApplicant("subCaste", value)} />
                <Field id="pan" label="पैन कार्ड नम्बर / PAN (if applicable)" value={applicant.pan} onChange={(value) => updateApplicant("pan", value)} />
                <Field id="tin" label="टिन नम्बर / TIN (if applicable)" value={applicant.tin} onChange={(value) => updateApplicant("tin", value)} />
              </div>

              <div>
                <label className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="Applicant photo preview" className="h-40 w-32 rounded-lg object-cover" src={photo} />
                  ) : (
                    <>
                      <Upload aria-hidden="true" className="h-7 w-7 text-slate-500" />
                      <span className="mt-3 text-sm font-semibold text-slate-800">Upload recent photo</span>
                      <span className="mt-1 text-xs text-slate-500">Image file, up to 5 MB</span>
                    </>
                  )}
                  <input accept="image/*" className="sr-only" onChange={handlePhotoChange} type="file" />
                </label>
                {photoError && <p className="mt-2 text-sm text-red-700" role="alert">{photoError}</p>}
                <p className="mt-2 text-center text-xs text-slate-500">नवीनतम फोटो चिपकायें / Applicant photo</p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <ChoiceField label="लिंग / Gender" name="gender" value={applicant.gender} options={["पुरुष / Male", "महिला / Female"]} onChange={(value) => updateApplicant("gender", value)} />
              <ChoiceField label="वैवाहिक स्थिति / Marital status" name="marital" value={applicant.maritalStatus} options={["विवाहित / Married", "अविवाहित / Unmarried"]} onChange={(value) => updateApplicant("maritalStatus", value)} />
              <ChoiceField label="राजस्थान के मूल निवासी? / Rajasthan resident?" name="resident" value={applicant.rajasthanResident} options={["हाँ / Yes", "नहीं / No"]} onChange={(value) => updateApplicant("rajasthanResident", value)} />
              <ChoiceField label="आयकरदाता? / Income tax payer?" name="taxpayer" value={applicant.incomeTaxPayer} options={["हाँ / Yes", "नहीं / No"]} onChange={(value) => updateApplicant("incomeTaxPayer", value)} />
            </div>
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
              If PAN/TIN applies, attach the latest relevant return as requested in the paper form.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="02" title="परिवार के सदस्य व उनकी वार्षिक आय" subtitle="Family members and annual income" />
            <div className="mt-6 space-y-4">
              {family.map((member, index) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4" key={member.id}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800">Member {index + 1}</h3>
                    {family.length > 1 && <RemoveButton label={`Remove family member ${index + 1}`} onClick={() => setFamily((rows) => rows.filter((row) => row.id !== member.id))} />}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Field id={`${member.id}-name`} label="नाम / Name" value={member.name} onChange={(value) => updateFamily(member.id, "name", value)} />
                    <Field id={`${member.id}-age`} label="उम्र / Age" inputMode="numeric" value={member.age} onChange={(value) => updateFamily(member.id, "age", value)} />
                    <Field id={`${member.id}-relation`} label="मुखिया से संबंध / Relation" value={member.relation} onChange={(value) => updateFamily(member.id, "relation", value)} />
                    <Field id={`${member.id}-occupation`} label="आय / व्यवसाय / Occupation" value={member.occupation} onChange={(value) => updateFamily(member.id, "occupation", value)} />
                    <Field id={`${member.id}-income`} label="वार्षिक आय (₹) / Annual income" inputMode="decimal" value={member.annualIncome} onChange={(value) => updateFamily(member.id, "annualIncome", value)} />
                  </div>
                </div>
              ))}
              <AddButton label="Add family member" onClick={() => setFamily((rows) => [...rows, { id: crypto.randomUUID(), name: "", age: "", relation: "", occupation: "", annualIncome: "" }])} />
            </div>
            <div className="mt-5 grid gap-3 rounded-xl bg-blue-50 p-4 sm:grid-cols-2">
              <TotalLine label="Family members' annual income" amount={familyIncomeTotal} />
              <TotalLine label="Other sources (rent, interest, pension, shares, mutual funds)" amount={otherIncomeTotal} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="03" title="शपथ-पत्र — परिवार, भूमि एवं अन्य आय" subtitle="Affidavit: household, land and other income" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ChoiceField label="आवेदक का संबंध / Deponent's relation" name="affidavit-relation" value={applicant.affidavitRelation} options={["पुत्र / Son", "पुत्री / Daughter", "पत्नी / Wife"]} onChange={(value) => updateApplicant("affidavitRelation", value)} />
              <Field id="affidavit-age" label="उम्र / Age" inputMode="numeric" value={applicant.affidavitAge} onChange={(value) => updateApplicant("affidavitAge", value)} />
              <Field id="affidavit-year" label="आय का वर्ष / Income year" value={applicant.affidavitYear} onChange={(value) => updateApplicant("affidavitYear", value)} />
              <Field id="affidavit-address" label="निवास का पूर्ण पता / Full residence address" value={applicant.affidavitAddress} onChange={(value) => updateApplicant("affidavitAddress", value)} />
              <Field id="affidavit-tehsil" label="तहसील / Tehsil" value={applicant.affidavitTehsil} onChange={(value) => updateApplicant("affidavitTehsil", value)} />
              <Field id="affidavit-district" label="जिला / District" value={applicant.affidavitDistrict} onChange={(value) => updateApplicant("affidavitDistrict", value)} />
              <Field id="affidavit-state" label="राज्य / State" value={applicant.affidavitState} onChange={(value) => updateApplicant("affidavitState", value)} />
            </div>

            <h3 className="mt-8 text-base font-bold text-slate-900">परिवार के सदस्यों की आय / Family income details</h3>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
              <table className={styles.entryTable}>
                <thead><tr><th>क्र.सं.</th><th>सदस्य का नाम</th><th>व्यवसाय</th><th>प्रार्थी से संबंध</th><th>वार्षिक आय (₹)</th></tr></thead>
                <tbody>
                  {family.map((member, index) => (
                    <tr key={member.id}><td>{index + 1}</td><td><input aria-label={`Member ${index + 1} name`} value={member.name} onChange={(event) => updateFamily(member.id, "name", event.target.value)} /></td><td><input aria-label={`Member ${index + 1} occupation`} value={member.occupation} onChange={(event) => updateFamily(member.id, "occupation", event.target.value)} /></td><td><input aria-label={`Member ${index + 1} relation`} value={member.relation} onChange={(event) => updateFamily(member.id, "relation", event.target.value)} /></td><td><input aria-label={`Member ${index + 1} annual income`} inputMode="decimal" value={member.annualIncome} onChange={(event) => updateFamily(member.id, "annualIncome", event.target.value)} /></td></tr>
                  ))}
                  <tr className={styles.totalRow}><td colSpan={4}>योग / Total</td><td>₹ {formattedAmount(familyIncomeTotal)}</td></tr>
                </tbody>
              </table>
            </div>

            <h3 className="mt-8 text-base font-bold text-slate-900">भूमि / संपत्ति का विवरण / Land or property details</h3>
            <div className="mt-3 space-y-3">
              {land.map((entry, index) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4" key={entry.id}>
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-800">Property {index + 1}</h4>
                    {land.length > 1 && <RemoveButton label={`Remove property ${index + 1}`} onClick={() => setLand((rows) => rows.filter((row) => row.id !== entry.id))} />}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Field id={`${entry.id}-village`} label="गांव का नाम / Village" value={entry.village} onChange={(value) => updateLand(entry.id, "village", value)} />
                    <Field id={`${entry.id}-tehsil`} label="तहसील / Tehsil" value={entry.tehsil} onChange={(value) => updateLand(entry.id, "tehsil", value)} />
                    <Field id={`${entry.id}-khasra`} label="खसरा नम्बर / Khasra no." value={entry.khasra} onChange={(value) => updateLand(entry.id, "khasra", value)} />
                    <Field id={`${entry.id}-area`} label="रकबा / Area" value={entry.area} onChange={(value) => updateLand(entry.id, "area", value)} />
                    <Field id={`${entry.id}-irrigation`} label="सिंचित / असिंचित / Irrigation" value={entry.irrigation} onChange={(value) => updateLand(entry.id, "irrigation", value)} />
                    <Field id={`${entry.id}-income`} label="वार्षिक आय (₹) / Annual income" inputMode="decimal" value={entry.annualIncome} onChange={(value) => updateLand(entry.id, "annualIncome", value)} />
                  </div>
                </div>
              ))}
              <AddButton label="Add land / property" onClick={() => setLand((rows) => [...rows, { id: crypto.randomUUID(), village: "", tehsil: "", khasra: "", area: "", irrigation: "", annualIncome: "" }])} />
            </div>

            <h3 className="mt-8 text-base font-bold text-slate-900">अन्य स्रोत से आय / Income from other sources</h3>
            <div className="mt-3 space-y-3">
              {otherIncome.map((entry, index) => (
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-end" key={entry.id}>
                  <span className="pb-3 text-sm font-bold text-slate-600">Source {index + 1}</span>
                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    <Field id={`${entry.id}-source`} label="आय का स्रोत / Source (rent, pension, etc.)" value={entry.source} onChange={(value) => updateOtherIncome(entry.id, "source", value)} />
                    <Field id={`${entry.id}-amount`} label="वार्षिक आय (₹) / Annual income" inputMode="decimal" value={entry.annualIncome} onChange={(value) => updateOtherIncome(entry.id, "annualIncome", value)} />
                  </div>
                  {otherIncome.length > 1 && <RemoveButton label={`Remove income source ${index + 1}`} onClick={() => setOtherIncome((rows) => rows.filter((row) => row.id !== entry.id))} />}
                </div>
              ))}
              <AddButton label="Add income source" onClick={() => setOtherIncome((rows) => [...rows, { id: crypto.randomUUID(), source: "", annualIncome: "" }])} />
            </div>
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <TotalLine label="Total annual family income (members + land + other sources)" amount={grandTotal} />
              <p className="mt-1 text-xs text-emerald-900">This is calculated automatically from the rows above.</p>
            </div>
            <div className="mt-4">
              <Field id="total-income-words" label="कुल आय अक्षरों में / Total income in words" value={applicant.totalIncomeWords} onChange={(value) => updateApplicant("totalIncomeWords", value)} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="04" title="सत्यापन एवं प्रमाणीकरण" subtitle="Verification and certification" />
            <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              I solemnly declare that the information given above is true to the best of my
              knowledge and belief. No material fact has been concealed. I understand that
              a false declaration may attract legal consequences.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="verification-place" label="स्थान / Place" value={applicant.verificationPlace} onChange={(value) => updateApplicant("verificationPlace", value)} />
              <Field id="verification-date" label="दिनांक / Date" type="date" value={applicant.verificationDate} onChange={(value) => updateApplicant("verificationDate", value)} />
            </div>
            <h3 className="mt-7 text-base font-bold text-slate-900">प्रमाणित करने वाले अधिकारी का विवरण / Certifying officer</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field id="certifier-name" label="शपथकर्ता का नाम / Deponent name" value={applicant.certifierName} onChange={(value) => updateApplicant("certifierName", value)} />
              <Field id="certifier-father" label="पिता का नाम / Father's name" value={applicant.certifierFatherName} onChange={(value) => updateApplicant("certifierFatherName", value)} />
              <Field id="certifier-caste" label="जाति / Caste" value={applicant.certifierCaste} onChange={(value) => updateApplicant("certifierCaste", value)} />
              <Field id="certifier-age" label="उम्र / Age" inputMode="numeric" value={applicant.certifierAge} onChange={(value) => updateApplicant("certifierAge", value)} />
              <Field id="certifier-address" label="निवास / Residence" value={applicant.certifierAddress} onChange={(value) => updateApplicant("certifierAddress", value)} />
              <Field id="identified-by" label="पहचानकर्ता / Identified by" value={applicant.identifiedBy} onChange={(value) => updateApplicant("identifiedBy", value)} />
              <Field id="certifier-place" label="स्थान / Place" value={applicant.certifierPlace} onChange={(value) => updateApplicant("certifierPlace", value)} />
              <Field id="certifier-date" label="दिनांक / Date" type="date" value={applicant.certifierDate} onChange={(value) => updateApplicant("certifierDate", value)} />
              <Field id="certifying-officer" label="अधिकारी का नाम व पद / Officer name and designation" value={applicant.certifyingOfficer} onChange={(value) => updateApplicant("certifyingOfficer", value)} />
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">Officer signature and official seal are to be completed by the certifying authority.</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeading number="05" title="उत्तरदायी व्यक्तियों के साक्ष्य प्रमाण-पत्र" subtitle="Responsible witness certificates" />
            <p className="mt-4 text-sm leading-6 text-slate-600">
              The sample form lists eligible witnesses such as elected representatives, gazetted
              officers, district or village officials, school headmasters, and specified health
              or development officers. Confirm the current accepted list before submission.
            </p>
            <div className="mt-6 grid gap-5 xl:grid-cols-2">
              {witnesses.map((witness, index) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5" key={index}>
                  <h3 className="mb-4 text-base font-bold text-slate-900">Witness {index + 1} / गवाह {index + 1}</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id={`witness-${index}-name`} label="गवाह का नाम / Witness name" value={witness.name} onChange={(value) => updateWitness(index, "name", value)} />
                    <Field id={`witness-${index}-parent`} label="अभिभावक का नाम / Parent name" value={witness.parentName} onChange={(value) => updateWitness(index, "parentName", value)} />
                    <Field id={`witness-${index}-address`} label="निवास / Address" value={witness.address} onChange={(value) => updateWitness(index, "address", value)} />
                    <Field id={`witness-${index}-department`} label="विभाग / Department" value={witness.department} onChange={(value) => updateWitness(index, "department", value)} />
                    <Field id={`witness-${index}-position`} label="पद / Position" value={witness.position} onChange={(value) => updateWitness(index, "position", value)} />
                    <Field id={`witness-${index}-applicant-relation`} label="आवेदक से संबंध / Knows applicant as" value={witness.applicantRelation} onChange={(value) => updateWitness(index, "applicantRelation", value)} />
                    <Field id={`witness-${index}-applicant-address`} label="आवेदक का निवास / Applicant address" value={witness.applicantAddress} onChange={(value) => updateWitness(index, "applicantAddress", value)} />
                    <Field id={`witness-${index}-income`} label="आवेदक की वार्षिक आय (₹) / Known annual income" inputMode="decimal" value={witness.knownIncome} onChange={(value) => updateWitness(index, "knownIncome", value)} />
                    <Field id={`witness-${index}-date`} label="दिनांक / Date" type="date" value={witness.date} onChange={(value) => updateWitness(index, "date", value)} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:p-6">
          <p className="text-sm leading-6 text-slate-600">Review all details before printing. Signatures, photo verification and official certification may still need to be completed in person.</p>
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
          <PrintHeader appendix="परिशिष्ट - आई" title="आय का घोषणा-पत्र" />
          <p className={styles.printSubheading}>आवेदन सम्बन्धी आवश्यक सूचना (वैकल्पिक बिन्दु √ से चयन करें)</p>
          <div className={styles.applicationIntro}>
            <div className={styles.applicationFields}>
              <PrintLine label="01. प्रार्थी का नाम" value={applicant.name} />
              <PrintLine label="02. पिता का नाम" value={applicant.fatherName} />
              <PrintLine label="03 (क). वर्तमान पता" value={applicant.currentAddress} />
              <PrintLine label="03 (ख). स्थाई पता" value={applicant.permanentAddress} />
            </div>
            <div className={styles.photoBox}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="आवेदक का फोटो" src={photo} />
              ) : (
                <span>नवीनतम फोटो<br />चिपकायें</span>
              )}
            </div>
          </div>
          <div className={styles.printGridThree}>
            <PrintLine label="04. गांव / शहर" value={applicant.village} />
            <PrintLine label="तहसील" value={applicant.tehsil} />
            <PrintLine label="जिला" value={applicant.district} />
            <PrintLine label="05. जन्म दिनांक" value={applicant.birthDate} />
            <PrintLine label="जन्म स्थान" value={applicant.birthPlace} />
            <PrintLine label="उम्र" value={applicant.age} />
            <PrintLine label="06. लिंग" value={applicant.gender} />
            <PrintLine label="वैवाहिक स्थिति" value={applicant.maritalStatus} />
            <PrintLine label="07. धर्म / जाति / उपजाति" value={[applicant.religion, applicant.caste, applicant.subCaste].filter(Boolean).join(" / ")} />
            <PrintLine label="08. राजस्थान के मूल निवासी" value={applicant.rajasthanResident} />
            <PrintLine label="09. आयकरदाता" value={applicant.incomeTaxPayer} />
            <PrintLine label="10. मोबाइल नम्बर" value={applicant.mobile} />
          </div>
          <p className={styles.printParagraph}>11. पैन कार्ड होने की दशा में पैन कार्ड नम्बर <PrintValue value={applicant.pan} /> एवं आयकर विभाग की रिटर्न की अद्यतन प्रति संलग्न करें।</p>
          <p className={styles.printParagraph}>12. टिन नम्बर होने की दशा में टिन नम्बर <PrintValue value={applicant.tin} /> एवं वाणिज्य कर विभाग की रिटर्न की अद्यतन प्रति संलग्न करें।</p>
          <h2 className={styles.printSectionTitle}>13. परिवार के सदस्य व उनकी वार्षिक आय का विवरण</h2>
          <table className={styles.printTable}>
            <thead><tr><th>क्र.सं.</th><th>सदस्य का नाम</th><th>उम्र</th><th>मुखिया से सम्बन्ध</th><th>आय / व्यवसाय व उसकी प्रकृति</th><th>वार्षिक आय (रुपये)</th></tr></thead>
            <tbody>
              {(family.length ? family : initialFamily).map((member, index) => (
                <tr key={member.id}><td>{index + 1}</td><td><PrintValue value={member.name} /></td><td><PrintValue value={member.age} /></td><td><PrintValue value={member.relation} /></td><td><PrintValue value={member.occupation} /></td><td><PrintValue value={member.annualIncome} /></td></tr>
              ))}
              <tr className={styles.printTotal}><td colSpan={5}>कुल पारिवारिक आय</td><td>₹ {formattedAmount(familyIncomeTotal)}</td></tr>
            </tbody>
          </table>
          <p className={styles.printParagraph}>अन्य स्रोत से आय (मकान किराया, ब्याज, पेंशन, शेयर, म्यूचुअल फण्ड): <strong>₹ {formattedAmount(otherIncomeTotal)}</strong></p>
          <p className={styles.printParagraph}>14. मैं तस्दीक करता / करती हूँ कि उपरोक्त विवरण मेरी जानकारी एवं विश्वास के अनुसार सही हैं। दिनांक: <PrintValue value={applicant.declarationDate} /> स्थान: <PrintValue value={applicant.declarationPlace} /></p>
          <Signature label="प्रार्थी के हस्ताक्षर" />
          <PrintPageNumber number="1" />
        </PrintPage>

        <PrintPage>
          <PrintHeader appendix="परिशिष्ट - जे" title="शपथ पत्र" />
          <div className={styles.affidavitIntro}>
            <p>मैं <PrintValue value={applicant.name} /> <PrintValue value={applicant.affidavitRelation || "पुत्र / पुत्री"} /> श्री <PrintValue value={applicant.fatherName} /> उम्र <PrintValue value={applicant.affidavitAge || applicant.age} /> वर्ष, निवासी <PrintValue value={applicant.affidavitAddress || applicant.permanentAddress} /> तहसील <PrintValue value={applicant.affidavitTehsil || applicant.tehsil} /> जिला <PrintValue value={applicant.affidavitDistrict || applicant.district} /> राज्य <PrintValue value={applicant.affidavitState || "राजस्थान"} /> शपथपूर्वक निम्न बयान करता / करती हूँ कि:</p>
            <p>01. यह है कि मुझे व मेरे परिवार की वार्षिक आय (वर्ष <PrintValue value={applicant.affidavitYear} />) के प्रमाण स्वरूप यह घोषणा कर रहा / रही हूँ।</p>
            <p>02. यह है कि मुझे व मेरे परिवार की वार्षिक आय की तथ्यात्मक जानकारी निम्नानुसार है:</p>
          </div>
          <table className={styles.printTable}>
            <thead><tr><th>क्र.सं.</th><th>परिवार के सदस्य का नाम</th><th>व्यवसाय</th><th>प्रार्थी से सम्बन्ध</th><th>वार्षिक आय (रुपये में)</th></tr></thead>
            <tbody>
              {(family.length ? family : initialFamily).map((member, index) => (
                <tr key={member.id}><td>{index + 1}</td><td><PrintValue value={member.name} /></td><td><PrintValue value={member.occupation} /></td><td><PrintValue value={member.relation} /></td><td><PrintValue value={member.annualIncome} /></td></tr>
              ))}
              <tr className={styles.printTotal}><td colSpan={4}>योग</td><td>₹ {formattedAmount(familyIncomeTotal)}</td></tr>
            </tbody>
          </table>
          <p className={styles.printParagraph}>परिवार के सदस्यों द्वारा धारित भूमि / संपत्ति का विवरण इस प्रकार है:</p>
          <table className={styles.printTable}>
            <thead><tr><th>गांव का नाम</th><th>तहसील</th><th>खसरा नम्बर</th><th>रकबा</th><th>सिंचित / असिंचित</th><th>वार्षिक आय</th></tr></thead>
            <tbody>
              {(land.length ? land : initialLand).map((entry) => (
                <tr key={entry.id}><td><PrintValue value={entry.village} /></td><td><PrintValue value={entry.tehsil} /></td><td><PrintValue value={entry.khasra} /></td><td><PrintValue value={entry.area} /></td><td><PrintValue value={entry.irrigation} /></td><td><PrintValue value={entry.annualIncome} /></td></tr>
              ))}
              <tr className={styles.printTotal}><td colSpan={5}>भूमि से कुल वार्षिक आय</td><td>₹ {formattedAmount(landIncomeTotal)}</td></tr>
            </tbody>
          </table>
          <PrintPageNumber number="2" />
        </PrintPage>

        <PrintPage>
          <PrintHeader appendix="परिशिष्ट - जे (जारी)" title="शपथ पत्र — आय का विवरण" />
          <p className={styles.printParagraph}>04. परिवार में अन्य स्रोत से आय निम्न प्रकार है:</p>
          <table className={styles.printTable}>
            <thead><tr><th>क्र.सं.</th><th>आय के अन्य स्रोत (किराया, ब्याज, पेंशन, शेयर, म्यूचुअल फण्ड आदि)</th><th>वार्षिक आय</th></tr></thead>
            <tbody>
              {(otherIncome.length ? otherIncome : initialOtherIncome).map((entry, index) => (
                <tr key={entry.id}><td>{index + 1}</td><td><PrintValue value={entry.source} /></td><td><PrintValue value={entry.annualIncome} /></td></tr>
              ))}
              <tr className={styles.printTotal}><td colSpan={2}>कुल समस्त वार्षिक आय</td><td>₹ {formattedAmount(otherIncomeTotal)}</td></tr>
            </tbody>
          </table>
          <div className={styles.printTotalBox}>
            <strong>परिवार की कुल / समस्त वार्षिक आय:</strong>
            <span>₹ {formattedAmount(grandTotal)}</span>
            <span>अक्षरे: <PrintValue value={applicant.totalIncomeWords} /> रुपये</span>
          </div>
          <div className={styles.printDeclarations}>
            <p>05. मैं शपथपूर्वक घोषित करता / करती हूँ कि उपरोक्तानुसार मेरे परिवार की कुल / समस्त वार्षिक आय सही है।</p>
            <p>06. मेरे परिवार के किसी सदस्य ने विगत में उक्त अंकित वार्षिक आय से भिन्न आय किसी प्रयोजनार्थ नहीं दर्शायी है तथा इस बाबत कोई आय प्रमाण-पत्र प्राप्त नहीं किया है।</p>
            <p>07. यह तथ्य मेरी जानकारी में है कि इस शपथ पत्र में अंकित तथ्य एवं शपथपूर्वक उदघोषित वार्षिक आय का गलत अथवा मिथ्या होना भारतीय दण्ड संहिता के अन्तर्गत दण्डनीय अपराध है।</p>
          </div>
          <Signature label="हस्ताक्षर शपथकर्ता" />
          <PrintPageNumber number="3" />
        </PrintPage>

        <PrintPage>
          <PrintHeader title="सत्यापन एवं प्रमाणीकरण" />
          <h2 className={styles.printSectionTitle}>सत्यापन</h2>
          <p className={styles.printParagraph}>मैं शपथपूर्वक घोषणा करता / करती हूँ कि शपथ पत्र की क्रम संख्या 1 से 7 मेरी निजी जानकारी से लिखवाया गया है जो सही है। इसमें कोई तथ्य नहीं छुपाया गया है और न ही असत्य लिखा है। ईश्वर साक्षी है।</p>
          <Signature label="हस्ताक्षर शपथकर्ता" />
          <h3 className={styles.printSectionTitle}>हस्ताक्षर पहचानकर्ता</h3>
          <div className={styles.identifierLines}>
            <p>1. <PrintValue value={applicant.identifiedBy} /></p>
            <p>2. <PrintValue /></p>
            <span>(नाम, पता, स्थान व दिनांक सहित)</span>
          </div>
          <h2 className={styles.printSectionTitle}>प्रमाणीकरण</h2>
          <p className={styles.printParagraph}>उपरोक्त शपथकर्ता नाम <PrintValue value={applicant.certifierName || applicant.name} /> पिता का नाम <PrintValue value={applicant.certifierFatherName || applicant.fatherName} /> जाति <PrintValue value={applicant.certifierCaste || applicant.caste} /> उम्र <PrintValue value={applicant.certifierAge || applicant.age} /> वर्ष, निवासी <PrintValue value={applicant.certifierAddress || applicant.permanentAddress} /> ने मेरे समक्ष उपस्थित होकर शपथपूर्वक उक्तानुसार अभिकथन किया है जिसे प्रमाणित किया जाता है। प्रार्थी की पहचान <PrintValue value={applicant.identifiedBy} /> के द्वारा की गई।</p>
          <div className={styles.printGridThree}>
            <PrintLine label="स्थान" value={applicant.certifierPlace} />
            <PrintLine label="दिनांक" value={applicant.certifierDate} />
            <PrintLine label="अधिकारी का नाम व पद" value={applicant.certifyingOfficer} />
          </div>
          <Signature label="प्रमाणीकरण अधिकारी (कार्यपालक मजिस्ट्रेट / नोटरी पब्लिक) — हस्ताक्षर व मुहर" />
          <PrintPageNumber number="4" />
        </PrintPage>

        <PrintPage>
          <PrintHeader appendix="परिशिष्ट - के" title="उत्तरदायी व्यक्तियों के साक्ष्य प्रमाण-पत्र" />
          {witnesses.map((witness, index) => (
            <section className={styles.witnessCertificate} key={index}>
              <h2>({index === 0 ? "i" : "ii"}) गवाह</h2>
              <p>मैं <PrintValue value={witness.name} /> पुत्र / पुत्री श्री <PrintValue value={witness.parentName} /> निवासी <PrintValue value={witness.address} /> विभाग का नाम <PrintValue value={witness.department} /> पद <PrintValue value={witness.position} /> पर कार्यरत हूँ एवं शपथपूर्वक बयान करता / करती हूँ कि प्रार्थी / प्रार्थिया <PrintValue value={applicant.name} /> पुत्र / पुत्री श्री <PrintValue value={applicant.fatherName} /> निवासी <PrintValue value={witness.applicantAddress || applicant.permanentAddress} /> को भली प्रकार जानता / जानती हूँ और उनका मुझसे संबंध <PrintValue value={witness.applicantRelation} /> है। इनकी वार्षिक आय ₹ <PrintValue value={witness.knownIncome || formattedAmount(grandTotal)} /> है, इसके अलावा प्रार्थी के पास आय का कोई अन्य स्रोत नहीं है।</p>
              <div className={styles.witnessSignature}>
                <span>हस्ताक्षर / उत्तरदायी गवाह</span>
                <span>नाम: <PrintValue value={witness.name} /></span>
                <span>दिनांक: <PrintValue value={witness.date} /></span>
              </div>
            </section>
          ))}
          <p className={styles.printNote}>नोट: आवेदक का नवीनतम फोटो आवेदन पत्र में दिए गए स्थान पर चिपकायें (स्टेपल न करें) तथा उसे अभिशंसा करने वाले उत्तरदायी व्यक्ति से सत्यापित करवायें।</p>
          <PrintPageNumber number="5" />
        </PrintPage>
      </div>
    </main>
  );
}

function SectionHeading({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) {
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

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
      onClick={onClick}
      type="button"
    >
      <Plus aria-hidden="true" className="h-4 w-4" />
      {label}
    </button>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 transition hover:bg-red-50"
      onClick={onClick}
      title={label}
      type="button"
    >
      <Trash2 aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}

function TotalLine({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <strong className="shrink-0 text-slate-950">₹ {formattedAmount(amount)}</strong>
    </div>
  );
}

function PrintPage({ children }: { children: React.ReactNode }) {
  return <section className={styles.printPage}>{children}</section>;
}

function PrintHeader({ appendix, title }: { appendix?: string; title: string }) {
  return (
    <header className={styles.printHeader}>
      {appendix && <p>{appendix}</p>}
      <h1>{title}</h1>
      <span />
    </header>
  );
}

function PrintPageNumber({ number }: { number: string }) {
  return <div className={styles.pageNumber}>पृष्ठ {number}</div>;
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
      <i />
    </div>
  );
}
