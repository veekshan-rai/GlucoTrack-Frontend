import { useCallback, useEffect, useState } from 'react';
import AlertBanner from '../components/common/AlertBanner.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import SummaryCard from '../components/dashboard/SummaryCard.jsx';
import { reportService } from '../services/reportService.js';
import { MAX_READINGS_PER_DAY, getGlucoseBadge } from '../utils/constants.js';
import { formatDisplayDate, getTodayDateString } from '../utils/dateUtils.js';
import { extractApiError } from '../utils/errorUtils.js';

function DashboardPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDailyDashboard = useCallback(async (dateToFetch) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await reportService.getDaily(dateToFetch);
      setReportData(response?.data || null);
    } catch (error) {
      setErrorMessage(
        extractApiError(error, 'Failed to load daily glucose summary.')
      );
      setReportData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDailyDashboard(selectedDate);
  }, [selectedDate, fetchDailyDashboard]);

  function handleDateChange(event) {
    const nextDate = event.target.value;
    if (!nextDate) return;
    if (nextDate > today) {
      setErrorMessage('Future dates are not allowed.');
      return;
    }
    setSelectedDate(nextDate);
  }

  const summary = reportData?.summary || null;
  const readings = reportData?.readings || [];
  const isToday = selectedDate === today;
  const labelPrefix = isToday ? "Today's" : 'Selected Date';

  const avgDisplay =
    summary?.average !== null && summary?.average !== undefined
      ? summary.average
      : '—';
  const minDisplay =
    summary?.lowest !== null && summary?.lowest !== undefined
      ? summary.lowest
      : '—';
  const maxDisplay =
    summary?.highest !== null && summary?.highest !== undefined
      ? summary.highest
      : '—';
  const countDisplay =
    summary?.total_readings !== null && summary?.total_readings !== undefined
      ? summary.total_readings
      : 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Glucose Overview</h1>
          <p className="page-subtitle">
            Showing metrics for <strong>{formatDisplayDate(selectedDate)}</strong>
          </p>
        </div>

        <div className="page-actions">
          <div className="date-picker-group">
            <label htmlFor="dashboard-date" className="date-picker-label">
              Date
            </label>
            <input
              id="dashboard-date"
              type="date"
              className="form-input date-input"
              value={selectedDate}
              max={today}
              onChange={handleDateChange}
            />
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => fetchDailyDashboard(selectedDate)}
            disabled={isLoading}
          >
            Refresh
          </button>
        </div>
      </div>

      <AlertBanner
        type="error"
        message={errorMessage}
        onClose={() => setErrorMessage('')}
      />

      {isLoading ? (
        <div className="panel">
          <LoadingSpinner label="Loading daily glucose metrics..." />
        </div>
      ) : (
        <>
          <section className="summary-grid" aria-label="Daily Glucose Summary">
            <SummaryCard
              title={`${labelPrefix} Average Glucose`}
              value={avgDisplay}
              unit="mg/dL"
              subtitle={
                avgDisplay === '—' ? 'No readings recorded' : 'Mean for selected day'
              }
              tone="primary"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              }
            />

            <SummaryCard
              title={`${labelPrefix} Minimum Glucose`}
              value={minDisplay}
              unit="mg/dL"
              subtitle={
                minDisplay === '—' ? 'No readings recorded' : 'Lowest recorded value'
              }
              tone="secondary"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
                  <polyline points="17 18 23 18 23 12" />
                </svg>
              }
            />

            <SummaryCard
              title={`${labelPrefix} Maximum Glucose`}
              value={maxDisplay}
              unit="mg/dL"
              subtitle={
                maxDisplay === '—' ? 'No readings recorded' : 'Highest recorded value'
              }
              tone="warning"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              }
            />

            <SummaryCard
              title={`${labelPrefix} Reading Count`}
              value={countDisplay}
              unit={`/ ${MAX_READINGS_PER_DAY}`}
              subtitle={`${Math.max(0, MAX_READINGS_PER_DAY - countDisplay)} daily slots remaining`}
              tone="neutral"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
              }
            />
          </section>

          <section className="panel" aria-label="Daily Readings">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">
                  {isToday ? "Today's Readings" : `Readings for ${formatDisplayDate(selectedDate)}`}
                </h2>
                <p className="panel-subtitle">
                  {readings.length} {readings.length === 1 ? 'entry' : 'entries'} logged
                </p>
              </div>
            </div>

            {readings.length === 0 ? (
              <EmptyState
                title="No glucose readings for this date"
                description="Readings added for this date will appear here along with your daily summary."
              />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time Slot</th>
                      <th>Date</th>
                      <th>Glucose Value</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map((reading) => {
                      const badge = getGlucoseBadge(reading.glucose_value);
                      return (
                        <tr key={reading.id}>
                          <td className="td-strong">{reading.time_slot}</td>
                          <td>{String(reading.reading_date).slice(0, 10)}</td>
                          <td className="td-mono">
                            {reading.glucose_value} <span className="unit-inline">mg/dL</span>
                          </td>
                          <td>
                            <span className={`badge ${badge.className}`}>
                              {badge.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
