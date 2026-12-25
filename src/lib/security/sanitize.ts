const ALLOWED_PROTOCOLS = new Set(['https:', 'mailto:']);

export function sanitizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return null;
    return trimmed;
  } catch {
    return null;
  }
}

export function sanitizeBareEmail(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const bare = raw
    .trim()
    .replace(/^mailto:/i, '')
    .trim();
  if (!bare || !bare.includes('@') || /\s/.test(bare)) return null;
  return sanitizeUrl(`mailto:${bare}`) ? bare : null;
}
