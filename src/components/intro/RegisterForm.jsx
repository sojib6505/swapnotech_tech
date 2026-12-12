import { useState } from 'react';
import GlassInput from './GlassInput';
import { GoogleIcon } from './icons';
import { validateName, validateEmail, validateNewPassword, validateConfirm } from './validators';

const NOT_CONNECTED = 'Registration isn’t connected yet — this is a design preview. You can continue as a guest to explore the site.';

export default function RegisterForm({ onSwitch, onGuest }) {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [notice, setNotice] = useState('');

  const errors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
    confirm: validateConfirm(values.password, values.confirm),
  };
  const shown = (k) => (touched[k] ? errors[k] : '');
  const onChange = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setNotice('');
  };
  const onBlur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    const bad = Object.keys(errors).find((k) => errors[k]);
    if (bad) {
      setNotice('');
      document.getElementById(`sti-reg-${bad}`)?.focus();
      return;
    }
    setNotice(NOT_CONNECTED);
  };

  return (
    <>
      <p className="sti-eyebrow">Swapno Tech</p>
      <h2 id="sti-auth-title" className="sti-title" tabIndex={-1} data-sti-focus>Create your account</h2>
      <p className="sti-sub">Join in a few seconds. No payment, no spam.</p>

      <form className="sti-form" onSubmit={submit} noValidate>
        <GlassInput id="sti-reg-name" label="Full name" autoComplete="name"
          value={values.name} onChange={onChange('name')} onBlur={onBlur('name')} error={shown('name')} />
        <GlassInput id="sti-reg-email" label="Email address" type="email" inputMode="email"
          autoComplete="email" value={values.email} onChange={onChange('email')}
          onBlur={onBlur('email')} error={shown('email')} />
        <GlassInput id="sti-reg-password" label="Password" type="password" autoComplete="new-password"
          value={values.password} onChange={onChange('password')} onBlur={onBlur('password')} error={shown('password')} />
        <GlassInput id="sti-reg-confirm" label="Confirm password" type="password" autoComplete="new-password"
          value={values.confirm} onChange={onChange('confirm')} onBlur={onBlur('confirm')} error={shown('confirm')} />

        <button type="submit" className="sti-btn sti-btn-primary">Create account</button>
      </form>

      <div className="sti-divider"><span>or</span></div>

      <button type="button" className="sti-btn sti-btn-glass" onClick={() => setNotice('Google registration isn’t connected yet in this preview.')}>
        <GoogleIcon /> Sign up with Google
      </button>

      {notice && <p className="sti-notice" role="status">{notice}</p>}

      <p className="sti-switch">
        Already have an account? <button type="button" className="sti-link sti-link-strong" onClick={onSwitch}>Log in</button>
      </p>
      <button type="button" className="sti-guest" onClick={onGuest}>Continue as Guest <span aria-hidden="true">→</span></button>
    </>
  );
}