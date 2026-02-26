/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.8' },
          '100%': { transform: 'scale(4)', opacity: '0' }
        },
        bounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-2px)' }
        },
        'scale-in': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        'slide-in': {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in-scale': {
          '0%': { 
            opacity: '0',
            transform: 'scale(0.95)'
          },
          '100%': { 
            opacity: '1',
            transform: 'scale(1)'
          }
        },
        'slide-up-fade': {
          '0%': { 
            opacity: '0',
            transform: 'translateY(10px)'
          },
          '100%': { 
            opacity: '1',
            transform: 'translateY(0)'
          }
        },
        'spin-fade': {
          '0%': { 
            opacity: '0',
            transform: 'rotate(-180deg) scale(0.5)'
          },
          '100%': { 
            opacity: '1',
            transform: 'rotate(0) scale(1)'
          }
        },
        fadeInDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInScale: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUpFade: {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        spinFade: {
          '0%': { opacity: '0', transform: 'rotate(0deg)' },
          '100%': { opacity: '1', transform: 'rotate(360deg)' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '1' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
      },
      animation: {
        ripple: 'ripple 0.6s linear',
        'bounce-once': 'bounce 0.3s ease-in-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
        'fade-in-scale': 'fade-in-scale 0.3s ease-out',
        'slide-up-fade': 'slide-up-fade 0.4s ease-out',
        'spin-fade': 'spin-fade 0.5s ease-out','fade-in-down': 'fadeInDown 0.3s ease-out',
        'fade-in-scale': 'fadeInScale 0.2s ease-out',
        'slide-up-fade': 'slideUpFade 0.2s ease-out',
        'spin-fade': 'spinFade 0.3s ease-out',
        'ripple': 'ripple 0.6s linear',
      }
    },
  },
  
  plugins: [],
}

