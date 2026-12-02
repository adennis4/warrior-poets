/**
 * @jest-environment jsdom
 */

/**
 * Tests for the GoatCounter loader in js/nav.js. nav.js is a browser-global
 * script, so it is loaded with `require` for its side effects (window.WP).
 */
require('../js/nav.js');

describe('loadAnalytics', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    window.history.replaceState({}, '', '/');
  });

  const countScripts = () => document.head.querySelectorAll('script[data-goatcounter]');

  test('is a no-op for the placeholder or an empty site code', () => {
    window.WP.loadAnalytics('YOUR_SITE_CODE');
    window.WP.loadAnalytics('');
    expect(countScripts()).toHaveLength(0);
  });

  test('uses the wpff site by default', () => {
    window.WP.loadAnalytics();
    const scripts = countScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].dataset.goatcounter).toBe('https://wpff.goatcounter.com/count');
  });

  test('injects the async GoatCounter script for a real site code', () => {
    window.WP.loadAnalytics('wpff');
    const scripts = countScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].dataset.goatcounter).toBe('https://wpff.goatcounter.com/count');
    expect(scripts[0].getAttribute('src')).toBe('//gc.zgo.at/count.js');
    expect(scripts[0].async).toBe(true);
  });

  test('does not load on the OAuth return URL carrying a session token', () => {
    window.history.replaceState({}, '', '/wagers.html?login=success&token=secret');
    window.WP.loadAnalytics('wpff');
    expect(countScripts()).toHaveLength(0);
  });
});
