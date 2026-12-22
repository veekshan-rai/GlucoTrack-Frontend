import { useMemo, useState } from 'react';
import AlertBanner from '../components/common/AlertBanner.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import ReadingModal from '../components/readings/ReadingModal.jsx';
import ReadingsTable from '../components/readings/ReadingsTable.jsx';
import { useReadings } from '../hooks/useReadings.js';
import { TIME_SLOTS } from '../utils/constants.js';
import { getTodayDateString } from '../utils/dateUtils.js';
import { extractApiError } from '../utils/errorUtils.js';

function ReadingsPage() {
  const {
    readings,
    isLoading,
    error,
    fetchReadings,
    createReading,
    updateReading,
    deleteReading,
  } = useReadings();

  const today = getTodayDateString();
  const [dateFilter, setDateFilter] = useState('');
  const [slotFilter, setSlotFilter] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);

  const [deletingReading, setDeletingReading] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredReadings = useMemo(() => {
    return readings.filter((reading) => {
      const readingDate = String(reading.reading_date).slice(0, 10);
      if (dateFilter && readingDate !== dateFilter) return false;
      if (slotFilter && reading.time_slot !== slotFilter) return false;
      return true;
    });
  }, [readings, dateFilter, slotFilter]);

  function openAddModal() {
    setEditingReading(null);
    setActionError('');
    setIsModalOpen(true);
  }

  function openEditModal(reading) {
    setEditingReading(reading);
    setActionError('');
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingReading(null);
  }

  async function handleSaveReading(payload) {
    if (editingReading?.id) {
      const res = await updateReading(editingReading.id, payload);
      setSuccessMessage(res?.message || 'Reading updated successfully.');
    } else {
      const res = await createReading(payload);
      setSuccessMessage(res?.message || 'Reading added successfully.');
    }
    setActionError('');
    closeModal();
  }

  async function handleConfirmDelete() {
    if (!deletingReading || isDeleting) return;
    setIsDeleting(true);
    setActionError('');
    try {
      const res = await deleteReading(deletingReading.id);
      setSuccessMessage(res?.message || 'Reading deleted successfully.');
      setDeletingReading(null);
    } catch (err) {
      setActionError(extractApiError(err, 'Failed to delete reading.'));
      setDeletingReading(null);
    } finally {
      setIsDeleting(false);
    }
  }

  const hasFilters = Boolean(dateFilter || slotFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Glucose Readings</h1>
          <p className="page-subtitle">
            Log, review, and manage your daily blood glucose entries across all four time slots.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddModal}
          >
            + Add Reading
          </button>
        </div>
      </div>

      <AlertBanner
        type="success"
        message={successMessage}
        onClose={() => setSuccessMessage('')}
      />
      <AlertBanner
        type="error"
        message={actionError}
        onClose={() => setActionError('')}
      />

      {error ? (
        <div className="panel panel-padded">
          <AlertBanner type="error" message={error} />
          <button
            type="button"
            className="btn btn-outline"
            onClick={fetchReadings}
          >
            Retry
          </button>
        </div>
      ) : null}

      <section className="panel">
        <div className="panel-header filter-bar">
          <div className="filter-controls">
            <div className="filter-field">
              <label htmlFor="filter-date" className="date-picker-label">
                Filter by Date
              </label>
              <input
                id="filter-date"
                type="date"
                max={today}
                className="form-input date-input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="filter-slot" className="date-picker-label">
                Filter by Time Slot
              </label>
              <select
                id="filter-slot"
                className="form-input filter-select"
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
              >
                <option value="">All Time Slots</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters ? (
              <button
                type="button"
                className="btn btn-outline btn-sm filter-clear-btn"
                onClick={() => {
                  setDateFilter('');
                  setSlotFilter('');
                }}
              >
                Clear Filters
              </button>
            ) : null}
          </div>

          <span className="panel-subtitle">
            Showing {filteredReadings.length} of {readings.length}{' '}
            {readings.length === 1 ? 'reading' : 'readings'}
          </span>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading your glucose readings..." />
        ) : filteredReadings.length === 0 ? (
          <EmptyState
            title={
              hasFilters
                ? 'No readings match your filters'
                : 'No glucose readings yet'
            }
            description={
              hasFilters
                ? 'Try clearing or adjusting your date and time slot filters.'
                : 'Click "Add Reading" to log your first blood glucose measurement.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setDateFilter('');
                    setSlotFilter('');
                  }}
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openAddModal}
                >
                  + Add Reading
                </button>
              )
            }
          />
        ) : (
          <ReadingsTable
            readings={filteredReadings}
            onEdit={openEditModal}
            onDelete={(reading) => setDeletingReading(reading)}
          />
        )}
      </section>

      <ReadingModal
        isOpen={isModalOpen}
        reading={editingReading}
        onClose={closeModal}
        onSubmit={handleSaveReading}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingReading)}
        title="Delete Glucose Reading"
        message={
          deletingReading
            ? `Are you sure you want to delete the reading of ${deletingReading.glucose_value} mg/dL (${deletingReading.time_slot}) on ${String(deletingReading.reading_date).slice(0, 10)}?`
            : ''
        }
        confirmLabel="Delete Reading"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingReading(null)}
      />
    </div>
  );
}

export default ReadingsPage;
