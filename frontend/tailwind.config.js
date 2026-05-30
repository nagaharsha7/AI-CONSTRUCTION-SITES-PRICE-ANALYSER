/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#0ea5e9',  // Sky 500
          600: '#0284c7',  // Sky 600
          700: '#0369a1',  // Sky 700
          800: '#075985',
          900: '#0c4a6e',
        },
        dark: {
          950: '#020617',  // Slate 950
          900: '#0f172a',  // Slate 900
          800: '#1e293b',  // Slate 800
          700: '#334155',  // Slate 700
        }
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
        'sky-gradient': 'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',
        'purple-gradient': 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-hover': '0 8px 32px 0 rgba(14, 165, 233, 0.15)',
      }
    },
  },
  plugins: [],
}
