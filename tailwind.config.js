/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Token DESIGN v2
        lime: '#A4CF3A',
        'lime-hover': '#93BD2B',
        'lime-tint': '#EAF4D3',
        forest: '#14301A',
        'forest-soft': '#1F4A2B',
        'on-forest-muted': '#C9D8B6',
        cream: '#F8F9F5',
        surface: '#FFFFFF',
        border: '#DFE5DA',
        'text-muted': '#576451',
        success: '#25611E',
        'success-bg': '#E3F3C6',
        warning: '#6B4E00',
        'warning-bg': '#FFF3C4',
        danger: '#B42318',
        'danger-bg': '#FDE8E6',
        frame: '#F0F4E9',
        // Alias nama lama supaya sisa kode tetap terbaca
        primary: '#14301A',
        'primary-dark': '#14301A',
        'primary-tint': '#EAF4D3',
        accent: '#A4CF3A',
        'accent-tint': '#EAF4D3',
        background: '#F8F9F5',
        text: '#14301A',
        error: '#B42318',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        photo: '14px',
        banner: '20px',
        thumb: '12px',
        bar: '28px',
        control: '12px',
        chip: '999px',
        badge: '6px',
      },
      boxShadow: {
        card: 'none',
        float: '0 4px 16px rgba(20, 48, 26, 0.09)',
        bar: '0 4px 16px rgba(20, 48, 26, 0.09)',
        // Pil menu aktif di rel samping: bayangan jauh lebih halus dari float.
        pill: '0 2px 10px rgba(20, 48, 26, 0.08)',
      },
      fontSize: {
        title: ['24px', { lineHeight: '1.25', fontWeight: '750', letterSpacing: '-0.03em' }],
        section: ['18px', { lineHeight: '1.4', fontWeight: '700', letterSpacing: '-0.02em' }],
        card: ['14px', { lineHeight: '1.4', fontWeight: '600' }],
        price: ['17px', { lineHeight: '1.35', fontWeight: '750', letterSpacing: '-0.02em' }],
        hero: ['26px', { lineHeight: '1.35', fontWeight: '750', letterSpacing: '-0.025em' }],
        body: ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
}
