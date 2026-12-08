const STATUS_COLORS = {
  booked: { bg: '#DBEAFE', text: '#1D4ED8' },
  'checked-in': { bg: '#CCFBF1', text: '#0F766E' },
  'in-consultation': { bg: '#FFEDD5', text: '#C2410C' },
  completed: { bg: '#DCFCE7', text: '#15803D' },
  cancelled: { bg: '#F1F5F9', text: '#475569' },
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getInitials(name = 'DR') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="card appt-card">
      <div className="appt-card-top">
        <span className="appt-no">{appointmentNo}</span>
        <div className="badges-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="doc-row">
        <div className="doc-avatar">{getInitials(doctorName)}</div>
        <div>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--navy-900)' }}>
            {doctorName}
          </h3>
          <span className="meta-label">Clinic Consultation</span>
        </div>
      </div>

      <div className="appt-meta">
        <div>
          <span className="meta-label">Date</span>
          <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <strong>{timeSlot}</strong>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
        </div>
        <div>
          <span className="meta-label">Consultation Fee</span>
          <strong>&#8377;{fee} INR</strong>
        </div>
      </div>

      {status === 'booked' && (
        <div style={{ marginTop: '2px' }}>
          <button
            type="button"
            className="btn btn-danger"
            style={{ width: '100%' }}
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}