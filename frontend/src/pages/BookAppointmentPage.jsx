import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (res.ok && data.doctors) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) setDoctorId(firstAvailable._id);
        }
      } catch {
        setError('Unable to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  // Derived during render from selected doctor & visitType (never stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to book appointment.');
        return;
      }

      setBookedNo(data.appointment.appointmentNo);
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">Choose your specialist, preferred slot, and visit mode.</p>
        </div>
      </div>

      <div className="booking-layout">
        <form className="card" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {bookedNo && (
            <div className="alert alert-success">
              Appointment confirmed! Your Appointment No is <strong>{bookedNo}</strong>.
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Specialist Doctor</label>
            <select
              className="form-control"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={loadingDoctors}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} &mdash; {doc.specialization} (&#8377;{doc.consultationFee} INR)
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Select Time Slot</label>
            <div className="slot-grid">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                  onClick={() => setTimeSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Visit Type</label>
            <div className="visit-toggle">
              <button
                type="button"
                className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                onClick={() => setVisitType('in-person')}
              >
                <strong style={{ display: 'block' }}>In-Person Clinic</strong>
                <span className="meta-label">Standard consultation fee</span>
              </button>
              <button
                type="button"
                className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                onClick={() => setVisitType('video')}
              >
                <strong style={{ display: 'block' }}>Video Visit (20% Off)</strong>
                <span className="meta-label">80% of consultation fee</span>
              </button>
            </div>
          </div>

          <div className="fee-card">
            <div>
              <div className="fee-card-title">Total Consultation Amount</div>
              <div className="fee-amount-row">
                <span>Payable fee: &#8377;{payableFee}</span>
                {visitType === 'video' && selectedDoctor && (
                  <span className="fee-strike">&#8377;{selectedDoctor.consultationFee}</span>
                )}
              </div>
            </div>
            <div className="fee-badges">
              <span className="currency-pill">INR</span>
              {visitType === 'video' && selectedDoctor && (
                <span className="savings-pill">20% VIDEO SAVED</span>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || loadingDoctors}
          >
            {submitting ? 'Confirming Slot...' : 'Confirm Appointment'}
          </button>
        </form>

        <aside className="card">
          <h3 style={{ marginBottom: '10px', color: 'var(--navy-900)' }}>Booking Summary</h3>
          <p className="page-subtitle" style={{ marginBottom: '16px' }}>
            Real-time slot conflict protection prevents double-bookings across the clinic.
          </p>
          {selectedDoctor && (
            <div style={{ display: 'grid', gap: '10px', fontSize: '0.92rem' }}>
              <div><span className="meta-label">Doctor</span><strong>{selectedDoctor.name}</strong></div>
              <div><span className="meta-label">Department</span><strong>{selectedDoctor.specialization}</strong></div>
              <div><span className="meta-label">Selected Slot</span><strong>{date} at {timeSlot}</strong></div>
              <div><span className="meta-label">Amount</span><strong>&#8377;{payableFee} INR</strong></div>
              <div><span className="meta-label">Availability</span><strong>{selectedDoctor.isAvailable ? 'Available' : 'Currently Unavailable'}</strong></div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}