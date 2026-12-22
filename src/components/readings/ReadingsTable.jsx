import { getGlucoseBadge } from '../../utils/constants.js';

function ReadingsTable({ readings, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time Slot</th>
            <th>Glucose Level (mg/dL)</th>
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => {
            const badge = getGlucoseBadge(reading.glucose_value);
            const formattedDate = String(reading.reading_date).slice(0, 10);
            return (
              <tr key={reading.id}>
                <td>{formattedDate}</td>
                <td className="td-strong">{reading.time_slot}</td>
                <td>
                  <div className="glucose-cell">
                    <span className="td-mono">
                      {reading.glucose_value}{' '}
                      <span className="unit-inline">mg/dL</span>
                    </span>
                    <span className={`badge ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                </td>
                <td className="td-actions">
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onEdit(reading)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onDelete(reading)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ReadingsTable;
