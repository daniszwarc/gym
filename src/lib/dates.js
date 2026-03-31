const longDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatLongDate(isoString) {
  return longDateFormatter.format(new Date(isoString));
}

export function formatDateTime(isoString) {
  return dateTimeFormatter.format(new Date(isoString));
}

export function getMonthKey(isoString) {
  const date = new Date(isoString);
  return `${date.getFullYear()}-${date.getMonth()}`;
}
