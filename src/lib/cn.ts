type ClassDictionary = Record<string, boolean | null | undefined>;
type ClassArray = ClassValue[];
type ClassValue = string | number | null | false | undefined | ClassDictionary | ClassArray;

export function cn(...inputs: ClassValue[]) {
  return inputs.flatMap(normalizeClassValue).join(" ");
}

function normalizeClassValue(value: ClassValue): string[] {
  if (!value) return [];
  if (typeof value === "string" || typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(normalizeClassValue);
  return Object.entries(value)
    .filter(([, enabled]) => Boolean(enabled))
    .map(([key]) => key);
}
