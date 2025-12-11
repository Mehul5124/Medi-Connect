import { format, parseISO, isToday, isTomorrow, isPast } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '';
  return format(parseISO(date), 'MMM dd, yyyy');
};

export const formatTime = (time) => {
  if (!time) return '';
  return format(parseISO(time), 'hh:mm a');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(parseISO(date), 'MMM dd, yyyy hh:mm a');
};

export const isAppointmentToday = (date) => {
  return isToday(parseISO(date));
};

export const isAppointmentTomorrow = (date) => {
  return isTomorrow(parseISO(date));
};

export const isAppointmentPast = (date) => {
  return isPast(parseISO(date));
};

export const getRelativeTime = (date) => {
  const appointmentDate = parseISO(date);
  if (isToday(appointmentDate)) return 'Today';
  if (isTomorrow(appointmentDate)) return 'Tomorrow';
  return formatDate(date);
};
