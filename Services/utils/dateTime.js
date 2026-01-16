// /Services/utils/dateTime.js
const { DateTime } = require('luxon');

const TIMEZONE = 'Africa/Nairobi';
const DISPLAY_FORMAT = 'yyyy-LL-dd HH:mm'; // Example format

module.exports = {
  now: () => DateTime.now().setZone(TIMEZONE),
  parse: (str) => DateTime.fromISO(str, { zone: TIMEZONE }),
  format: (dt, fmt = DISPLAY_FORMAT) => DateTime.fromJSDate(dt).setZone(TIMEZONE).toFormat(fmt),
  toUTC: (dt) => DateTime.fromJSDate(dt).toUTC(),
  fromUTC: (dt) => DateTime.fromJSDate(dt).setZone(TIMEZONE),
  TIMEZONE,
  DISPLAY_FORMAT,
};