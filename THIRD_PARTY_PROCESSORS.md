# Third-Party Processors & Vendors

**Last Updated:** 2025-01-01  
**Legal Basis:** RA 10173 (Data Privacy Act of 2012) — Accountability Principle; NPC Circular 2023-06 (Security of Personal Data)

All third-party processors handling personal data of Philippine data subjects must have a signed **Data Processing Agreement (DPA)** or **Data Sharing Agreement (DSA)** before going live.

---

## Backend Dependencies

| Vendor | Package | Version | Data Shared | Region | DPA/DSA Required | Status |
|--------|---------|---------|-------------|--------|-----------------|--------|
| **Didit** | KYC API (HTTP) | v1 | Full name, government ID, biometric scan, session ID | EU / Global | ✅ DPA Required | [OWNER_INPUT_REQUIRED: Signed?] |
| **PayMongo** | REST API (HTTP) | v1 | Name, email, phone, payment amount | Philippines | ✅ DPA Required | [OWNER_INPUT_REQUIRED: Signed?] |
| **Microsoft Azure** | Azure SQL Database | — | All user & transaction data (encrypted at rest) | Southeast Asia (Singapore) | ✅ DPA Required | [OWNER_INPUT_REQUIRED: Signed?] |

## Frontend / Mobile Dependencies

| Vendor | Package | Version | Data Shared | Region | DPA Required | Notes |
|--------|---------|---------|-------------|--------|-------------|-------|
| **Expo / Meta** | expo ~51.0.28 | 51 | Device info, crash reports | US | ✅ Review Expo privacy policy | No PII sent by default |
| **React Navigation** | @react-navigation/native | 6.x | None | N/A | ❌ No | Navigation state only |
| **Axios** | axios | 1.6.x | None (HTTP client) | N/A | ❌ No | No data collection |
| **Zustand** | zustand | — | None (state management) | N/A | ❌ No | Local only |
| **expo-secure-store** | expo-secure-store | 13.x | Auth tokens (device keychain) | Device only | ❌ No | Encrypted on-device |
| **expo-web-browser** | expo-web-browser | 13.x | Opens Didit/PayMongo URLs | N/A | ❌ No | No data collection |
| **react-native-qrcode-svg** | react-native-qrcode-svg | 6.x | None | N/A | ❌ No | Local rendering |

## No Analytics, Advertising, or Tracking SDKs

This application does **not** include:
- Google Analytics / GA4
- Meta (Facebook) Pixel
- TikTok Pixel
- Hotjar
- Mixpanel
- Amplitude
- Any advertising network SDK

## Content Security Policy (Backend)

The backend enforces the following CSP via `helmet`:

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data:;
connect-src 'self' https://api.paymongo.com https://verification.didit.me;
frame-src 'none';
object-src 'none';
upgrade-insecure-requests;
```

## Subresource Integrity

No external CDN scripts are loaded. All dependencies are bundled via npm/Metro bundler.

## Owner Action Required

- [ ] Obtain and sign DPA with **Didit** before processing any real KYC data
- [ ] Obtain and sign DPA with **PayMongo** before processing live payments
- [ ] Review and accept **Microsoft Azure DPA** (available at https://aka.ms/DPA)
- [ ] Register as a Personal Information Controller (PIC) with the **National Privacy Commission** (https://www.privacy.gov.ph/registration/)
- [ ] Appoint a **Data Protection Officer (DPO)** and register with NPC
