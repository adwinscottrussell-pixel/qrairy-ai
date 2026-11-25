/** @type {import('tailwind').Config} */
module.exports = {
    blocklist: ["overline"],
    darkMode: ["class"],
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./public/index.html"
    ],
    theme: {
        extend: {
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)'
            },
            colors: {
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                ink: '#070B14',
                navy: '#0A0E17',
                cardd: '#101726',
                cardd2: '#151D2E',
                paper: '#F7F8FA',
                orange: {
                    DEFAULT: '#FF6B00',
                    soft: '#FF9B40',
                    pale: '#FFE7D6',
                    deep: '#E56000'
                },
                mist: '#A7AEBD',
                // LOGIN-03a: login design reference (qraivy-login-design-reference @ aec5d34)
                qraivy: {
                    orange: '#FF5A1F',
                    ember: '#E04812',
                    deep: '#0B0B0D',
                    card: '#151518',
                    input: '#121215',
                    edge: '#2A2A30'
                }
            },
            fontFamily: {
                display: ['"Plus Jakarta Sans"', 'sans-serif'],
                body: ['"Inter"', 'sans-serif'],
                // LOGIN-03a: login design reference fonts (self-hosted in src/login/login-fonts.css)
                jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
                dmsans: ['"DM Sans"', 'sans-serif'],
                manrope: ['Manrope', 'sans-serif'],
                cormorant: ['"Cormorant Garamond"', 'serif'],
                dmserif: ['"DM Serif Display"', 'serif'],
                bricolage: ['"Bricolage Grotesque"', 'sans-serif'],
                fraunces: ['Fraunces', 'serif'],
                playfair: ['"Playfair Display"', 'serif'],
                marcellus: ['Marcellus', 'serif'],
                italiana: ['Italiana', 'serif'],
                bebas: ['"Bebas Neue"', 'sans-serif'],
                unbounded: ['Unbounded', 'sans-serif'],
                cinzel: ['Cinzel', 'serif']
            },
            boxShadow: {
                premium: '0 24px 48px -16px rgba(7,11,20,0.18)',
                chip: '0 16px 40px -12px rgba(7,11,20,0.45)',
                glow: '0 0 48px -8px rgba(255,107,0,0.45)'
            },
            keyframes: {
                'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
                'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
                marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
                floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
                shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } }
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                marquee: 'marquee 52s linear infinite',
                floaty: 'floaty 6s ease-in-out infinite',
                shimmer: 'shimmer 3.2s linear infinite'
            }
        }
    },
    plugins: [require("tailwindcss-animate")],
};