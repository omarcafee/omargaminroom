/**
 * Downloads a file from an authenticated API endpoint using authFetch and triggers browser download.
 */
export async function downloadAuthenticatedFile(authFetch, url, fallbackFilename) {
  const res = await authFetch(url);
  if (!res.ok) {
    let message = 'فشل تحميل الملف';
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch (_) {}
    throw new Error(message);
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i);
  const filename = match ? match[1].replace(/['"]/g, '').trim() : fallbackFilename;

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}
