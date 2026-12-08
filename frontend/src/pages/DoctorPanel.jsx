import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;

    fetch(`${API_URL}/api/v1/doctors`)
      .then((r) => r.json())
      .then((d) => setDoctors(d.doctors || []))
      .catch(() => {});

    fetch(`${API_URL}/api/v1/appointments`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => setAppointments(d.appointments || []))
      .catch(() => {});
  }, [role, token]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const toggleAvailability = async (id) => {
    const res = await fetch(`${API_URL}/api/v1/doctors/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setDoctors((prev) => prev.map((d) => (d._id === id ? data.doctor : d)));
      setMessage(`Updated availability for ${data.doctor.name} (doctor cache invalidated).`);
    }
  };

  const advanceStatus = async (appt) => {
    const next = NEXT_STATUS[appt.status];
    if (!next) return;
    const res = await fetch(`${API_URL}/api/v1/appointments/${appt._id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: next }),
    });
    const data = await res.json();
    if (res.ok) {
      setAppointments((prev) => prev.map((a) => (a._id === appt._id ? data.appointment : a)));
      setMessage(`${appt.appointmentNo} moved to "${next}".`);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel &mdash; Status &amp; Availability</h1>
          <p className="page-subtitle">
            Toggle clinic availability and move patients forward through visit stages.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <section className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '12px' }}>Doctor Availability Controls</h3>
        <div className="cards-grid">
          {doctors.map((doc) => (
            <div key={doc._id} className="card" style={{ padding: '16px' }}>
              <strong>{doc.name}</strong>
              <p className="page-subtitle">{doc.specialization}</p>
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginTop: '12px', width: '100%' }}
                onClick={() => toggleAvailability(doc._id)}
              >
                {doc.isAvailable ? 'Available (Click to Pause)' : 'Unavailable (Click to Enable)'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 style={{ marginBottom: '12px' }}>Appointment Status Updates</h3>
        {appointments.length === 0 ? (
          <p className="page-subtitle">Placeholder for status updates &mdash; no appointments queued yet.</p>
        ) : (
          <div className="cards-grid">
            {appointments.map((appt) => (
              <div key={appt._id} className="card" style={{ padding: '16px' }}>
                <div className="appt-no">{appt.appointmentNo}</div>
                <strong style={{ display: 'block', marginTop: '8px' }}>
                  {appt.patientId?.name || 'Patient'}
                </strong>
                <div className="page-subtitle">
                  {appt.timeSlot} &bull; Status: <strong>{appt.status}</strong>
                </div>
                {NEXT_STATUS[appt.status] && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '12px', width: '100%' }}
                    onClick={() => advanceStatus(appt)}
                  >
                    Move to {NEXT_STATUS[appt.status]}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}