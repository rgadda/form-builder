import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listForms, saveForm, deleteForm } from '../storage/localStorage';
import type { Form } from '../types';

export function Home() {
  const [forms, setForms] = useState<Form[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setForms(listForms());
  }, []);

  function createForm() {
    const form: Form = {
      id: crypto.randomUUID(),
      title: 'Untitled form',
      fields: [],
      createdAt: Date.now(),
    };
    saveForm(form);
    navigate(`/builder/${form.id}`);
  }

  function remove(id: string) {
    deleteForm(id);
    setForms(listForms());
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Forms</h1>
        <button onClick={createForm}>+ New form</button>
      </header>
      {forms.length === 0 && <p className="muted">No forms yet. Create one to get started.</p>}
      <ul className="form-list">
        {forms.map((f) => (
          <li key={f.id}>
            <div>
              <Link to={`/builder/${f.id}`} className="form-title">
                {f.title}
              </Link>
              <div className="muted small">
                {f.fields.length} field{f.fields.length === 1 ? '' : 's'}
              </div>
            </div>
            <div className="row-actions">
              <Link to={`/f/${f.id}`}>Preview</Link>
              <Link to={`/responses/${f.id}`}>Responses</Link>
              <button className="danger" onClick={() => remove(f.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
