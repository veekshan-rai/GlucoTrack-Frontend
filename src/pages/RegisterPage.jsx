import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { extractApiError, extractFieldErrors } from '../utils/errorUtils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) setErrorMessage('');
  }

  function validate() {
    const errors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) {
      errors.name = 'Full name is required.';
    } else if (name.length > 100) {
      errors.name = 'Name cannot exceed 100 characters.';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please provide a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const msg =
        response?.message || 'Registration successful. Redirecting to login...';
      setSuccessMessage(msg);

      navigate('/login', {
        replace: true,
        state: {
          message: 'Account created successfully. Please sign in.',
        },
      });
    } catch (error) {
      const apiFieldErrors = extractFieldErrors(error);
      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors(apiFieldErrors);
      }
      setErrorMessage(
        extractApiError(error, 'Registration failed. Please check your details.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo" aria-hidden="true">G</div>
          <div>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">Start tracking your blood glucose with GlucoTrack</p>
          </div>
        </div>

        <AlertBanner
          type="success"
          message={successMessage}
          onClose={() => setSuccessMessage('')}
        />
        <AlertBanner
          type="error"
          message={errorMessage}
          onClose={() => setErrorMessage('')}
        />

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              className={`form-input ${fieldErrors.name ? 'is-invalid' : ''}`}
              placeholder="Aarav Sharma"
              value={formData.name}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.name ? (
              <p className="form-error">{fieldErrors.name}</p>
            ) : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`form-input ${fieldErrors.email ? 'is-invalid' : ''}`}
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.email ? (
              <p className="form-error">{fieldErrors.email}</p>
            ) : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              className={`form-input ${fieldErrors.password ? 'is-invalid' : ''}`}
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.password ? (
              <p className="form-error">{fieldErrors.password}</p>
            ) : null}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;
