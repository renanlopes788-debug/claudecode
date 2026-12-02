/** Helpers with no Node-only imports: shared by the server and the in-browser demo. */
export const now = () => new Date().toISOString();
export const addDays = (d, n) => new Date(new Date(d).getTime() + n * 864e5).toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
export const parseJson = (s, fallback) => {
  if (s == null) return fallback;
  if (typeof s !== 'string') return s;
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
};
