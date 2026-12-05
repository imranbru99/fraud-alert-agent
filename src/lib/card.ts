const LONG_DIGITS = /(?:\d[ -]?){13,}/;

export function hasFullCardNumber(value: string) {
  return LONG_DIGITS.test(value);
}

export function rejectFullCard(fields: Record<string, string>) {
  for (const [key, value] of Object.entries(fields)) {
    if (hasFullCardNumber(value)) {
      return {
        error: "Hold Card does not store a full card number.",
        fieldErrors: { [key]: "Remove the long number. Four digits belong only in the last-four field." },
      };
    }
  }
  return null;
}
