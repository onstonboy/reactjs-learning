import { describe, expect, it } from 'vitest';
import { getSafeRedirectPath, getSafeUrl, sanitizeHtml } from './security';

describe('security utilities', () => {
  it('removes scripts, event handlers and javascript links from HTML', () => {
    const sanitized = sanitizeHtml(
      `<p>Hello</p><script>alert(1)</script><img src=x onerror="alert(1)"><a href="javascript:alert(1)">x</a>`,
    );
    expect(sanitized).toContain('<p>Hello</p>');
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('onerror');
    expect(sanitized).not.toContain('javascript:');
  });

  it('accepts only http and https URLs', () => {
    expect(getSafeUrl('https://example.com')).toBe('https://example.com/');
    expect(getSafeUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeUrl('data:text/html,evil')).toBeNull();
    expect(getSafeUrl('//evil.example')).toBeNull();
  });

  it('keeps redirects inside the application', () => {
    expect(getSafeRedirectPath('/courses/42')).toBe('/courses/42');
    expect(getSafeRedirectPath('//evil.example')).toBe('/courses');
    expect(getSafeRedirectPath('https://evil.example')).toBe('/courses');
  });
});
