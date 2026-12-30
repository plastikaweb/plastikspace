## [2026-12-30] - The storefront checks the return address of its sign-in as eco-admin does (TECH-38)

### Fixed

- **After signing in, the storefront goes to the shop when `returnUrl` is not a page of its own**: it already refused another site, but not an address with a backslash (`/\evil.example`) or a control character, one the router cannot read, or the sign-in screen itself (TECH-38)
