# Asset Licenses

**Last Updated:** 2025-01-01  
**Legal Basis:** RA 8293 (Intellectual Property Code of the Philippines)

This document inventories all visual assets, fonts, and icon packs used in the application.

---

## Images

| Asset | Location | Source | License | Attribution Required | Status |
|-------|----------|--------|---------|---------------------|--------|
| App Icon | `frontend/assets/icon.png` | [OWNER_INPUT_REQUIRED: Source URL] | [OWNER_INPUT_REQUIRED: License type] | [OWNER_INPUT_REQUIRED: Yes/No] | ⚠️ Verify |
| Splash Screen | `frontend/assets/splash.png` | [OWNER_INPUT_REQUIRED: Source URL] | [OWNER_INPUT_REQUIRED: License type] | [OWNER_INPUT_REQUIRED: Yes/No] | ⚠️ Verify |
| Adaptive Icon | `frontend/assets/adaptive-icon.png` | [OWNER_INPUT_REQUIRED: Source URL] | [OWNER_INPUT_REQUIRED: License type] | [OWNER_INPUT_REQUIRED: Yes/No] | ⚠️ Verify |

**Audit Result:** No external image URLs or hotlinked assets were found in the codebase. All images are referenced from local `assets/` directory. Ownership of these assets must be confirmed by the owner.

## Fonts

| Font | Source | License | Notes |
|------|--------|---------|-------|
| System default (React Native) | Platform (iOS/Android) | Platform license | No custom fonts loaded |

**No custom web fonts (Google Fonts, Adobe Fonts, etc.) are loaded.** No `@font-face` declarations or CDN font links exist in the codebase.

## Icons

| Icon Pack | Usage | Source | License | Notes |
|-----------|-------|--------|---------|-------|
| None | — | — | — | No third-party icon packs are used. Icons are rendered as Unicode text characters or emoji. |

## No Watermarked or Unverified Assets

A scan of `/frontend/assets/`, `/frontend/src/`, and all component files found:
- No `<img>` tags with external URLs
- No hotlinked images from stock photo sites
- No watermarked placeholder images

## Owner Action Required

- [ ] Confirm ownership or license for `icon.png`, `splash.png`, and `adaptive-icon.png`
- [ ] If any asset was downloaded from a stock site (Shutterstock, Getty, Adobe Stock), provide the commercial license receipt/ID
- [ ] If using free assets (Unsplash, Pexels, Pixabay), confirm the specific license (Unsplash License, CC0, etc.) and add attribution if required
- [ ] Replace any placeholder assets with owned or properly licensed assets before public launch
