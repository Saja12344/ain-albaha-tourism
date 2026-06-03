/** مسار ملف من public/ — يعمل محلياً وعلى GitHub Pages */
export function publicUrl(path: string): string {
  if (!path || path.startsWith("http")) return path;
  const clean = path.startsWith("/") ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${clean}`;
}
