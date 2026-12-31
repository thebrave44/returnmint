(function () {
	'use strict';

	var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
	var desktopQuery = window.matchMedia('(min-width: 960px)');
	var lenis = null;
	var tickerCallback = null;

	function reducedMotion() {
		return motionQuery.matches;
	}

	function setupMobileNav() {
		var toggle = document.getElementById('nav-toggle');
		var drawer = document.getElementById('mobile-nav');
		if (!toggle || !drawer) {
			return;
		}
		toggle.addEventListener('click', function () {
			var open = !drawer.hidden;
			drawer.hidden = open;
			toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
		});
		drawer.querySelectorAll('a').forEach(function (link) {
			link.addEventListener('click', function () {
				drawer.hidden = true;
				toggle.setAttribute('aria-expanded', 'false');
			});
		});
	}

	function setupButtonFeedback() {
		if (!globalThis.Motion || typeof globalThis.Motion.animate !== 'function') {
			return;
		}
		document.querySelectorAll('.btn').forEach(function (button) {
			button.addEventListener('pointerdown', function () {
				if (reducedMotion() || button.disabled) {
					return;
				}
				globalThis.Motion.animate(
					button,
					{ transform: 'scale(0.975)' },
					{ duration: 0.09, ease: [0.23, 1, 0.32, 1] }
				);
			});
			var release = function () {
				if (reducedMotion()) {
					return;
				}
				globalThis.Motion.animate(
					button,
					{ transform: 'scale(1)' },
					{ duration: 0.13, ease: [0.23, 1, 0.32, 1] }
				);
			};
			button.addEventListener('pointerup', release);
			button.addEventListener('pointercancel', release);
			button.addEventListener('pointerleave', release);
		});
	}

	function transitionStep(element, direction) {
		if (!element || reducedMotion() || !globalThis.Motion || typeof globalThis.Motion.animate !== 'function') {
			return;
		}
		var startX = direction === 'back' ? '-14px' : '14px';
		globalThis.Motion.animate(
			element,
			{ opacity: [0, 1], transform: ['translateX(' + startX + ')', 'translateX(0px)'] },
			{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }
		);
	}

	function revealQueueRow(row) {
		if (!row || reducedMotion() || !globalThis.Motion || typeof globalThis.Motion.animate !== 'function') {
			return;
		}
		globalThis.Motion.animate(
			row,
			{ opacity: [0, 1], transform: ['translateY(-6px)', 'translateY(0px)'] },
			{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }
		);
	}

	function pulseVoucherMinted(element) {
		if (!element || reducedMotion() || !globalThis.Motion || typeof globalThis.Motion.animate !== 'function') {
			return;
		}
		globalThis.Motion.animate(
			element,
			{ opacity: [0.65, 1], transform: ['scale(0.97)', 'scale(1)'] },
			{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }
		);
	}

	function animateModalOpen(box) {
		if (!box || reducedMotion() || !globalThis.Motion || typeof globalThis.Motion.animate !== 'function') {
			return;
		}
		globalThis.Motion.animate(
			box,
			{ opacity: [0, 1], transform: ['scale(0.96)', 'scale(1)'] },
			{ duration: 0.19, ease: [0.23, 1, 0.32, 1] }
		);
	}

	function teardown() {
		if (lenis) {
			lenis.destroy();
			lenis = null;
		}
		if (tickerCallback && globalThis.gsap) {
			globalThis.gsap.ticker.remove(tickerCallback);
			tickerCallback = null;
		}
		if (globalThis.ScrollTrigger) {
			globalThis.ScrollTrigger.getAll().forEach(function (trigger) {
				trigger.kill();
			});
		}
	}

	function setupScrollChoreography() {
		if (reducedMotion() || !globalThis.gsap || !globalThis.ScrollTrigger) {
			return;
		}
		var gsap = globalThis.gsap;
		var ScrollTrigger = globalThis.ScrollTrigger;
		gsap.registerPlugin(ScrollTrigger);

		if (globalThis.Lenis) {
			lenis = new globalThis.Lenis({
				autoRaf: false,
				anchors: true,
				respectReducedMotion: true
			});
			lenis.on('scroll', ScrollTrigger.update);
			tickerCallback = function (time) {
				lenis.raf(time * 1000);
			};
			gsap.ticker.add(tickerCallback);
			gsap.ticker.lagSmoothing(0);
		}

		// Moment 1: One-shot hero entrance on landing page (visible by default without JS)
		var revealLines = document.querySelectorAll('.reveal-line > span');
		if (revealLines.length) {
			gsap.from(revealLines, {
				yPercent: 105,
				duration: 0.72,
				ease: 'power3.out',
				stagger: 0.085,
				clearProps: 'transform'
			});
		}

		var heroSupport = document.querySelectorAll('.hero-lead, .hero-cta-row, .hero-specs');
		if (heroSupport.length) {
			gsap.from(heroSupport, {
				y: 12,
				opacity: 0,
				duration: 0.46,
				ease: 'power2.out',
				stagger: 0.06,
				delay: 0.24,
				clearProps: 'transform,opacity'
			});
		}

		var voucher = document.querySelector('.voucher-specimen');
		if (voucher) {
			gsap.from(voucher, {
				clipPath: 'inset(0 0 100% 0)',
				duration: 0.78,
				ease: 'power3.out',
				delay: 0.12,
				clearProps: 'clipPath'
			});
		}

		// Moment 2: Desktop-only capabilities vertical ledger rail
		var railFill = document.querySelector('.ledger-rail-fill');
		var ledgerList = document.querySelector('.ledger-list');
		if (railFill && ledgerList && desktopQuery.matches) {
			gsap.set(railFill, { scaleY: 0, transformOrigin: 'top center' });
			gsap.to(railFill, {
				scaleY: 1,
				ease: 'none',
				scrollTrigger: {
					trigger: ledgerList,
					start: 'top 74%',
					end: 'bottom 68%',
					scrub: 0.25
				}
			});
		}
	}

	if (typeof motionQuery.addEventListener === 'function') {
		motionQuery.addEventListener('change', function () {
			if (reducedMotion()) {
				teardown();
			}
		});
	}

	window.addEventListener('pagehide', teardown);
	setupMobileNav();
	setupButtonFeedback();
	setupScrollChoreography();

	globalThis.ReturnMintMotion = {
		transitionStep: transitionStep,
		revealQueueRow: revealQueueRow,
		pulseVoucherMinted: pulseVoucherMinted,
		animateModalOpen: animateModalOpen,
		reducedMotion: reducedMotion,
		teardown: teardown
	};
})();
