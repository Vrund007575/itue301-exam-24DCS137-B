const express = require('express');
const { Appointment } = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();
const STATUS_SEQUENCE = ['booked', 'checked-in', 'in-consultation', 'completed'];

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType } = req.body;
    const normalizedDate = req.normalizedDate;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Selected doctor does not exist or is currently unavailable.' });
    }

    const existing = await Appointment.findOne({ doctorId, date: normalizedDate, timeSlot, status: { $ne: 'cancelled' } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This doctor is already booked for the selected date and time slot.' });
    }

    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: normalizedDate.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');
    return res.status(200).json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
});

router.get('/', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name phone');
    return res.status(200).json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: you can only cancel your own appointments.' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.status(200).json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    const currentIndex = STATUS_SEQUENCE.indexOf(appointment.status);
    const nextIndex = STATUS_SEQUENCE.indexOf(status);
    if (currentIndex === -1 || nextIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${status}". Allowed sequence: ${STATUS_SEQUENCE.join(' -> ')}.`,
      });
    }
    appointment.status = status;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    await appointment.populate('patientId', 'name phone');
    return res.status(200).json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
