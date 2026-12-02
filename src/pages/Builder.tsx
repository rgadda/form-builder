import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getForm, saveForm } from '../storage/localStorage';
import { getFieldDefinition, listFieldDefinitions } from '../fields/registry';
import type { FieldConfig, Form } from '../types';
import type { FieldKind, FieldDefinition } from '../fields/types';

export function Builder() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setForm(getForm(id) ?? null);
  }, [id]);

  const selected = useMemo(
    () => form?.fields.find((f) => f.id === selectedId) ?? null,
    [form, selectedId],
  );

  function update(next: Form) {
    setForm(next);
    saveForm(next);
  }

  function addField(kind: FieldKind) {
    if (!form) return;
    const def = getFieldDefinition(kind);
    const config = def.createDefault() as FieldConfig;
    const next = { ...form, fields: [...form.fields, config] };
    update(next);
    setSelectedId(config.id);
  }

  function updateField(nextField: FieldConfig) {
    if (!form) return;
    update({
      ...form,
      fields: form.fields.map((f) => (f.id === nextField.id ? nextField : f)),
    });
  }

  function removeField(fieldId: string) {
    if (!form) return;
    update({ ...form, fields: form.fields.filter((f) => f.id !== fieldId) });
    if (selectedId === fieldId) setSelectedId(null);
  }

  if (!form) return <div className="page">Form not found.</div>;

  return (
    <div className="builder">
      <header className="builder-header">
        <Link to="/" className="back">
          ← Forms
        </Link>
        <input
          type="text"
          className="title-input"
          value={form.title}
          onChange={(e) => update({ ...form, title: e.target.value })}
        />
        <Link to={`/f/${form.id}`}>Preview →</Link>
      </header>

      <div className="builder-grid">
        <aside className="palette">
          <h3>Add field</h3>
          {listFieldDefinitions().map((def: FieldDefinition<never, never>) => (
            <button key={def.kind} onClick={() => addField(def.kind)}>
              + {def.displayName}
            </button>
          ))}
        </aside>

        <section className="canvas">
          {form.fields.length === 0 && (
            <p className="muted">No fields yet. Add one from the palette.</p>
          )}
          {form.fields.map((f) => (
            <div
              key={f.id}
              className={`canvas-item ${selectedId === f.id ? 'selected' : ''}`}
              onClick={() => setSelectedId(f.id)}
            >
              <div className="canvas-item-label">
                {f.label}
                {f.required && <span className="required-marker"> *</span>}
                <span className="muted small"> ({f.kind})</span>
              </div>
              <button
                className="danger small"
                onClick={(e) => {
                  e.stopPropagation();
                  removeField(f.id);
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        <aside className="config-panel">
          <h3>Properties</h3>
          {!selected && <p className="muted">Select a field to configure it.</p>}
          {selected && (() => {
            const def = getFieldDefinition(selected.kind);
            const ConfigPanel = def.ConfigPanel as unknown as (props: {
              config: FieldConfig;
              onChange: (next: FieldConfig) => void;
            }) => JSX.Element;
            return <ConfigPanel config={selected} onChange={updateField} />;
          })()}
        </aside>
      </div>
    </div>
  );
}
