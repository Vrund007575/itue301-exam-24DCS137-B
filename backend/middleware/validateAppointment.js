const mongoose = require('mongoose');
const { ALLOWED_SLOTS } = require('../models/Appointment');

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Invalid or missing doctorId.' });
  }
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ success: false, message: 'Appointment date is required (YYYY-MM-DD).' });
  }

  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const parsedDate = dateMatch
    ? new Date(Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3])))
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid appointment date.' });
  }

  const normalizedAppointmentDate = new Date(Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate()));
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  if (normalizedAppointmentDate < todayUtc) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past.' });
  }
  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: `timeSlot must be one of: ${ALLOWED_SLOTS.join(', ')}` });
  }

  const resolvedVisitType = visitType || 'in-person';
  if (!['in-person', 'video'].includes(resolvedVisitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be either "in-person" or "video".' });
  }

  req.normalizedDate = normalizedAppointmentDate;
  req.body.visitType = resolvedVisitType;
  next();
};

module.exports = validateAppointment;
