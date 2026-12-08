const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | trackingId=${trackingId} destination=${destinationCity} email=${customerEmail || 'unknown'}`
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[NOTIFY] done  ${new Date().toISOString()} | SMS sent for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
  }
});
