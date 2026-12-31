import fx from './effects/fx.js';
import dg from './diagrams/diagram.js';
import * as lib from './moments/lib.js';
import wordHighlight from './moments/word-highlight/moment.js';

const PALETTE = {
	bg: '#1A1B1C',
	ink: '#F4F5F6',
	accent: '#2DB89A'
};

function boot() {
	// 1. Hero WebGL soft-light-bars shader (automatic CSS fallback & reduced-motion handling)
	const heroLayer = document.getElementById('hero-fx-layer');
	if (heroLayer && fx && typeof fx.mount === 'function') {
		fx.mount(heroLayer, 'soft-light-bars', {
			palette: PALETTE,
			seed: 17,
			params: {
				speed: 0.42,
				bars: 6,
				tilt: 0.55,
				softness: 0.65,
				glow: 0.92,
				breathe: 0.55,
				haze: 0.48,
				stipple: 0.35,
				grain: 0.42,
				calm: 0.68,
				calmX: 0.24,
				calmY: 0.52
			}
		}).catch(function () {
			// Fallback CSS background already sits on #hero-fx-layer
		});
	}

	// 2. Pulsing Return-Flow architecture diagram
	if (dg && typeof dg.auto === 'function') {
		dg.auto(document);
	}

	// 3. Scroll-driven word-highlight editorial thesis
	const statement = document.querySelector('[data-moment="word-highlight"]');
	if (statement) {
		try {
			wordHighlight(statement, { from: 0.86, to: 0.42 }, lib);
		} catch (e) {
			// Content stays readable in full bone white
		}
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
	boot();
}
