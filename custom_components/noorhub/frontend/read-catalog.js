// Standard JSON imports with attributes cannot be parsed by older Android WebViews.
// Resolve beside this module so HA's versioned paths and ingress prefixes are kept.
export async function readCatalog(relativePath) {
  const url = new URL(relativePath, import.meta.url);
  if (url.protocol === 'file:' && typeof document === 'undefined') {
    // The calendar is also imported directly by the offline Node calendar tests.
    const {readFile} = await import('node:fs/promises');
    return JSON.parse(await readFile(url, 'utf8'));
  }
  const response = await fetch(url, {mode: 'same-origin'});
  if (!response.ok) throw new Error(`Failed to load ${relativePath} (HTTP ${response.status})`);
  return response.json();
}
