import { describe, expect, it } from 'vitest';
import { resolveSource, sanitizeKey } from './sources';

const own = 'portfolio-brice.web.app';

describe('sanitizeKey', () => {
  it('réduit une valeur libre à une clé sûre', () => {
    expect(sanitizeKey('  Mon CV Été 2026 ')).toBe('mon-cv-ete-2026');
    expect(sanitizeKey('a'.repeat(80), 10)).toHaveLength(10);
    expect(sanitizeKey('***')).toBe('');
  });
});

describe('resolveSource', () => {
  it('privilégie utm_source', () => {
    expect(
      resolveSource('?utm_source=cv', 'https://www.google.com/', own),
    ).toBe('cv');
    expect(resolveSource('?utm_source=LinkedIn', '', own)).toBe('linkedin');
    expect(resolveSource('?utm_source=%2A%2A', '', own)).toBe('other');
  });

  it('reconnaît le site d’origine', () => {
    expect(resolveSource('', 'https://www.google.fr/', own)).toBe('google');
    expect(resolveSource('', 'https://lnkd.in/abc', own)).toBe('linkedin');
    expect(resolveSource('', 'https://chatgpt.com/', own)).toBe('ai');
    expect(resolveSource('', 'https://life-rise.web.app/', own)).toBe(
      'projects',
    );
    expect(resolveSource('', 'https://inconnu.example/', own)).toBe('other');
  });

  it('compte comme direct l’absence de referrer et les liens internes', () => {
    expect(resolveSource('', '', own)).toBe('direct');
    expect(resolveSource('', `https://${own}/projets`, own)).toBe('direct');
  });

  it('classe un referrer illisible en « autre »', () => {
    expect(resolveSource('', 'pas une url', own)).toBe('other');
    expect(resolveSource('', 'about:blank', own)).toBe('direct');
  });
});
