/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
        map: {
          'category-gray': 'hsl(var(--map-category-gray))',
          'category-shadow': 'hsl(var(--map-category-shadow))',
          'day-ground': 'var(--map-day-ground)',
          'day-surface': 'var(--map-day-surface)',
          'day-text': 'var(--map-day-text)',
          'day-muted': 'var(--map-day-muted)',
          'day-border': 'var(--map-day-border)',
          'day-active': 'var(--map-day-active)',
          'road-major': 'var(--map-road-major)',
          'road-arterial': 'var(--map-road-arterial)',
          midnight: 'var(--map-midnight)',
          land: 'var(--map-land)',
          'road-highlight': 'var(--map-road-highlight)',
          'road-local': 'var(--map-road-local)',
          'deep-blue': 'var(--map-deep-blue)',
          royal: 'var(--map-royal)',
          electric: 'var(--map-electric)',
          ice: 'var(--map-ice)',
          cyan: 'var(--map-cyan)',
          gold: 'var(--map-gold)',
          champagne: 'var(--map-champagne)',
          text: 'var(--map-text)',
          muted: 'var(--map-muted)',
          forest: 'var(--map-forest)',
          park: 'var(--map-park)',
          building: 'var(--map-building)',
          urban: 'var(--map-urban)',
          water: 'var(--map-water)',
        },
        gamer: {
          cobalt: 'hsl(var(--gamer-cobalt))', ember: 'hsl(var(--gamer-ember))',
          void: 'hsl(var(--gamer-void))', jade: 'hsl(var(--gamer-jade))',
          mythic: 'hsl(var(--gamer-mythic))', frost: 'hsl(var(--gamer-frost))',
        },
        kingdom: {
          ink: 'hsl(var(--kingdom-ink))',
          surface: 'hsl(var(--kingdom-surface))',
          blue: 'hsl(var(--kingdom-blue))',
          cyan: 'hsl(var(--kingdom-cyan))',
          gold: 'hsl(var(--kingdom-gold))',
          field: {
            DEFAULT: 'hsl(var(--kingdom-field))',
            foreground: 'hsl(var(--kingdom-field-foreground))',
            muted: 'hsl(var(--kingdom-field-muted))',
          },
          text: 'hsl(var(--kingdom-text))',
          muted: 'hsl(var(--kingdom-muted))'
        },
  			brand: {
  				DEFAULT: 'hsl(var(--brand))',
  				foreground: 'hsl(var(--brand-foreground))'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
  			mono: ['var(--font-mono)']
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
