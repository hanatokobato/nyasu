import { Be_Vietnam_Pro } from 'next/font/google';

export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '600', '800'],
});

// Only the wordmark is italic, so its face is loaded on its own instead of
// adding an italic face for every weight.
export const beVietnamProItalic = Be_Vietnam_Pro({
  subsets: ['latin'],
  weight: '800',
  style: 'italic',
});
