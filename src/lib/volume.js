export function parseNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getSetVolume(set) {
  return parseNumber(set.reps) * parseNumber(set.weight);
}

export function formatWeightValue(value) {
  const roundedValue = Math.round(value * 10) / 10;

  if (roundedValue >= 1000) {
    return roundedValue.toLocaleString();
  }

  return String(roundedValue);
}

export function normalizeName(value) {
  return value.trim().toLowerCase();
}
