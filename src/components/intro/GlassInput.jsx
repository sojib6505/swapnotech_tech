import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from './icons';

export default function GlassInput({
  id, label, type = 'text', value, onChange, onBlur, error, autoComplete, inputMode,
}) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={`sti-field${error ? ' has-error' : ''}`}>
      <div className="sti-field-box">
        <input
          id={id}
          className={`sti-input${isPassword ? ' has-toggle' : ''}`}
          type={isPassword && reveal ? 'text' : type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder=" "
          autoComplete={autoComplete}
          inputMode={inputMode}
          spellCheck={false}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={`${id}-error`}
        />
        <label className="sti-label" htmlFor={id}>{label}</label>
        {isPassword && (
          <button
            type="button"
            className="sti-eye"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? 'Hide password' : 'Show password'}
            aria-pressed={reveal}
          >
            {reveal ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      <div className="sti-error-wrap">
        <p id={`${id}-error`} className="sti-error" aria-live="polite">{error}</p>
      </div>
    </div>
  );
}