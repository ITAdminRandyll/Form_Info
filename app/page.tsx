'use client';

import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import styles from './page.module.css';
import { SUBMISSIONS_TABLE, supabase } from '../lib/supabase';

type Language = 'en' | 'si';
type Grade = 'A' | 'B' | 'C' | 'S' | 'W' | '';

type SubjectResult = {
  subject: string;
  grade: Grade;
};

type FormData = {
  language: Language;
  fullName: string;
  alResults: SubjectResult[];
  alYear: string;
  age: string;
  whatsappNumber: string;
  nicNumber: string;
  nvqLevels: number[];
  hasDiploma: boolean;
  hasDegree: boolean;
  workExperience: string;
};

type SubmittedData = Omit<FormData, 'language' | 'alYear' | 'age'> & {
  alYear: number;
  age: number;
};

type FormErrors = Partial<
  Record<
    'fullName' | 'alResults' | 'alYear' | 'age' | 'whatsappNumber' | 'nicNumber' | 'submit',
    string
  >
>;

const grades: Exclude<Grade, ''>[] = ['A', 'B', 'C', 'S', 'W'];
const nvqLevels = [1, 2, 3, 4, 5, 6, 7];
const currentYear = new Date().getFullYear();

const translations = {
  en: {
    badge: 'Randyll Overseas',
    heroTitle: 'Information Form',
    heroText:
      'Share your educational qualifications and contact details with us. Please enter all required information carefully.',
    language: 'Language *',
    english: 'English',
    sinhala: 'සිංහල',
    goToForm: 'Go to Form',
    progressTitle: 'Completion Progress',
    progressHint: 'of 6 required sections completed',
    formEyebrow: 'Application Form',
    formTitle: 'Applicant Information',
    formNote: 'Fields marked with * are required.',
    backToStart: 'Back to Start',
    fullName: 'Full Name *',
    fullNamePlaceholder: 'Enter your full name',
    alResults: 'A/L Results *',
    alResultsHint: 'Enter exactly three different subjects and select a grade for each.',
    subject: 'Subject',
    subjectPlaceholder: 'Subject',
    grade: 'Grade',
    alYear: 'A/L Year *',
    alYearPlaceholder: 'e.g. 2024',
    age: 'Age *',
    agePlaceholder: 'Enter your age',
    whatsappNumber: 'WhatsApp Number *',
    whatsappPlaceholder: '077 123 4567 or +94 77 123 4567',
    nicNumber: 'National Identity Card Number *',
    nicPlaceholder: 'Old or new NIC number',
    nvqTitle: 'NVQ Qualifications',
    optional: 'Optional',
    nvqHint: 'Select any levels that apply.',
    nvqLevel: 'NVQ Level',
    otherQualifications: 'Other Qualifications',
    diploma: 'Diploma',
    degree: 'Degree',
    workExperience: 'Work Experience',
    workPlaceholder: 'Briefly describe your work experience',
    reset: 'Reset',
    submit: 'Submit Information',
    submitting: 'Submitting...',
    successTitle: 'Information Submitted Successfully',
    successText: 'Thank you. Your information has been received.',
    summaryFullName: 'Full Name',
    summaryAL: 'A/L Results',
    summaryYear: 'A/L Year',
    summaryAge: 'Age',
    summaryWhatsapp: 'WhatsApp Number',
    summaryNic: 'NIC Number',
    summaryNvq: 'NVQ Qualifications',
    summaryOther: 'Other Qualifications',
    summaryWork: 'Work Experience',
    none: 'None',
    notProvided: 'Not provided',
    validation: {
      fullName: 'Full name is required.',
      alIncomplete: 'Complete all three A/L subjects and grades.',
      alDuplicate: 'Enter three different A/L subjects.',
      alYear: `Enter an A/L year between 1950 and ${currentYear}.`,
      age: 'Enter an age between 16 and 100.',
      whatsapp:
        'Enter a valid Sri Lankan number, such as 0771234567 or +94771234567.',
      nic: 'Enter a valid 12-digit NIC or an old NIC with 9 digits followed by V or X.',
      submit: 'Submission failed. Please check the connection and try again.',
    },
  },
  si: {
    badge: 'Randyll Overseas',
    heroTitle: 'තොරතුරු පෝරමය',
    heroText:
      'ඔබගේ අධ්‍යාපන සුදුසුකම් සහ සම්බන්ධතා තොරතුරු අප වෙත ලබා දෙන්න. අවශ්‍ය සියලු තොරතුරු නිවැරදිව ඇතුළත් කරන්න.',
    language: 'භාෂාව *',
    english: 'English',
    sinhala: 'සිංහල',
    goToForm: 'පෝරමය වෙත යන්න',
    progressTitle: 'සම්පූර්ණ කිරීමේ ප්‍රගතිය',
    progressHint: 'අනිවාර්ය කොටස් 6 න් සම්පූර්ණ කර ඇත',
    formEyebrow: 'අයදුම් පෝරමය',
    formTitle: 'අයදුම්කරුගේ තොරතුරු',
    formNote: '* ලකුණ සහිත කොටස් අනිවාර්ය වේ.',
    backToStart: 'ආරම්භයට යන්න',
    fullName: 'සම්පූර්ණ නම *',
    fullNamePlaceholder: 'ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න',
    alResults: 'අ.පො.ස. උසස් පෙළ ප්‍රතිඵල *',
    alResultsHint: 'වෙනස් විෂයන් තුනක් සහ එක් එක් විෂයට ශ්‍රේණියක් තෝරන්න.',
    subject: 'විෂය',
    subjectPlaceholder: 'විෂය',
    grade: 'ශ්‍රේණිය',
    alYear: 'උසස් පෙළ වර්ෂය *',
    alYearPlaceholder: 'උදා: 2024',
    age: 'වයස *',
    agePlaceholder: 'ඔබගේ වයස ඇතුළත් කරන්න',
    whatsappNumber: 'WhatsApp අංකය *',
    whatsappPlaceholder: '077 123 4567 හෝ +94 77 123 4567',
    nicNumber: 'ජාතික හැඳුනුම්පත් අංකය *',
    nicPlaceholder: 'පැරණි හෝ නව හැඳුනුම්පත් අංකය',
    nvqTitle: 'NVQ සුදුසුකම්',
    optional: 'අත්‍යවශ්‍ය නොවේ',
    nvqHint: 'ඔබට අදාළ මට්ටම් තෝරන්න.',
    nvqLevel: 'NVQ මට්ටම',
    otherQualifications: 'වෙනත් සුදුසුකම්',
    diploma: 'ඩිප්ලෝමාව',
    degree: 'උපාධිය',
    workExperience: 'රැකියා පළපුරුද්ද',
    workPlaceholder: 'ඔබගේ රැකියා පළපුරුද්ද කෙටියෙන් විස්තර කරන්න',
    reset: 'යළි සකසන්න',
    submit: 'තොරතුරු යොමු කරන්න',
    submitting: 'යොමු කරමින්...',
    successTitle: 'තොරතුරු සාර්ථකව යොමු කරන ලදී',
    successText: 'ස්තුතියි. ඔබගේ තොරතුරු අප වෙත ලැබී ඇත.',
    summaryFullName: 'සම්පූර්ණ නම',
    summaryAL: 'උසස් පෙළ ප්‍රතිඵල',
    summaryYear: 'උසස් පෙළ වර්ෂය',
    summaryAge: 'වයස',
    summaryWhatsapp: 'WhatsApp අංකය',
    summaryNic: 'හැඳුනුම්පත් අංකය',
    summaryNvq: 'NVQ සුදුසුකම්',
    summaryOther: 'වෙනත් සුදුසුකම්',
    summaryWork: 'රැකියා පළපුරුද්ද',
    none: 'කිසිවක් නැත',
    notProvided: 'සපයා නැත',
    validation: {
      fullName: 'සම්පූර්ණ නම අනිවාර්ය වේ.',
      alIncomplete: 'උසස් පෙළ විෂයන් තුන සහ සියලු ශ්‍රේණි සම්පූර්ණ කරන්න.',
      alDuplicate: 'වෙනස් උසස් පෙළ විෂයන් තුනක් ඇතුළත් කරන්න.',
      alYear: `1950 සහ ${currentYear} අතර උසස් පෙළ වර්ෂයක් ඇතුළත් කරන්න.`,
      age: 'වයස 16 සහ 100 අතර ඇතුළත් කරන්න.',
      whatsapp:
        '0771234567 හෝ +94771234567 වැනි වලංගු ශ්‍රී ලාංකික අංකයක් ඇතුළත් කරන්න.',
      nic: 'ඉලක්කම් 12ක නව හැඳුනුම්පත් අංකයක් හෝ ඉලක්කම් 9කට පසු V/X සහිත පැරණි අංකයක් ඇතුළත් කරන්න.',
      submit: 'යොමු කිරීම අසාර්ථක විය. සම්බන්ධතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
    },
  },
};

const makeInitialForm = (language: Language = 'si'): FormData => ({
  language,
  fullName: '',
  alResults: Array.from({ length: 3 }, () => ({ subject: '', grade: '' })),
  alYear: '',
  age: '',
  whatsappNumber: '',
  nicNumber: '',
  nvqLevels: [],
  hasDiploma: false,
  hasDegree: false,
  workExperience: '',
});

const cleanPhone = (value: string) => value.replace(/[\s()-]/g, '');

export default function InformationFormPage() {
  const [formData, setFormData] = useState<FormData>(() => makeInitialForm());
  const [errors, setErrors] = useState<FormErrors>({});
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);

  const t = translations[formData.language];
  const alComplete = formData.alResults.every(
    ({ subject, grade }) => subject.trim() && grade
  );

  const completedSections = useMemo(
    () =>
      [
        formData.fullName.trim(),
        alComplete,
        formData.alYear,
        formData.age,
        formData.whatsappNumber.trim(),
        formData.nicNumber.trim(),
      ].filter(Boolean).length,
    [alComplete, formData]
  );

  const progress = Math.round((completedSections / 6) * 100);

  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => {
      if (!previous[key] && !previous.submit) return previous;
      const next = { ...previous };
      delete next[key];
      delete next.submit;
      return next;
    });
  };

  const handleInput = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    clearError(name as keyof FormErrors);
  };

  const updateSubject = (
    index: number,
    field: keyof SubjectResult,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      alResults: previous.alResults.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
    clearError('alResults');
  };

  const toggleNvq = (level: number) => {
    setFormData((previous) => ({
      ...previous,
      nvqLevels: previous.nvqLevels.includes(level)
        ? previous.nvqLevels.filter((item) => item !== level)
        : [...previous.nvqLevels, level].sort((a, b) => a - b),
    }));
  };

  const resetForm = () => {
    setFormData(makeInitialForm(formData.language));
    setErrors({});
    setSubmittedData(null);
    setShowForm(false);
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    const subjectNames = formData.alResults.map(({ subject }) =>
      subject.trim().toLocaleLowerCase()
    );
    const numericYear = Number(formData.alYear);
    const numericAge = Number(formData.age);

    if (!formData.fullName.trim()) nextErrors.fullName = t.validation.fullName;

    if (!alComplete) {
      nextErrors.alResults = t.validation.alIncomplete;
    } else if (new Set(subjectNames).size !== 3) {
      nextErrors.alResults = t.validation.alDuplicate;
    }

    if (
      !/^\d{4}$/.test(formData.alYear) ||
      numericYear < 1950 ||
      numericYear > currentYear
    ) {
      nextErrors.alYear = t.validation.alYear;
    }

    if (
      !/^\d{1,3}$/.test(formData.age) ||
      numericAge < 16 ||
      numericAge > 100
    ) {
      nextErrors.age = t.validation.age;
    }

    if (!/^(?:0\d{9}|\+94\d{9})$/.test(cleanPhone(formData.whatsappNumber))) {
      nextErrors.whatsappNumber = t.validation.whatsapp;
    }

    if (!/^(?:\d{12}|\d{9}[VX])$/i.test(formData.nicNumber.trim())) {
      nextErrors.nicNumber = t.validation.nic;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors((previous) => {
      const next = { ...previous };
      delete next.submit;
      return next;
    });

    const submitted: SubmittedData = {
      fullName: formData.fullName.trim(),
      alResults: formData.alResults.map(({ subject, grade }) => ({
        subject: subject.trim(),
        grade,
      })),
      alYear: Number(formData.alYear),
      age: Number(formData.age),
      whatsappNumber: cleanPhone(formData.whatsappNumber),
      nicNumber: formData.nicNumber.trim().toUpperCase(),
      nvqLevels: formData.nvqLevels,
      hasDiploma: formData.hasDiploma,
      hasDegree: formData.hasDegree,
      workExperience: formData.workExperience.trim(),
    };

    const [subject1, subject2, subject3] = submitted.alResults;

    try {
      const { error } = await supabase.from(SUBMISSIONS_TABLE).insert({
        full_name: submitted.fullName,
        al_subject_1: subject1.subject,
        al_grade_1: subject1.grade,
        al_subject_2: subject2.subject,
        al_grade_2: subject2.grade,
        al_subject_3: subject3.subject,
        al_grade_3: subject3.grade,
        al_year: submitted.alYear,
        age: submitted.age,
        whatsapp_number: submitted.whatsappNumber,
        nic_number: submitted.nicNumber,
        nvq_levels: submitted.nvqLevels,
        has_diploma: submitted.hasDiploma,
        has_degree: submitted.hasDegree,
        work_experience: submitted.workExperience || null,
        status: 'NEW',
      });

      if (error) throw error;
      setSubmittedData(submitted);
    } catch (error) {
      console.error('Submission failed:', error);
      setErrors({ submit: t.validation.submit });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedData) {
    const otherQualifications = [
      submittedData.hasDiploma && t.diploma,
      submittedData.hasDegree && t.degree,
    ].filter(Boolean);

    return (
      <main className={styles.page}>
        <section className={styles.centerWrap}>
          <div className={styles.successCard}>
            <div className={styles.successIcon} aria-hidden="true">✓</div>
            <h1>{t.successTitle}</h1>
            <p>{t.successText}</p>

            <div className={styles.summaryGrid}>
              <Summary label={t.summaryFullName} value={submittedData.fullName} />
              <Summary label={t.summaryYear} value={String(submittedData.alYear)} />
              <Summary label={t.summaryAge} value={String(submittedData.age)} />
              <Summary
                label={t.summaryWhatsapp}
                value={submittedData.whatsappNumber}
              />
              <Summary label={t.summaryNic} value={submittedData.nicNumber} />
              <Summary
                label={t.summaryNvq}
                value={
                  submittedData.nvqLevels.length
                    ? submittedData.nvqLevels
                        .map((level) => `${t.nvqLevel} ${level}`)
                        .join(', ')
                    : t.none
                }
              />
              <Summary
                label={t.summaryOther}
                value={otherQualifications.join(', ') || t.none}
              />
              <Summary
                label={t.summaryWork}
                value={submittedData.workExperience || t.notProvided}
                wide
              />
              <div className={`${styles.summaryItem} ${styles.summaryWide}`}>
                <span className={styles.summaryLabel}>{t.summaryAL}</span>
                <div className={styles.summarySubjects}>
                  {submittedData.alResults.map((result) => (
                    <div className={styles.summarySubject} key={result.subject}>
                      <strong>{result.subject}</strong>
                      <span>{result.grade}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (!showForm) {
    return (
      <main className={styles.page}>
        <section className={styles.centerWrap}>
          <div className={styles.landingCard}>
            <span className={styles.badge}>{t.badge}</span>
            <h1>{t.heroTitle}</h1>
            <p className={styles.heroText}>{t.heroText}</p>

            <div className={styles.field}>
              <label htmlFor="language">{t.language}</label>
              <select
                id="language"
                className={styles.input}
                value={formData.language}
                onChange={(event) => {
                  setFormData((previous) => ({
                    ...previous,
                    language: event.target.value as Language,
                  }));
                  setErrors({});
                }}
              >
                <option value="en">{translations.en.english}</option>
                <option value="si">{translations.si.sinhala}</option>
              </select>
            </div>

            <button
              className={styles.primaryButton}
              type="button"
              onClick={() => setShowForm(true)}
            >
              {t.goToForm}
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.formShell}>
        <section className={styles.progressCard} aria-label={t.progressTitle}>
          <div className={styles.progressHeader}>
            <span>{t.progressTitle}</span>
            <strong>{progress}%</strong>
          </div>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <p>
            {completedSections} {t.progressHint}
          </p>
        </section>

        <section className={styles.formCard}>
          <header className={styles.formHeader}>
            <div>
              <p className={styles.eyebrow}>{t.formEyebrow}</p>
              <h1>{t.formTitle}</h1>
            </div>
            <div className={styles.headerActions}>
              <p>{t.formNote}</p>
              <button
                className={styles.secondaryButton}
                type="button"
                onClick={() => setShowForm(false)}
              >
                {t.backToStart}
              </button>
            </div>
          </header>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="fullName">{t.fullName}</label>
              <input
                id="fullName"
                name="fullName"
                className={`${styles.input} ${errors.fullName ? styles.invalid : ''}`}
                value={formData.fullName}
                onChange={handleInput}
                placeholder={t.fullNamePlaceholder}
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
              />
              <FieldError message={errors.fullName} />
            </div>

            <fieldset className={styles.sectionBox}>
              <legend>{t.alResults}</legend>
              <p className={styles.sectionHint}>{t.alResultsHint}</p>
              <div className={styles.subjectList}>
                {formData.alResults.map((result, index) => (
                  <div className={styles.subjectRow} key={index}>
                    <div className={styles.field}>
                      <label htmlFor={`subject-${index}`}>
                        {t.subject} {index + 1}
                      </label>
                      <input
                        id={`subject-${index}`}
                        className={`${styles.input} ${errors.alResults ? styles.invalid : ''}`}
                        value={result.subject}
                        onChange={(event) =>
                          updateSubject(index, 'subject', event.target.value)
                        }
                        placeholder={`${t.subjectPlaceholder} ${index + 1}`}
                        aria-invalid={Boolean(errors.alResults)}
                      />
                    </div>
                    <div className={styles.gradeField}>
                      <span>{t.grade}</span>
                      <div className={styles.gradeGroup}>
                        {grades.map((grade) => (
                          <button
                            key={grade}
                            type="button"
                            className={`${styles.gradeButton} ${
                              result.grade === grade ? styles.gradeSelected : ''
                            }`}
                            onClick={() => updateSubject(index, 'grade', grade)}
                            aria-pressed={result.grade === grade}
                            aria-label={`${t.subject} ${index + 1}, ${t.grade} ${grade}`}
                          >
                            {grade}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <FieldError message={errors.alResults} />
            </fieldset>

            <div className={styles.twoColumns}>
              <div className={styles.field}>
                <label htmlFor="alYear">{t.alYear}</label>
                <input
                  id="alYear"
                  name="alYear"
                  type="number"
                  inputMode="numeric"
                  min={1950}
                  max={currentYear}
                  className={`${styles.input} ${errors.alYear ? styles.invalid : ''}`}
                  value={formData.alYear}
                  onChange={handleInput}
                  placeholder={t.alYearPlaceholder}
                  aria-invalid={Boolean(errors.alYear)}
                />
                <FieldError message={errors.alYear} />
              </div>
              <div className={styles.field}>
                <label htmlFor="age">{t.age}</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  inputMode="numeric"
                  min={16}
                  max={100}
                  className={`${styles.input} ${errors.age ? styles.invalid : ''}`}
                  value={formData.age}
                  onChange={handleInput}
                  placeholder={t.agePlaceholder}
                  aria-invalid={Boolean(errors.age)}
                />
                <FieldError message={errors.age} />
              </div>
            </div>

            <div className={styles.twoColumns}>
              <div className={styles.field}>
                <label htmlFor="whatsappNumber">{t.whatsappNumber}</label>
                <input
                  id="whatsappNumber"
                  name="whatsappNumber"
                  type="tel"
                  className={`${styles.input} ${
                    errors.whatsappNumber ? styles.invalid : ''
                  }`}
                  value={formData.whatsappNumber}
                  onChange={handleInput}
                  placeholder={t.whatsappPlaceholder}
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.whatsappNumber)}
                />
                <FieldError message={errors.whatsappNumber} />
              </div>
              <div className={styles.field}>
                <label htmlFor="nicNumber">{t.nicNumber}</label>
                <input
                  id="nicNumber"
                  name="nicNumber"
                  className={`${styles.input} ${errors.nicNumber ? styles.invalid : ''}`}
                  value={formData.nicNumber}
                  onChange={handleInput}
                  placeholder={t.nicPlaceholder}
                  autoComplete="off"
                  aria-invalid={Boolean(errors.nicNumber)}
                />
                <FieldError message={errors.nicNumber} />
              </div>
            </div>

            <fieldset className={styles.sectionBox}>
              <legend>
                {t.nvqTitle} <span className={styles.optional}>({t.optional})</span>
              </legend>
              <p className={styles.sectionHint}>{t.nvqHint}</p>
              <div className={styles.checkboxGrid}>
                {nvqLevels.map((level) => (
                  <label
                    className={`${styles.checkCard} ${
                      formData.nvqLevels.includes(level) ? styles.checkSelected : ''
                    }`}
                    key={level}
                  >
                    <input
                      type="checkbox"
                      checked={formData.nvqLevels.includes(level)}
                      onChange={() => toggleNvq(level)}
                    />
                    <span>{t.nvqLevel} {level}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.sectionBox}>
              <legend>
                {t.otherQualifications}{' '}
                <span className={styles.optional}>({t.optional})</span>
              </legend>
              <div className={styles.checkboxGrid}>
                <label
                  className={`${styles.checkCard} ${
                    formData.hasDiploma ? styles.checkSelected : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.hasDiploma}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        hasDiploma: event.target.checked,
                      }))
                    }
                  />
                  <span>{t.diploma}</span>
                </label>
                <label
                  className={`${styles.checkCard} ${
                    formData.hasDegree ? styles.checkSelected : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.hasDegree}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        hasDegree: event.target.checked,
                      }))
                    }
                  />
                  <span>{t.degree}</span>
                </label>
              </div>
            </fieldset>

            <div className={styles.field}>
              <label htmlFor="workExperience">
                {t.workExperience}{' '}
                <span className={styles.optional}>({t.optional})</span>
              </label>
              <textarea
                id="workExperience"
                name="workExperience"
                className={styles.textarea}
                value={formData.workExperience}
                onChange={handleInput}
                placeholder={t.workPlaceholder}
                rows={5}
              />
            </div>

            {errors.submit && (
              <div className={styles.submitError} role="alert">
                {errors.submit}
              </div>
            )}

            <div className={styles.actionRow}>
              <button
                className={styles.secondaryButton}
                type="button"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                {t.reset}
              </button>
              <button
                className={styles.primaryButton}
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? t.submitting : t.submit}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className={styles.errorText} role="alert">
      {message}
    </p>
  ) : null;
}

function Summary({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={`${styles.summaryItem} ${wide ? styles.summaryWide : ''}`}>
      <span className={styles.summaryLabel}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
