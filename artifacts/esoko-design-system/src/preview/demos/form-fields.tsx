import { useState } from 'react';
import { Field, errorProps, inputClass, NoScriptNote, ServerError, SubmitLabel, SuccessPanel } from '../../components/ui/form-fields';
import { buttonClass } from '../../lib/button-styles';
export default function FormFieldsDemo() {
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);
  return <div className="max-w-xl space-y-6">
    <p className="text-sm text-muted-foreground">Local state demonstrations only. Nothing is submitted or stored.</p>
    <NoScriptNote />
    <Field id="demo-name" label="Name" error={error ? 'Enter your name.' : undefined}>
      <input className={inputClass} {...errorProps('demo-name', error ? 'Enter your name.' : undefined)} placeholder="Your name" />
    </Field>
    <Field id="demo-disabled" label="Disabled field"><input id="demo-disabled" className={inputClass} disabled value="Unavailable" readOnly /></Field>
    <button className={buttonClass('min-h-11','outline')} onClick={() => setError(!error)}>Toggle validation error</button>
    <ServerError message={error ? 'The request could not be sent.' : null} testId="demo-server-error" />
    <div className="flex flex-wrap gap-3"><button className={buttonClass('min-h-11')} onClick={() => setPending(!pending)}>
      <SubmitLabel pending={pending} idle="Show pending label" busy="Sending…" />
    </button><button className={buttonClass('min-h-11','outline')} onClick={() => setSuccess(true)}>Show success</button></div>
    {success && <SuccessPanel title="Message received" message="This is a preview of the confirmation state." id={1001}
      onReset={() => setSuccess(false)} resetLabel="Reset example" testId="demo-success" />}
    <p className="text-sm text-muted-foreground">Source fidelity caveats: 14px input text, 40px field height, orange focus/success accents and source feedback animations remain unchanged. Review accessibility before adoption; feedback animations do not consult the reduced-motion hook.</p>
  </div>;
}
