import { useState } from 'react';
import GlassInput from './GlassInput';
import { GoogleIcon } from './icons';
import { validateEmail, validateRequired } from './validators';

// Frontend prototype only: nothing is sent anywhere and no success state is faked.
const NOT_CONNECTED = 'Sign-in isn’t connected yet — this is a design preview. You can continue as a guest to explore the site.';

export default function LoginForm({ onSwitch, onGuest }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [remember, setRemember] = useState(false);
  const [notice, setNotice] = useState('');

  const errors = {
    email: validateEmail(values.email),
    password: validateRequired(values.password, 'Password is required'),
  };
  const shown = (k) => (touched[k] ? errors[k] : '');
  const onChange = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setNotice('');
  };
  const onBlur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const bad = Object.keys(errors).find((k) => errors[k]);
    if (bad) {
      setNotice('');
      document.getElementById(`sti-login-${bad}`)?.focus();
      return;
    }
    setNotice(NOT_CONNECTED);
  };

  return (
    <>
      <p className="sti-eyebrow">Swapno Tech</p>
      <h2 id="sti-auth-title" className="sti-title" tabIndex={-1} data-sti-focus>Welcome back</h2>
      <p className="sti-sub">Sign in to continue to your digital studio.</p>

      <form className="sti-form" onSubmit={submit} noValidate>
        <GlassInput id="sti-login-email" label="Email address" type="email" inputMode="email"
          autoComplete="email" value={values.email} onChange={onChange('email')}
          onBlur={onBlur('email')} error={shown('email')} />
        <GlassInput id="sti-login-password" label="Password" type="password"
          autoComplete="current-password" value={values.password} onChange={onChange('password')}
          onBlur={onBlur('password')} error={shown('password')} />

        <div className="sti-row">
          <label className="sti-check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span className="sti-check-box" aria-hidden="true" />
            <span>Remember me</span>
          </label>
          <button type="button" className="sti-link" onClick={() => setNotice('Password recovery isn’t available in this preview.')}>
            Forgot password?
          </button>
        </div>

        <button type="submit" className="sti-btn sti-btn-primary">Log in</button>
      </form>

      <div className="sti-divider"><span>or</span></div>

      <button type="button" className="sti-btn sti-btn-glass" onClick={() => setNotice('Google sign-in isn’t connected yet in this preview.')}>
        <GoogleIcon /> Continue with Google
      </button>

      {notice && <p className="sti-notice" role="status">{notice}</p>}

      <p className="sti-switch">
        New here? <button type="button" className="sti-link sti-link-strong" onClick={onSwitch}>Create account</button>
      </p>
      <button type="button" className="sti-guest" onClick={onGuest}>Continue as Guest <span aria-hidden="true">→</span></button>
    </>
  );
}