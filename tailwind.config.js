import daisyui from 'daisyui'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Archivo"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        body: ['"Inter"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f4f7fb',
          100: '#e5ebf5',
          200: '#cdd6e9',
          300: '#a8b6d7',
          400: '#7c8bc1',
          500: '#5c6aa6',
          600: '#4b568c',
          700: '#404872',
          800: '#373d5f',
          900: '#2f344f',
        },
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        erhu: {
          primary: '#5c6aa6',
          'primary-content': '#f5f7fb',
          secondary: '#f59e0b',
          accent: '#14b8a6',
          neutral: '#1f2937',
          'base-100': '#f6f8fb',
          'base-200': '#e7ebf3',
          'base-300': '#d6dce7',
          info: '#0ea5e9',
          success: '#22c55e',
          warning: '#fbbf24',
          error: '#ef4444',
        },
      },
      'emerald',
    ],
  },
}
