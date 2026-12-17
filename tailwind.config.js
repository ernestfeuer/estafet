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
        cream: '#F7F9EE',
        surface: '#FFFFFF',
        border: '#DDE6C8',
        'text-muted': '#5E6B55',
        success: '#25611E',
        'success-bg': '#E3F3C6',
        warning: '#6B4E00',
        'warning-bg': '#FFF3C4',
        danger: '#B42318',
        'danger-bg': '#FDE8E6',
        frame: '#EEF2E2',
        // Alias nama lama supaya sisa kode tetap terbaca
        primary: '#14301A',
        'primary-dark': '#14301A',
        'primary-tint': '#EAF4D3',
        accent: '#A4CF3A',
        'accent-tint': '#EAF4D3',
        background: '#F7F9EE',
        text: '#14301A',
        error: '#B42318',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        photo: '16px',
        banner: '24px',
        thumb: '12px',
        bar: '28px',
        control: '16px',
        chip: '999px',
        badge: '6px',
      },
      boxShadow: {
        card: 'none',
        float: '0 8px 24px rgba(20, 48, 26, 0.10)',
        bar: '0 8px 24px rgba(20, 48, 26, 0.10)',
        // Pil menu aktif di rel samping: bayangan jauh lebih halus dari float.
        pill: '0 2px 10px rgba(20, 48, 26, 0.08)',
      },
      fontSize: {
        title: ['24px', { lineHeight: '1.25', fontWeight: '800' }],
        section: ['18px', { lineHeight: '1.4', fontWeight: '700' }],
        card: ['14px', { lineHeight: '1.4', fontWeight: '600' }],
        price: ['17px', { lineHeight: '1.4', fontWeight: '800' }],
        hero: ['24px', { lineHeight: '1.25', fontWeight: '800' }],
        body: ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
}
