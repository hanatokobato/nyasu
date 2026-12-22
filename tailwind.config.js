/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'action-gradient': 'linear-gradient(135deg, #ea580c, #c2410c)',
        'hero-gradient':
          'linear-gradient(135deg, #ffe082 0%, #ffb547 55%, #ff8a3d 100%)',
      },
      colors: {
        navy: '#1b2440',
        page: '#eef1f6',
        line: '#dfe4ee',
        muted: '#5a6480',
        accent: '#ff5a36',
        action: { DEFAULT: '#ea580c', dark: '#c2410c' },
        correct: '#15803d',
        incorrect: '#dc2626',
        warn: '#b45309',
        hero: '#ffb547',
        tint: { orange: '#fff3e0', green: '#e3f8e8' },
        level: {
          1: '#dc2626',
          2: '#b45309',
          3: '#15803d',
          4: '#2563eb',
          5: '#7c3aed',
        },
      },
      borderRadius: {
        card: '18px',
        hero: '20px',
        button: '16px',
        field: '14px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(27,36,64,.08)',
        action: '0 4px 12px rgba(194,65,12,.35)',
      },
      keyframes: {
        // Three wobbles, then the ball is gone.
        'ball-shake': {
          '0%, 26%, 52%, 78%': { transform: 'rotate(0deg)' },
          '8%, 34%, 60%': { transform: 'rotate(-16deg)' },
          '17%, 43%, 69%': { transform: 'rotate(16deg)' },
          '90%': { opacity: '1' },
          '100%': { opacity: '0', visibility: 'hidden' },
        },
        'catch-reveal': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'battle-hit': {
          '0%, 100%': { transform: 'translateX(0)', opacity: '1' },
          '25%, 75%': { transform: 'translateX(-6px)', opacity: '0.4' },
          '50%': { transform: 'translateX(6px)', opacity: '1' },
        },
        'battle-dodge': {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(14px)' },
        },
        // Sinks and fades, and stays that way.
        'battle-faint': {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(8px)', opacity: '0.3' },
        },
        'shiny-twinkle': {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
          '50%': { transform: 'scale(1.4) rotate(20deg)', opacity: '0.5' },
        },
        // Turns into a white shape, which then pulses and stays white.
        'evolve-glow': {
          '0%': { filter: 'brightness(1) invert(0)', transform: 'scale(1)' },
          '30%, 60%': {
            filter: 'brightness(0) invert(1)',
            transform: 'scale(0.8)',
          },
          '45%, 75%': {
            filter: 'brightness(0) invert(1)',
            transform: 'scale(1.05)',
          },
          '100%': {
            filter: 'brightness(0) invert(1)',
            transform: 'scale(0.9)',
          },
        },
      },
      animation: {
        'ball-shake': 'ball-shake 1.5s ease-in-out both',
        'catch-reveal': 'catch-reveal 300ms ease-out 1.5s both',
        // Hidden for 400 ms, so a quick page change shows no loading screen.
        'loading-reveal': 'catch-reveal 300ms ease-out 400ms both',
        'battle-hit': 'battle-hit 300ms ease-in-out',
        'battle-dodge': 'battle-dodge 300ms ease-out',
        'battle-faint': 'battle-faint 600ms ease-in both',
        'evolve-glow': 'evolve-glow 1.5s ease-in-out both',
        'shiny-twinkle': 'shiny-twinkle 1.1s ease-in-out 3',
      },
    },
  },
  plugins: [],
};
