import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function MyAppointmentsPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const fetchMyAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load');
        }

        const data = await res.json();
        setAppointments(data.appointments || []);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (res.ok && data.doctors) setDoctors(data.doctors);
      } catch {
        // non-blocking directory preview
      }
    };

    fetchMyAppointments();
    fetchDoctors();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data.appointment : item))
      );
    } catch {
      setError('Network error while cancelling appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  const activeCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div>
      <section className="clinic-banner">
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.name || 'Patient'}
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.94rem', marginTop: '4px' }}>
            Manage your multi-speciality clinic visits or book a same-day video consultation.
          </p>
          <div className="clinic-banner-meta">
            <span className="banner-chip">Morning OPD: 09:00 &ndash; 12:30</span>
            <span className="banner-chip">20% Off Video Consultations</span>
            <span className="banner-chip">Zero Double-Booking Guarantee</span>
          </div>
        </div>
        <Link
          to="/book"
          className="btn btn-primary"
          style={{ textDecoration: 'none', background: '#14b8a6', color: '#042f2e' }}
        >
          + Book New Visit
        </Link>
      </section>

      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-tile teal">
            <span className="meta-label">Total Appointments</span>
            <div className="stat-value">{appointments.length}</div>
          </div>
          <div className="stat-tile blue">
            <span className="meta-label">Upcoming Booked</span>
            <div className="stat-value">{activeCount}</div>
          </div>
          <div className="stat-tile indigo">
            <span className="meta-label">Video Consultations</span>
            <div className="stat-value">{videoCount}</div>
          </div>
        </div>
      )}

      <div className="page-header" style={{ marginBottom: '14px' }}>
        <div>
          <h2 className="section-title">My Appointments</h2>
          <p className="page-subtitle">Filter by status or consultation format.</p>
        </div>
      </div>

      <div className="filters-bar">
        <label>
          Status:
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>

        <label>
          Visit Type:
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>

      {loading && <div className="card">Loading your appointments...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '36px' }}>
          <h3 style={{ marginBottom: '6px' }}>No appointments match these filters</h3>
          <p className="page-subtitle" style={{ marginBottom: '16px' }}>
            Try resetting filters or schedule a consultation with one of our specialists below.
          </p>
          <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Schedule Appointment
          </Link>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="cards-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Assigned Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}

      {doctors.length > 0 && (
        <section className="section-block">
          <h2 className="section-title">Our Multi-Speciality Doctors</h2>
          <p className="page-subtitle" style={{ marginBottom: '16px' }}>
            Verified clinic specialists available for in-person &amp; discounted video visits.
          </p>
          <div className="cards-grid">
            {doctors.map((doc) => (
              <div key={doc._id} className="card spec-card">
                <div className="appt-card-top">
                  <strong style={{ fontSize: '1.05rem', color: 'var(--navy-900)' }}>{doc.name}</strong>
                  <span className={`avail-badge ${doc.isAvailable ? 'avail-yes' : 'avail-no'}`}>
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="page-subtitle">
                  Department: <strong>{doc.specialization}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <strong>&#8377;{doc.consultationFee} INR</strong>{' '}
                    <span className="meta-label" style={{ display: 'inline' }}>
                      (Video &#8377;{Math.round(doc.consultationFee * 0.8)})
                    </span>
                  </span>
                  <Link
                    to="/book"
                    className="btn btn-outline"
                    style={{ textDecoration: 'none', padding: '7px 14px', fontSize: '0.84rem' }}
                  >
                    Book Visit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}