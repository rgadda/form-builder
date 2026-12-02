import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getForm, listSubmissions } from '../storage/localStorage';
import type { Form, Submission } from '../types';

export function Responses() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    if (!id) return;
    setForm(getForm(id) ?? null);
    setSubmissions(listSubmissions(id));
  }, [id]);

  if (!form) return <div className="page">Form not found.</div>;

  return (
    <div className="page">
      <Link to="/" className="back">
        ← Forms
      </Link>
      <h1>{form.title} — responses</h1>
      {submissions.length === 0 && <p className="muted">No responses yet.</p>}
      {submissions.length > 0 && (
        <table className="responses-table">
          <thead>
            <tr>
              <th>Submitted</th>
              {form.fields.map((f) => (
                <th key={f.id}>{f.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s.id}>
                <td>{new Date(s.submittedAt).toLocaleString()}</td>
                {form.fields.map((f) => (
                  <td key={f.id}>{String(s.values[f.id] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
