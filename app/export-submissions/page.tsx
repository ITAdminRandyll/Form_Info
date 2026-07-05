'use client';

import { FormEvent, useState } from 'react';
import * as XLSX from 'xlsx';
import { SUBMISSIONS_TABLE, supabase } from '../../lib/supabase';

type SubmissionRow = {
  id: string;
  full_name: string | null;
  al_subject_1: string | null;
  al_grade_1: string | null;
  al_subject_2: string | null;
  al_grade_2: string | null;
  al_subject_3: string | null;
  al_grade_3: string | null;
  al_year: number | null;
  age: number | null;
  whatsapp_number: string | null;
  nic_number: string | null;
  nvq_levels: number[] | null;
  has_diploma: boolean | null;
  has_degree: boolean | null;
  work_experience: string | null;
  status: string | null;
  created_at: string | null;
};

const exportPassword =
  process.env.NEXT_PUBLIC_EXPORT_PASSWORD ?? '';

const yesNo = (value: boolean | null) => (value ? 'Yes' : 'No');

export default function ExportSubmissionsPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const exportSubmissions = async () => {
    setIsExporting(true);
    setMessage('Preparing Excel export...');

    try {
      const { data, error: queryError } = await supabase
        .from(SUBMISSIONS_TABLE)
        .select('*')
        .order('created_at', { ascending: false });

      if (queryError) throw queryError;

      const rows = (data as SubmissionRow[]).map((row) => ({
        ID: row.id,
        'Full Name': row.full_name ?? '',
        'A/L Subject 1': row.al_subject_1 ?? '',
        'A/L Grade 1': row.al_grade_1 ?? '',
        'A/L Subject 2': row.al_subject_2 ?? '',
        'A/L Grade 2': row.al_grade_2 ?? '',
        'A/L Subject 3': row.al_subject_3 ?? '',
        'A/L Grade 3': row.al_grade_3 ?? '',
        'A/L Year': row.al_year ?? '',
        Age: row.age ?? '',
        'WhatsApp Number': row.whatsapp_number ?? '',
        'NIC Number': row.nic_number ?? '',
        'NVQ Levels': (row.nvq_levels ?? [])
          .map((level) => `Level ${level}`)
          .join(', '),
        Diploma: yesNo(row.has_diploma),
        Degree: yesNo(row.has_degree),
        'Work Experience': row.work_experience ?? '',
        Status: row.status ?? '',
        'Created At': row.created_at ?? '',
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Submissions');

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      XLSX.writeFile(workbook, `form_info_submissions_${timestamp}.xlsx`);
      setMessage(`Export complete. Downloaded ${rows.length} submission(s).`);
    } catch (exportError) {
      console.error('Excel export failed:', exportError);
      setMessage('Export failed. Check the Supabase table and read permissions.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (password !== exportPassword) {
      setError('Incorrect password.');
      return;
    }

    setError('');
    void exportSubmissions();
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        textAlign: 'center',
        background:
          'radial-gradient(circle at top left, rgba(37, 99, 235, .18), transparent 30%), #f5f8ff',
      }}
    >
      <div
        style={{
          width: 'min(400px, 100%)',
          padding: '32px',
          border: '1px solid #dbe5f2',
          borderRadius: '24px',
          background: '#ffffff',
          boxShadow: '0 24px 60px rgba(30, 64, 175, .1)',
        }}
      >
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 10px' }}>
          Information Submissions Export
        </h1>
        <p style={{ color: '#64748b', margin: '0 0 22px', lineHeight: 1.6 }}>
          Enter the export password to download all submissions as an Excel file.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <input
            type="password"
            aria-label="Export password"
            placeholder="Enter password to download"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isExporting}
            style={{
              width: '100%',
              minHeight: '50px',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid #cbd5e1',
              fontSize: '1rem',
            }}
          />
          <button
            type="submit"
            disabled={isExporting}
            style={{
              minHeight: '50px',
              padding: '12px 14px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb, #0891b2)',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '1rem',
              cursor: isExporting ? 'not-allowed' : 'pointer',
              opacity: isExporting ? 0.7 : 1,
            }}
          >
            {isExporting ? 'Exporting...' : 'Download Excel'}
          </button>
        </form>

        {error && <p style={{ color: '#dc2626', marginTop: '14px' }}>{error}</p>}
        {message && <p style={{ margin: '14px 0 0' }}>{message}</p>}
      </div>
    </main>
  );
}
