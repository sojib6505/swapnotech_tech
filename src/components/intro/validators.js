const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmail = (v) =>
  !v.trim() ? 'Email is required' : EMAIL.test(v.trim()) ? '' : 'Enter a valid email address';

export const validateRequired = (v, msg = 'This field is required') => (v ? '' : msg);

export const validateNewPassword = (v) =>
  !v ? 'Password is required' : v.length < 8 ? 'Use at least 8 characters' : '';

export const validateName = (v) =>
  !v.trim() ? 'Full name is required' : v.trim().length < 2 ? 'Name looks too short' : '';

export const validateConfirm = (pw, c) =>
  !c ? 'Please confirm your password' : pw !== c ? 'Passwords do not match' : '';