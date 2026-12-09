import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('heic2any', () => ({ default: vi.fn() }));

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

describe('IMAGE_ACCEPT on iPhone', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('uses MIME types without HEIC so iOS hands over JPEG photos', async () => {
    vi.stubGlobal('navigator', {
      userAgent: IPHONE_UA,
      platform: 'iPhone',
      maxTouchPoints: 5,
    });
    const { IMAGE_ACCEPT } = await import('../js/utils/image-input-utils.js');
    expect(IMAGE_ACCEPT).toContain('image/jpeg');
    expect(IMAGE_ACCEPT.toLowerCase()).not.toContain('heic');
    expect(IMAGE_ACCEPT).not.toContain('.jpg');
  });

  it('keeps the extension list on desktop', async () => {
    const { IMAGE_ACCEPT } = await import('../js/utils/image-input-utils.js');
    expect(IMAGE_ACCEPT).toContain('.heic');
  });
});
