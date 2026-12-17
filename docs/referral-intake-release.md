# Referral intake foundation (issue #58)

Staged direct quote form, database/API and private owner lead list. Not live. Do not enable in production yet.

- Migration 0004 creates private enquiries and a pending notice table. No customer records belong in GitHub.
- Public POST /api/referral-intake is disabled unless REFERRAL_INTAKE_ENABLED=true.
- GET /api/owner/referrals reuses existing owner authentication and no-store headers. Verify the Access policy and owner identity on preview.
- Pending notices are only stored; a delivery mechanism and retry/reconciliation process are not implemented. Target business mailbox: the approved business Gmail. Do not claim email delivery before a real labeled preview receipt is verified.
- Customer form and private owner list are integrated. Form requires contact consent, sets sharing consent false, uses the same request key for unchanged retries on the same page, and displays receipt only after HTTP 201. Owner list refreshes every 30 seconds while visible; this is not a push notification. The compact 152px control must be visually checked on actual phones. Remaining: abuse controls and rate limiting, owner status controls, cross-reload retry strategy, email delivery/retries, and optional photos with private storage and validation.
- Apply migration to an isolated preview database before testing. Use synthetic requests only. Verify duplicate retry, notice failure, authentication denial, and existing cart and payment behavior. Confirm owner receives one labeled test email. No external sharing, contractor onboarding or automated assignment without approved rules.
- Keep the production flag unset until the full release checklist is passed. No payment, pricing or cart changes in this foundation.
