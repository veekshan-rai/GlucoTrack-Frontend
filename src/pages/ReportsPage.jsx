import { useCallback, useEffect, useState } from 'react';
import AlertBanner from '../components/common/AlertBanner.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import SummaryCard from '../components/dashboard/SummaryCard.jsx';
import { reportService } from '../services/reportService.js';
import { getGlucoseBadge } from '../utils/constants.js';
import { formatDisplayDate, getTodayDateString } from '../utils/dateUtils.js';
import { extractApiError } from '../utils/errorUtils.js';

function formatMetric(value) {
  return value !== null && value !== undefined ? value : '—';
}

function ReportMetricsGrid({ summary }) {
  return (
    <div className="summary-grid report-metrics-grid">
      <SummaryCard
        title="Average Glucose"
        value={formatMetric(summary?.average)}
        unit="mg/dL"
        tone="primary"
      />
      <SummaryCard
        title="Minimum Glucose"
        value={formatMetric(summary?.lowest)}
        unit="mg/dL"
        tone="secondary"
      />
      <SummaryCard
        title="Maximum Glucose"
        value={formatMetric(summary?.highest)}
        unit="mg/dL"
        tone="warning"
      />
      <SummaryCard
        title="Reading Count"
        value={summary?.total_readings ?? 0}
        unit="readings"
        tone="neutral"
      />
    </div>
  );
}

function ReportsPage() {
  const today = getTodayDateString();

  // 1. Daily Report state
  const [dailyDate, setDailyDate] = useState(today);
  const [dailyData, setDailyData] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [dailyError, setDailyError] = useState('');

  // 2. Month-to-Date Report state
  const [mtdDate, setMtdDate] = useState(today);
  const [mtdData, setMtdData] = useState(null);
  const [mtdLoading, setMtdLoading] = useState(true);
  const [mtdError, setMtdError] = useState('');

  // 3. Previous Month Report state
  const [prevRefDate, setPrevRefDate] = useState(today);
  const [prevData, setPrevData] = useState(null);
  const [prevLoading, setPrevLoading] = useState(true);
  const [prevError, setPrevError] = useState('');

  const fetchDaily = useCallback(async (date) => {
    setDailyLoading(true);
    setDailyError('');
    try {
      const res = await reportService.getDaily(date);
      setDailyData(res?.data || null);
    } catch (err) {
      setDailyError(extractApiError(err, 'Failed to load daily report.'));
      setDailyData(null);
    } finally {
      setDailyLoading(false);
    }
  }, []);

  const fetchMtd = useCallback(async (date) => {
    setMtdLoading(true);
    setMtdError('');
    try {
      const res = await reportService.getMonthToDate(date);
      setMtdData(res?.data || null);
    } catch (err) {
      setMtdError(extractApiError(err, 'Failed to load month-to-date report.'));
      setMtdData(null);
    } finally {
      setMtdLoading(false);
    }
  }, []);

  const fetchPrevMonth = useCallback(async (date) => {
    setPrevLoading(true);
    setPrevError('');
    try {
      const res = await reportService.getPreviousMonth(date);
      setPrevData(res?.data || null);
    } catch (err) {
      setPrevError(extractApiError(err, 'Failed to load previous month report.'));
      setPrevData(null);
    } finally {
      setPrevLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDaily(dailyDate);
  }, [dailyDate, fetchDaily]);

  useEffect(() => {
    fetchMtd(mtdDate);
  }, [mtdDate, fetchMtd]);

  useEffect(() => {
    fetchPrevMonth(prevRefDate);
  }, [prevRefDate, fetchPrevMonth]);

  function handleDateSelect(setter, setErr) {
    return (event) => {
      const next = event.target.value;
      if (!next) return;
      if (next > today) {
        setErr('Date cannot be in the future.');
        return;
      }
      setErr('');
      setter(next);
    };
  }

  const dailySummary = dailyData?.summary || null;
  const dailyReadings = dailyData?.readings || [];
  const mtdSummary = mtdData?.summary || null;
  const prevSummary = prevData?.summary || null;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Glucose Reports</h1>
          <p className="page-subtitle">
            Analyze your daily, month-to-date, and previous calendar month blood glucose summaries.
          </p>
        </div>
      </div>

      {/* 1. Daily Report */}
      <section className="panel" aria-labelledby="daily-report-heading">
        <div className="panel-header report-section-header">
          <div>
            <h2 id="daily-report-heading" className="panel-title">
              Daily Report
            </h2>
            <p className="panel-subtitle">
              Selected date: <strong>{formatDisplayDate(dailyDate)}</strong> ({dailyDate})
            </p>
          </div>
          <div className="report-controls">
            <label htmlFor="report-daily-date" className="date-picker-label">
              Select Date
            </label>
            <input
              id="report-daily-date"
              type="date"
              max={today}
              className="form-input date-input"
              value={dailyDate}
              onChange={handleDateSelect(setDailyDate, setDailyError)}
            />
          </div>
        </div>

        <div className="report-body">
          <AlertBanner
            type="error"
            message={dailyError}
            onClose={() => setDailyError('')}
          />

          {dailyLoading ? (
            <LoadingSpinner label="Generating daily report..." />
          ) : dailyError && !dailyData ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => fetchDaily(dailyDate)}
            >
              Retry
            </button>
          ) : (
            <>
              <ReportMetricsGrid summary={dailySummary} />

              {dailyReadings.length === 0 ? (
                <EmptyState
                  title="No readings for this date"
                  description={`No glucose entries were logged on ${formatDisplayDate(dailyDate)}.`}
                />
              ) : (
                <div className="table-responsive report-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time Slot</th>
                        <th>Glucose Value</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyReadings.map((reading) => {
                        const badge = getGlucoseBadge(reading.glucose_value);
                        return (
                          <tr key={reading.id}>
                            <td>{String(reading.reading_date).slice(0, 10)}</td>
                            <td className="td-strong">{reading.time_slot}</td>
                            <td className="td-mono">
                              {reading.glucose_value}{' '}
                              <span className="unit-inline">mg/dL</span>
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
            </>
          )}
        </div>
      </section>

      {/* 2. Month-to-Date Report */}
      <section className="panel" aria-labelledby="mtd-report-heading">
        <div className="panel-header report-section-header">
          <div>
            <h2 id="mtd-report-heading" className="panel-title">
              Month-to-Date Report
            </h2>
            <p className="panel-subtitle">
              {mtdData?.start_date && mtdData?.end_date ? (
                <>
                  Period: <strong>{formatDisplayDate(mtdData.start_date)}</strong> to{' '}
                  <strong>{formatDisplayDate(mtdData.end_date)}</strong> (
                  {mtdData.start_date} – {mtdData.end_date})
                </>
              ) : (
                `Through ${formatDisplayDate(mtdDate)}`
              )}
            </p>
          </div>
          <div className="report-controls">
            <label htmlFor="report-mtd-date" className="date-picker-label">
              As of Date
            </label>
            <input
              id="report-mtd-date"
              type="date"
              max={today}
              className="form-input date-input"
              value={mtdDate}
              onChange={handleDateSelect(setMtdDate, setMtdError)}
            />
          </div>
        </div>

        <div className="report-body">
          <AlertBanner
            type="error"
            message={mtdError}
            onClose={() => setMtdError('')}
          />

          {mtdLoading ? (
            <LoadingSpinner label="Generating month-to-date report..." />
          ) : mtdError && !mtdData ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => fetchMtd(mtdDate)}
            >
              Retry
            </button>
          ) : (
            <>
              <ReportMetricsGrid summary={mtdSummary} />
              {(mtdSummary?.total_readings ?? 0) === 0 ? (
                <EmptyState
                  title="No readings in this month-to-date period"
                  description="Log readings within this date range to view month-to-date statistics."
                />
              ) : null}
            </>
          )}
        </div>
      </section>

      {/* 3. Previous Month Report */}
      <section className="panel" aria-labelledby="prev-report-heading">
        <div className="panel-header report-section-header">
          <div>
            <h2 id="prev-report-heading" className="panel-title">
              Previous Month Report
            </h2>
            <p className="panel-subtitle">
              {prevData?.start_date && prevData?.end_date ? (
                <>
                  Period: <strong>{formatDisplayDate(prevData.start_date)}</strong> to{' '}
                  <strong>{formatDisplayDate(prevData.end_date)}</strong> (
                  {prevData.start_date} – {prevData.end_date})
                </>
              ) : (
                'Previous calendar month summary'
              )}
            </p>
          </div>
          <div className="report-controls">
            <label htmlFor="report-prev-date" className="date-picker-label">
              Reference Date
            </label>
            <input
              id="report-prev-date"
              type="date"
              max={today}
              className="form-input date-input"
              value={prevRefDate}
              onChange={handleDateSelect(setPrevRefDate, setPrevError)}
            />
          </div>
        </div>

        <div className="report-body">
          <AlertBanner
            type="error"
            message={prevError}
            onClose={() => setPrevError('')}
          />

          {prevLoading ? (
            <LoadingSpinner label="Generating previous month report..." />
          ) : prevError && !prevData ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => fetchPrevMonth(prevRefDate)}
            >
              Retry
            </button>
          ) : (
            <>
              <ReportMetricsGrid summary={prevSummary} />
              {(prevSummary?.total_readings ?? 0) === 0 ? (
                <EmptyState
                  title="No readings in the previous calendar month"
                  description="No glucose readings were recorded during that calendar month."
                />
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default ReportsPage;
