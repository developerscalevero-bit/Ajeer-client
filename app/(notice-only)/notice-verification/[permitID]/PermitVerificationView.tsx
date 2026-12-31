"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage, type Locale } from "@/app/providers/LanguageProvider";
import GoogleText from "@/app/shared/GoogleText";

export type Permit = {
  _id?: string;
  permitID?: string;
  permitNumber?: string;
  permitType?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  workerName?: string;
  iqamaNumber?: string;
  nationality?: string;
  profession?: string;
  gender?: string;
  birthDate?: string;
  companyNumber?: string;
  companyName?: string;
};

type TextPair = { en: string; ar: string };
type Value = {
  value?: string;
  preserve?: boolean;
  translations?: Record<string, string>;
};
type Field = Value & { label: TextPair };
type Section = { title: TextPair; fields: Field[] };
type ViewError = "network" | "not_found" | null;

const permitTypes = {
  work: "عمل",
  "ajeer contract permit": "تصريح تعاقد أجير",
  "employee contract permit": "تصريح تعاقد أجير",
  "employe contact permit": "تصريح تعاقد أجير",
  "employer contact permit": "تصريح تعاقد أجير",
  temporary: "مؤقت",
};

const nationalities = {
  bangladeshi: "بنغلاديشي",
  egyptian: "مصري",
  filipino: "فلبيني",
  indian: "هندي",
  nepali: "نيبالي",
  pakistani: "باكستاني",
  saudi: "سعودي",
  sudanese: "سوداني",
  yemeni: "يمني",
};

const professions = {
  driver: "سائق",
  "loading and unloading agent": "عامل تحميل وتنزيل",
  "loading and unloading worker": "عامل تحميل وتنزيل",
  "loading and uploading": "عامل تحميل وتنزيل",
};

const genders = { male: "ذكر", female: "أنثى" };
const establishmentNames = { ajeer: "أجير", ajir: "أجير" };

function PermitValue({
  value,
  preserve,
  translations,
  locale,
  useGoogle,
}: Value & {
  locale: Locale;
  useGoogle: boolean;
}) {
  const text = value?.trim();
  if (!text) return <>-</>;

  if (preserve) {
    return (
      <bdi dir="ltr" translate="no" className="notranslate">
        {text}
      </bdi>
    );
  }

  const key = text.toLowerCase();
  const localized =
    locale === "ar" && translations && Object.hasOwn(translations, key)
      ? translations[key]
      : undefined;

  if (localized) return <bdi>{localized}</bdi>;

  const containsArabic = /\p{Script=Arabic}/u.test(text);
  const source = containsArabic ? "ar" : "en";
  if (!useGoogle || source === locale) return <bdi lang={source}>{text}</bdi>;

  return <GoogleText text={text} target={locale} fallbackLang={source} />;
}

export default function PermitVerificationView({
  permit,
  error,
}: {
  permit: Permit | null;
  error: ViewError;
}) {
  const { locale, isArabic, isGoogleTranslated } = useLanguage();
  const dir = isArabic ? "rtl" : "ltr";

  if (error || !permit) {
    const message =
      error === "network"
        ? { en: "Could not connect to the permits server.", ar: "تعذّر الاتصال بخادم التصاريح." }
        : { en: "Permit not found.", ar: "لم يتم العثور على التصريح." };
    return (
      <section lang={locale} dir={dir} className="min-h-[60vh] p-5">
        <div className="mx-auto max-w-3xl">
          <div className="alert alert-error">{message[locale]}</div>
          <Link href="/" className="link link-primary mt-4 inline-block">
            {isArabic ? "العودة" : "Go back"}
          </Link>
        </div>
      </section>
    );
  }

  const sections: Section[] = [
    {
      title: { en: "Permit data", ar: "بيانات التصريح" },
      fields: [
        { label: { en: "Permit number", ar: "رقم التصريح" }, value: permit.permitNumber, preserve: true },
        { label: { en: "Type of permit", ar: "نوع التصريح" }, value: permit.permitType, translations: permitTypes },
        { label: { en: "Declaration start date", ar: "تاريخ بداية التصريح" }, value: permit.startDate, preserve: true },
        { label: { en: "Declaration expiry date", ar: "تاريخ انتهاء التصريح" }, value: permit.endDate, preserve: true },
      ],
    },
    {
      title: { en: "Employee data", ar: "بيانات العامل" },
      fields: [
        { label: { en: "Name of the worker", ar: "اسم العامل" }, value: permit.workerName, preserve: true },
        { label: { en: "ID/Residence number", ar: "رقم الهوية / الإقامة" }, value: permit.iqamaNumber, preserve: true },
        { label: { en: "Nationality", ar: "الجنسية" }, value: permit.nationality, translations: nationalities },
        { label: { en: "Profession", ar: "المهنة" }, value: permit.profession, translations: professions },
        { label: { en: "Sex", ar: "الجنس" }, value: permit.gender, translations: genders },
        { label: { en: "Date of birth", ar: "تاريخ الميلاد" }, value: permit.birthDate, preserve: true },
      ],
    },
    {
      title: { en: "Facility data", ar: "بيانات المنشأة" },
      fields: [
        { label: { en: "Establishment number", ar: "رقم المنشأة" }, value: permit.companyNumber, preserve: true },
        {
          label: { en: "Name of establishment", ar: "اسم المنشأة" },
          value: permit.companyName,
          translations: establishmentNames,
        },
      ],
    },
  ];

  const status = permit.status?.trim().toLowerCase().replace(/\s*\/\s*/g, "/") ?? "";
  const valid = ["valid", "active", "valid/active", "active/valid", "ساري", "فعال", "فعّال", "ساري/فعال", "ساري/فعّال"].includes(status);

  return (
    <section lang={locale} dir={dir} className="px-3 py-6 font-sans text-[#18232b] sm:px-6 sm:py-9">
      <article className="mx-auto max-w-[1024px] overflow-hidden rounded-sm border border-[#c8d0d5] bg-[#fbfcfc] [--permit-rule:#c8d0d5]">
        <header
          dir="ltr"
          className="grid items-stretch border-b border-(--permit-rule) text-center md:grid-cols-[21%_1fr_29%]"
        >
          <div className="order-3 grid place-items-center px-3 pb-4 text-[17px]/[1.5] font-bold md:order-1 md:border-r md:border-(--permit-rule) md:py-4">
            <span dir={dir} className={valid ? "text-[#12684d]" : "text-slate-600"}>
              {valid ? (isArabic ? "ساري / فعال" : "Valid/Active") : (
                <PermitValue
                  value={permit.status}
                  translations={{ expired: "منتهي", inactive: "غير فعال" }}
                  locale={locale}
                  useGoogle={isGoogleTranslated}
                />
              )}
            </span>
          </div>
          <h1 dir={dir} className="order-2 grid place-items-center px-4 py-4 text-[24px]/[1.35] font-bold md:text-[30px]/[1.35]">
            {isArabic ? "التحقق من تصريح أجير" : "Checking the employee's permit"}
          </h1>
          <div className="order-1 flex items-center justify-center gap-4 px-4 pt-4 md:order-3 md:min-h-[122px] md:border-l md:border-(--permit-rule) md:py-4">
            <Image src="/4.png" alt={isArabic ? "وزارة الموارد البشرية والتنمية الاجتماعية" : "Ministry of Human Resources and Social Development"} width={308} height={114} className="h-auto w-[128px] min-w-0 object-contain md:w-[158px]" />
            <Image src="/5.png" alt={isArabic ? "أجير" : "Ajeer"} width={180} height={152} className="h-auto w-[64px] min-w-0 object-contain md:w-[74px]" />
          </div>
        </header>

        <div className="px-3 pb-3 sm:px-4 sm:pb-4">
          <p className="pt-8 pb-7 text-center text-[15px]/[1.9] md:pt-15 md:pb-10 md:text-[18px]/[1.9]">
            {isArabic ? "تم التحقق من التصريح بنجاح" : "The permit has been successfully verified."}
          </p>
          <div className="border border-(--permit-rule)">
            {sections.map(({ title, fields }) => (
              <section key={title.en} className="border-t border-(--permit-rule) first:border-t-0">
                <h2 className="bg-[#e7edef] px-2 py-3 text-center text-[17px]/[1.45] font-bold md:py-3.5 md:text-[19px]/[1.45]">
                  {title[locale]}
                </h2>
                <dl dir="rtl" className="grid text-[15px]/[1.45] md:grid-cols-2 md:text-[17px]/[1.45]">
                  {fields.map((field) => (
                    <div
                      key={field.label.en}
                      className="grid grid-cols-2 border-t border-(--permit-rule) md:even:border-s"
                    >
                      <dt className="grid content-center bg-[#edf1f2] px-2.5 py-2.5 text-right md:px-3">
                        <span dir={dir}>
                          {field.label[locale]}
                        </span>
                      </dt>
                      <dd dir={dir} className="grid min-w-0 place-items-center border-r border-(--permit-rule) px-2.5 py-2.5 text-center font-bold wrap-anywhere md:px-3">
                        <PermitValue
                          value={field.value}
                          preserve={field.preserve}
                          translations={field.translations}
                          locale={locale}
                          useGoogle={isGoogleTranslated}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}
