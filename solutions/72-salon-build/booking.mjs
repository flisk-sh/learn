// The salon is open from 9 to 17, and each visit takes one hour.
const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

export function freeSlots(booked) {
  return HOURS.filter((hour) => !booked.includes(hour));
}
