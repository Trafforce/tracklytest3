import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#1c1c1e',
        'surface-light': '#2c2c2e',
        'text-primary': '#ffffff',
        'text-secondary': '#8e8e93',
        'impact-1': '#3a3a3c',
        'impact-2': '#6b6b6d',
        'impact-3': '#9a9a9c',
        'impact-4': '#cbcbcd',
        'impact-5': '#ffffff',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
