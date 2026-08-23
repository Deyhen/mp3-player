/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#de8c33',
        'primary-hover': '#c47520',
        secondary: '#9c9c9c',
        layout: '#c87720',
        bg: '#282828',
        'bg-dark': '#252525',
        grey: '#848484',
        'grey-dark': '#414141',
        white: '#FFFFFF',
        black: '#000000'
      },
      fontSize: {
        xs: ['12px', '18px'],
        sm: ['14px', '20px'],
        base: ['16px', '22px'],
        lg: ['18px', '24px'],
        xl: ['20px', '28px'],
        '2xl': ['24px', '34px'],
        '3xl': ['28px', '42px'],
        '4xl': ['40px', '56px']
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      fontFamily: {
        montserrat: ['Montserrat', 'sans-serif'],
        assistant: ['Assistant', 'sans-serif'],
        apple: ['"Apple SD Gothic Neo"', 'sans-serif']
      },
      spacing: {
        xs: '360px',
        sm: '480px',
        md: '600px',
        lg: '768px',
        xl: '1024px',
        '2xl': '1280px',
        '3xl': '1440px'
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        },
        wavebar: {
          '0%, 60%, 100%': { transform: 'scaleY(0.3)' },
          '40%': { transform: 'scaleY(1)' }
        }
      },
      animation: {
        wavebar: 'wavebar 1s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.4s ease-out'
      }
    },
    screens: {
      xs: '360px',
      sm: '480px',
      md: '600px',
      lg: '768px',
      xl: '1024px',
      '2xl': '1280px',
      '3xl': '1440px'
    }
  },
  plugins: []
}
