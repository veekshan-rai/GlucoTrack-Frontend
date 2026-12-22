import { useEffect, useState } from 'react';
import { GLUCOSE_MAX, GLUCOSE_MIN, TIME_SLOTS } from '../../utils/constants.js';
import { getTodayDateString } from '../../utils/dateUtils.js';
import { extractApiError, extractFieldErrors } from '../../utils/errorUtils.js';
import AlertBanner from '../common/AlertBanner.jsx';

function normalizeDate(value) {
  return value ? String(value).slice(0, 10) : getTodayDateString();
}

function ReadingForm({ initialData = null, onSubmit, onCancel }) {
  const today = getTodayDateString();
  const isEditing = Boolean(initialData?.id);

  const [formData, setFormData] = useState({
    reading_date: normalizeDate(initialData?.reading_date),
    time_slot: initialData?.time_slot || TIME_SLOTS[0],
    glucose_value:
      initialData?.glucose_value !== undefined && initialData?.glucose_value !== null
        ? String(initialData.glucose_value)
        : '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData({
      reading_date: normalizeDate(initialData?.reading_date),
      time_slot: initialData?.time_slot || TIME_SLOTS[0],
      glucose_value:
        initialData?.glucose_value !== undefined && initialData?.glucose_value !== null
          ? String(initialData.glucose_value)
          : '',
    });
    setFieldErrors({});
    setServerError('');
  }, [initialData]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  }

  function validate() {
    const errors = {};

    if (!formData.reading_date) {
      errors.reading_date = 'Please select a date.';
    } else if (formData.reading_date > today) {
      errors.reading_date = 'Date cannot be in the future.';
    }

    if (!TIME_SLOTS.includes(formData.time_slot)) {
      errors.time_slot = 'Please select a valid time slot.';
    }

    const rawGlucose = String(formData.glucose_value).trim();
    if (!rawGlucose) {
      errors.glucose_value = 'Please enter a glucose value.';
    } else if (!/^-?\d+$/.test(rawGlucose)) {
      errors.glucose_value = 'Glucose value must be a whole number (integer).';
    } else {
      const numeric = Number(rawGlucose);
      if (numeric < GLUCOSE_MIN || numeric > GLUCOSE_MAX) {
        errors.glucose_value = `Value must be between ${GLUCOSE_MIN} and ${GLUCOSE_MAX} mg/dL.`;
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setServerError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        reading_date: formData.reading_date,
        time_slot: formData.time_slot,
        glucose_value: Number(formData.glucose_value),
      });
    } catch (error) {
      const apiFields = extractFieldErrors(error);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...apiFields }));
      }
      setServerError(
        extractApiError(error, 'Unable to save reading. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="modal-form" onSubmit={handleSubmit} noValidate>
      <AlertBanner
        type="error"
        message={serverError}
        onClose={() => setServerError('')}
      />

      <div className="form-group">
        <label className="form-label" htmlFor="reading-date">
          Date
        </label>
        <input
          id="reading-date"
          name="reading_date"
          type="date"
          max={today}
          className={`form-input ${fieldErrors.reading_date ? 'is-invalid' : ''}`}
          value={formData.reading_date}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
        {fieldErrors.reading_date ? (
          <p className="form-error">{fieldErrors.reading_date}</p>
        ) : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="reading-slot">
          Time slot
        </label>
        <select
          id="reading-slot"
          name="time_slot"
          className={`form-input ${fieldErrors.time_slot ? 'is-invalid' : ''}`}
          value={formData.time_slot}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
        {fieldErrors.time_slot ? (
          <p className="form-error">{fieldErrors.time_slot}</p>
        ) : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="reading-glucose">
          Glucose value (mg/dL)
        </label>
        <input
          id="reading-glucose"
          name="glucose_value"
          type="number"
          step="1"
          min={GLUCOSE_MIN}
          max={GLUCOSE_MAX}
          placeholder="e.g. 110"
          className={`form-input ${fieldErrors.glucose_value ? 'is-invalid' : ''}`}
          value={formData.glucose_value}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
        {fieldErrors.glucose_value ? (
          <p className="form-error">{fieldErrors.glucose_value}</p>
        ) : (
          <p className="form-hint">Enter a whole number between 40 and 600 mg/dL.</p>
        )}
      </div>

      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? isEditing
              ? 'Updating...'
              : 'Saving...'
            : isEditing
              ? 'Update Reading'
              : 'Save Reading'}
        </button>
      </div>
    </form>
  );
}

export default ReadingForm;
