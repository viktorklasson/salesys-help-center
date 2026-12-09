export function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}
