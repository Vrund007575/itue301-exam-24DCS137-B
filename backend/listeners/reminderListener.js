const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', (payload) => {
  const { appointmentNo, doctorName, date, timeSlot } = payload || {};
  console.log(`[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | Dr. ${doctorName} | ${date} ${timeSlot}`);
  setTimeout(() => {
    try {
      if (!appointmentNo) throw new Error('Missing appointmentNo in reminder payload');
      console.log(`[REMINDER] done  | ${new Date().toISOString()} | SMS sent for ${appointmentNo}`);
    } catch (err) {
      console.error(`[REMINDER] error | ${new Date().toISOString()} | ${err.message}`);
    }
  }, 2000);
});
