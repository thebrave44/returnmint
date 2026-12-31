# ReturnMint for WooCommerce

Self-serve WooCommerce returns portal that converts cash refunds into instant store credit and exchanges—natively inside WordPress with zero monthly SaaS fees.

* **Live Site & 15-Second Interactive Sandbox:** https://thebrave44.github.io/returnmint/
* **Setup & Operations Docs:** https://thebrave44.github.io/returnmint/docs/index.html
* **Comparisons:** [Loop Returns Alternative](https://thebrave44.github.io/returnmint/compare/loop-returns-woocommerce.html) · [AfterShip Returns Alternative](https://thebrave44.github.io/returnmint/compare/aftership-returns-woocommerce.html)
* **WordPress.org Plugin Slug:** `returnmint-for-woocommerce` *(awaiting initial WordPress.org review)*

---

## What ReturnMint Does

### ReturnMint Free (GPLv2+)
* **Guest-Friendly Portal (`[returnmint_portal]`):** Shoppers look up orders with Order # + Billing Email—no account login required.
* **Order-Enumeration Security:** IP rate limiting, nonce verification, timing-safe email matching (`hash_equals`), and duplicate return guards.
* **Automatic Policy Enforcement:** Blocks requests past your configured return window (e.g., 14 or 30 days) and excludes final-sale SKUs/categories.
* **Native Store Credit Coupons:** Approving a store-credit request creates a single-use WooCommerce `WC_Coupon` restricted to the shopper's email and emails them the code automatically.
* **HPOS Native & Zero Storefront Bloat:** Uses a dedicated indexed table (`wp_returnmint_requests`) and loads 0 KB on shop, product, cart, or checkout pages.

### ReturnMint Pro (Freemius)
* **Bonus Store Credit Incentive (+5% to +25%):** Automatically rewards shoppers who pick instant store credit over a cash refund.
* **Instant Variant Exchanges:** Live in-stock size/color swap selector with linked HPOS replacement order creation on approval.
* **Auto-Approval Rules:** Automatically approve store-credit requests below your configured threshold.
* **Optional Cash-Refund Restocking Fee & Formula-Safe Accounting CSV Export.**

---

## License

ReturnMint for WooCommerce is licensed under **GPLv2 or later**.
