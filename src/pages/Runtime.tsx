import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getForm, saveSubmission } from '../storage/localStorage';
import { getFieldDefinition } from '../fields/registry';
import { validateForm, isFormValid } from '../validation/runValidators';
import { FieldWrapper } from '../components/FieldWrapper';
import type { FieldConfig, Form, Submission } from '../types';

export function Runtime() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!id) return;
    setForm(getForm(id) ?? null);
  }, [id]);

  const results = useMemo(() => {
    if (!form) return {};
    return validateForm(form.fields, values, { formId: form.id, allValues: values });
  }, [form, values]);

  if (!form) return <div className="page">Form not found.</div>;

  function submit() {
    setSubmitAttempted(true);
    if (!isFormValid(results)) return;
    const s: Submission = {
      id: crypto.randomUUID(),
      formId: form!.id,
      values,
      submittedAt: Date.now(),
    };
    saveSubmission(s);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="page runtime">
        <h1>{form.title}</h1>
        <p className="success">Thanks — your response was recorded.</p>
        <Link to={`/responses/${form.id}`}>View responses →</Link>
      </div>
    );
  }

  return (
    <div className="page runtime">
      <Link to="/" className="back">
        ← Forms
      </Link>
      <h1>{form.title}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {form.fields.map((f: FieldConfig) => {
          const def = getFieldDefinition(f.kind);
          const Renderer = def.Renderer as unknown as (props: {
            config: FieldConfig;
            value: unknown;
            onChange: (next: unknown) => void;
          }) => JSX.Element;
          return (
            <FieldWrapper
              key={f.id}
              label={f.label}
              required={f.required}
              result={results[f.id] ?? { ok: true }}
              showErrorsNow={submitAttempted}
            >
              <Renderer
                config={f}
                value={values[f.id]}
                onChange={(next) => setValues((v) => ({ ...v, [f.id]: next }))}
              />
            </FieldWrapper>
          );
        })}
        {form.fields.length === 0 && (
          <p className="muted">This form has no fields yet.</p>
        )}
        <button type="submit" disabled={form.fields.length === 0}>
          Submit
        </button>
      </form>
    </div>
  );
}
