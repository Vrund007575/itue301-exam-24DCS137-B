import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BookAppointmentPage from './pages/BookAppointmentPage';
import LoginPage from './pages/LoginPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="container">
            <Suspense fallback={<div className="card">Loading doctor tools...</div>}>
              <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookAppointmentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-appointments"
                  element={
                    <ProtectedRoute>
                      <MyAppointmentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/doctor"
                  element={
                    <ProtectedRoute requiredRole="doctor">
                      <DoctorPanel />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Suspense>
          </main>
          <footer className="clinic-footer">
            <div className="clinic-footer-inner">
              <span><strong>MediSlot Clinic</strong> &bull; Multi-Speciality Care Portal</span>
              <span>OPD Hours: 09:00 AM &ndash; 12:30 PM &bull; 24x7 Online Slot Booking</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}