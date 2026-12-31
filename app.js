(function () {
	'use strict';

	var FREEMIUS_CONFIG = {
		product_id: '52200',
		plan_id: '92774',
		public_key: 'pk_dfd62da0dadace2bfa87a8045c0c5'
	};

	var SAMPLE_ITEMS = [
		{ id: 1, name: 'Merino Zip Jacket — Size M', price: 120.00 },
		{ id: 2, name: 'Canvas Trail Sneakers — US 10', price: 85.00 }
	];

	var BONUS_PCT = 10;
	var retainedTotal = 0;
	var issuedCoupons = 0;
	var rmaCounter = 100;
	var selectedIds = { 1: true };
	var selectedResolution = 'store_credit';
	var queue = [];
	var lastModalTrigger = null;

	var heroRetained = document.getElementById('hero-retained');
	var heroCoupons = document.getElementById('hero-coupons');
	var heroStamp = document.getElementById('hero-voucher-stamp');
	var heroCode = document.getElementById('hero-voucher-code');
	var heroRefundLine = document.getElementById('hero-refund-line');

	var step1 = document.getElementById('sb-step-1');
	var step2 = document.getElementById('sb-step-2');
	var step3 = document.getElementById('sb-step-3');
	var sbItems = document.getElementById('sb-items');
	var sbRes = document.getElementById('sb-resolutions');
	var sbExchangeWrap = document.getElementById('sb-exchange-wrap');
	var sbAdminQueue = document.getElementById('sb-admin-queue');
	var sbCouponPreview = document.getElementById('sb-coupon-preview');

	function usd(n) {
		return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	}

	function usdWhole(n) {
		return '$' + Math.round(Number(n || 0)).toLocaleString('en-US');
	}

	function selectedSubtotal() {
		var total = 0;
		SAMPLE_ITEMS.forEach(function (item) {
			if (selectedIds[item.id]) {
				total += item.price;
			}
		});
		return total;
	}

	function setActiveStep(stepNum) {
		document.querySelectorAll('.sb-steps li').forEach(function (li) {
			var n = Number(li.getAttribute('data-step'));
			li.classList.toggle('is-active', n === stepNum);
			li.classList.toggle('is-done', n < stepNum);
		});
	}

	function updateHeroKpis(lastCouponCode, resolutionType) {
		if (heroRetained) {
			heroRetained.textContent = usd(retainedTotal);
		}
		if (heroCoupons) {
			heroCoupons.textContent = String(issuedCoupons);
		}
		if (heroStamp && retainedTotal > 0) {
			heroStamp.textContent = resolutionType === 'exchange' ? 'Exchange Logged' : 'Credit Minted';
			heroStamp.classList.add('is-minted');
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.pulseVoucherMinted(heroStamp);
			}
		}
		if (heroRefundLine && retainedTotal > 0) {
			heroRefundLine.classList.add('is-retained');
		}
		if (heroCode && lastCouponCode) {
			heroCode.textContent = lastCouponCode;
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.pulseVoucherMinted(heroCode);
			}
		}
	}

	function renderSandboxItems() {
		if (!sbItems) {
			return;
		}
		sbItems.textContent = '';
		SAMPLE_ITEMS.forEach(function (item) {
			var row = document.createElement('label');
			row.className = 'sb-item';

			var left = document.createElement('span');
			var cb = document.createElement('input');
			cb.type = 'checkbox';
			cb.checked = !!selectedIds[item.id];
			cb.addEventListener('change', function () {
				selectedIds[item.id] = cb.checked;
				renderSandboxResolutions();
			});
			left.appendChild(cb);
			left.appendChild(document.createTextNode(item.name));

			var price = document.createElement('strong');
			price.textContent = usd(item.price);

			row.appendChild(left);
			row.appendChild(price);
			sbItems.appendChild(row);
		});
		renderSandboxResolutions();
	}

	function renderSandboxResolutions() {
		if (!sbRes) {
			return;
		}
		sbRes.textContent = '';
		var sub = selectedSubtotal();
		var bonus = Math.round(sub * (BONUS_PCT / 100) * 100) / 100;
		var creditAmt = sub + bonus;

		var options = [
			{
				key: 'store_credit',
				title: 'Instant Store Credit (+10% Bonus: ' + usd(creditAmt) + ')',
				desc: 'Includes ' + usd(bonus) + ' instant bonus credit valid immediately on approval.'
			},
			{
				key: 'exchange',
				title: 'Instant Size Exchange (Free Swap)',
				desc: 'Swap directly for an in-stock replacement size via WooCommerce HPOS.'
			},
			{
				key: 'refund',
				title: 'Standard Cash Refund (' + usd(sub) + ')',
				desc: 'Refunded back to original payment method in 5-7 business days.'
			}
		];

		options.forEach(function (opt) {
			var card = document.createElement('label');
			var classes = 'sb-res-card';
			if (opt.key === 'refund') {
				classes += ' is-refund';
			}
			if (selectedResolution === opt.key) {
				classes += ' active';
			}
			card.className = classes;

			var radio = document.createElement('input');
			radio.type = 'radio';
			radio.name = 'sb_res';
			radio.value = opt.key;
			radio.checked = selectedResolution === opt.key;
			radio.addEventListener('change', function () {
				selectedResolution = opt.key;
				renderSandboxResolutions();
			});

			var title = document.createElement('strong');
			title.textContent = opt.title;

			var desc = document.createElement('div');
			desc.className = 'micro-note';
			desc.textContent = opt.desc;

			card.appendChild(radio);
			card.appendChild(title);
			card.appendChild(desc);
			sbRes.appendChild(card);
		});

		if (sbExchangeWrap) {
			sbExchangeWrap.hidden = selectedResolution !== 'exchange';
		}
	}

	function createMetaItem(label, value) {
		var span = document.createElement('span');
		span.className = 'queue-meta-item';
		span.appendChild(document.createTextNode(label + ': '));
		var strong = document.createElement('strong');
		strong.textContent = value;
		span.appendChild(strong);
		return span;
	}

	function renderAdminQueue(animateNewest) {
		if (!sbAdminQueue) {
			return;
		}
		sbAdminQueue.textContent = '';
		if (!queue.length) {
			var emptyBox = document.createElement('div');
			emptyBox.className = 'queue-empty-box';
			emptyBox.textContent = 'Queue awaiting submission. Run the synthetic lookup for Order #4821 on the left, then approve it here to mint an email-locked RM- coupon.';
			sbAdminQueue.appendChild(emptyBox);
			return;
		}

		queue.forEach(function (req, idx) {
			var box = document.createElement('div');
			box.className = 'queue-row';

			var top = document.createElement('div');
			top.className = 'queue-row-top';

			var code = document.createElement('strong');
			code.textContent = req.rmaCode + ' (' + req.resolutionLabel + ')';

			var pill = document.createElement('span');
			pill.className = 'status-pill ' + (req.status === 'approved' ? 'status-approved' : 'status-pending');
			pill.textContent = req.status === 'approved' ? 'Approved' : 'Pending review';

			top.appendChild(code);
			top.appendChild(pill);

			var meta = document.createElement('div');
			meta.className = 'queue-meta-list';
			meta.appendChild(createMetaItem('Item subtotal', usd(req.subtotal)));
			meta.appendChild(createMetaItem('Resolution value', usd(req.finalAmount)));
			meta.appendChild(createMetaItem('Reason', req.reason));

			box.appendChild(top);
			box.appendChild(meta);

			if (req.couponCode) {
				var cpn = document.createElement('div');
				cpn.className = 'queue-coupon-line';
				var codeTag = document.createElement('code');
				codeTag.textContent = req.couponCode;
				cpn.appendChild(document.createTextNode('Issued WC_Coupon: '));
				cpn.appendChild(codeTag);
				box.appendChild(cpn);
			}

			if (req.status === 'pending') {
				var btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'btn btn-primary btn-sm';
				btn.style.marginTop = '12px';
				btn.textContent = req.resolution === 'store_credit' ? 'Approve & Issue Store Credit' : 'Approve Request';
				btn.addEventListener('click', function () {
					req.status = 'approved';
					if (req.resolution === 'store_credit') {
						req.couponCode = 'RM-' + String(Math.floor(100000 + Math.random() * 900000));
						retainedTotal += req.subtotal;
						issuedCoupons += 1;
						if (sbCouponPreview && step3 && !step3.hidden) {
							sbCouponPreview.textContent = req.couponCode + ' (' + usd(req.finalAmount) + ' store credit)';
							sbCouponPreview.hidden = false;
							var resultBody = document.getElementById('sb-result-body');
							if (resultBody) {
								resultBody.textContent = 'Approved by merchant. Your single-use email-locked WooCommerce coupon is minted below and reflected in the slip at the top of the page.';
							}
							if (globalThis.ReturnMintMotion) {
								globalThis.ReturnMintMotion.pulseVoucherMinted(sbCouponPreview);
							}
						}
					} else if (req.resolution === 'exchange') {
						retainedTotal += req.subtotal;
					}
					updateHeroKpis(req.couponCode, req.resolution);
					renderAdminQueue(false);
				});
				box.appendChild(btn);
			}

			sbAdminQueue.appendChild(box);
			if (animateNewest && idx === 0 && globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.revealQueueRow(box);
			}
		});
	}

	var lookupBtn = document.getElementById('sb-lookup-btn');
	if (lookupBtn) {
		lookupBtn.addEventListener('click', function () {
			step1.hidden = true;
			step2.hidden = false;
			setActiveStep(2);
			renderSandboxItems();
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.transitionStep(step2, 'forward');
			}
		});
	}

	var backBtn = document.getElementById('sb-back-btn');
	if (backBtn) {
		backBtn.addEventListener('click', function () {
			step2.hidden = true;
			step1.hidden = false;
			setActiveStep(1);
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.transitionStep(step1, 'back');
			}
		});
	}

	var submitBtn = document.getElementById('sb-submit-btn');
	if (submitBtn) {
		submitBtn.addEventListener('click', function () {
			var sub = selectedSubtotal();
			if (sub <= 0) {
				return;
			}
			rmaCounter += 1;
			var rmaCode = 'RMA-4821-' + rmaCounter;
			var bonus = selectedResolution === 'store_credit' ? Math.round(sub * (BONUS_PCT / 100) * 100) / 100 : 0;
			var finalAmt = sub + bonus;
			var reason = document.getElementById('sb-reason').value;
			var labelMap = {
				store_credit: 'Instant Store Credit +10%',
				exchange: 'Variant Exchange',
				refund: 'Standard Cash Refund'
			};

			queue.unshift({
				rmaCode: rmaCode,
				resolution: selectedResolution,
				resolutionLabel: labelMap[selectedResolution],
				subtotal: sub,
				finalAmount: finalAmt,
				reason: reason,
				status: 'pending',
				couponCode: ''
			});

			document.getElementById('sb-result-title').textContent = 'Reference: ' + rmaCode;
			document.getElementById('sb-result-body').textContent = 'Click Approve in the Merchant Approval Queue on the right to mint the email-locked WooCommerce coupon and update the voucher stub above.';
			if (sbCouponPreview) {
				sbCouponPreview.hidden = true;
			}

			step2.hidden = true;
			step3.hidden = false;
			setActiveStep(3);
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.transitionStep(step3, 'forward');
			}
			renderAdminQueue(true);
		});
	}

	var resetBtn = document.getElementById('sb-reset-btn');
	if (resetBtn) {
		resetBtn.addEventListener('click', function () {
			step3.hidden = true;
			step1.hidden = false;
			setActiveStep(1);
			if (globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.transitionStep(step1, 'back');
			}
		});
	}

	// ROI Refund Retention Ledger
	var revInput = document.getElementById('roi-rev');
	var rateInput = document.getElementById('roi-rate');
	var convInput = document.getElementById('roi-conv');
	var roiBarSaved = document.getElementById('roi-bar-saved');
	var roiPayback = document.getElementById('roi-payback');

	function updateRoi() {
		if (!revInput || !rateInput || !convInput) {
			return;
		}
		var rev = Number(revInput.value);
		var rate = Number(rateInput.value);
		var conv = Number(convInput.value);

		document.getElementById('roi-rev-val').textContent = usdWhole(rev);
		document.getElementById('roi-rate-val').textContent = rate + '%';
		document.getElementById('roi-conv-val').textContent = conv + '%';

		var annualLost = rev * 12 * (rate / 100);
		var annualSaved = annualLost * (conv / 100);
		document.getElementById('roi-lost').textContent = usdWhole(annualLost);
		document.getElementById('roi-saved').textContent = usdWhole(annualSaved);

		if (roiBarSaved) {
			roiBarSaved.style.transform = 'scaleX(' + (conv / 100).toFixed(3) + ')';
		}
		if (roiPayback) {
			var multiple = Math.max(1, Math.round(annualSaved / 79));
			roiPayback.textContent = multiple + 'x the $79 annual license';
		}
	}

	if (revInput) {
		revInput.addEventListener('input', updateRoi);
		rateInput.addEventListener('input', updateRoi);
		convInput.addEventListener('input', updateRoi);
		updateRoi();
	}

	// Live Freemius Checkout Overlay + Direct Hosted Fallback
	var modal = document.getElementById('checkout-modal');
	var modalBox = modal ? modal.querySelector('.modal-box') : null;
	var modalTitle = document.getElementById('modal-title');
	var modalPlan = document.getElementById('modal-plan-label');
	var modalBodyNote = document.getElementById('modal-body-note');
	var modalClose = document.getElementById('modal-close-btn');
	var fsHandler = null;

	function getFreemiusHandler() {
		if (fsHandler) {
			return fsHandler;
		}
		if (window.FS && typeof window.FS.Checkout === 'function') {
			var logoUrl = '';
			try {
				logoUrl = new URL('logo-128x128.png', window.location.href).href;
			} catch (e) {
				logoUrl = '';
			}
			fsHandler = new window.FS.Checkout({
				product_id: FREEMIUS_CONFIG.product_id,
				plan_id: FREEMIUS_CONFIG.plan_id,
				public_key: FREEMIUS_CONFIG.public_key,
				image: logoUrl
			});
		}
		return fsHandler;
	}

	function buildHostedCheckoutUrl(pricingId, billingCycle, coupon) {
		var url = 'https://checkout.freemius.com/product/' +
			encodeURIComponent(FREEMIUS_CONFIG.product_id) +
			'/plan/' + encodeURIComponent(FREEMIUS_CONFIG.plan_id) + '/';
		var params = [];
		if (pricingId) {
			params.push('pricing_id=' + encodeURIComponent(pricingId));
		}
		if (billingCycle) {
			params.push('billing_cycle=' + encodeURIComponent(billingCycle));
		}
		if (coupon) {
			params.push('coupon=' + encodeURIComponent(coupon));
		}
		return params.length ? (url + '?' + params.join('&')) : url;
	}

	function showModal(title, subtitle, note, trigger) {
		lastModalTrigger = trigger || null;
		if (modalTitle) {
			modalTitle.textContent = title;
		}
		if (modalPlan) {
			modalPlan.textContent = subtitle;
		}
		if (modalBodyNote && note) {
			modalBodyNote.textContent = note;
		}
		if (modal) {
			modal.hidden = false;
			if (modalBox && globalThis.ReturnMintMotion) {
				globalThis.ReturnMintMotion.animateModalOpen(modalBox);
			}
			if (modalClose) {
				modalClose.focus();
			}
		}
	}

	function closeModal() {
		if (!modal || modal.hidden) {
			return;
		}
		modal.hidden = true;
		if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
			lastModalTrigger.focus();
		}
	}

	document.querySelectorAll('.js-open-modal').forEach(function (btn) {
		btn.addEventListener('click', function (e) {
			var action = btn.getAttribute('data-action');
			if (action === 'checkout') {
				e.preventDefault();
				var licenses = Number(btn.getAttribute('data-licenses') || 1);
				var billingCycle = btn.getAttribute('data-billing') || 'annual';
				var pricingId = btn.getAttribute('data-pricing-id') || '';
				var coupon = btn.getAttribute('data-coupon') || '';
				var handler = getFreemiusHandler();

				if (handler) {
					var opts = {
						name: 'ReturnMint for WooCommerce',
						licenses: licenses,
						billing_cycle: billingCycle,
						purchaseCompleted: function (response) {
							var email = (response && response.user && response.user.email) ? response.user.email : '';
							showModal(
								'Thank you for purchasing ReturnMint Pro',
								'Your license key and Pro plugin download link have been emailed to ' + (email || 'your email address') + '.',
								'Upload the downloaded ZIP in WordPress under Plugins > Add New and paste your license key under WooCommerce > ReturnMint.',
								btn
							);
						}
					};
					if (coupon) {
						opts.coupon = coupon;
					}
					handler.open(opts);
					return;
				}

				window.open(buildHostedCheckoutUrl(pricingId, billingCycle, coupon), '_blank', 'noopener,noreferrer');
				return;
			}

			showModal(
				'ReturnMint Free (GPLv2+)',
				'Selected edition: ' + (btn.getAttribute('data-plan') || 'Free Plugin'),
				'ReturnMint Free (returnmint-for-woocommerce) is submitted to the official WordPress.org Plugin Directory. Install it in one click from WordPress once review clears, or start immediately with a Founding Pro license.',
				btn
			);
		});
	});

	if (modalClose && modal) {
		modalClose.addEventListener('click', closeModal);
		modal.addEventListener('click', function (e) {
			if (e.target === modal) {
				closeModal();
			}
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				closeModal();
			}
		});
	}
})();
