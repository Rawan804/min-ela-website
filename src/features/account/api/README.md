# Customer account API integration

The customer profile screen uses the current backend endpoints:

- `GET /v1/me` and `PATCH /v1/me` for the customer profile.
- `POST /v1/me/contacts/email/send-otp` and `POST /v1/me/contacts/sync` for email verification and synchronization.
- `/v1/me/phone/*` endpoints for current/new phone OTP verification and phone change.
- `GET/POST /v1/addresses` and `GET/PATCH/DELETE /v1/addresses/{id}` for saved addresses.

The account address book and all customer service address steps use the shared address form and the same DTO validation. Service steps can select a saved address or create/update one through these address endpoints; order drafts reference the saved address IDs and retain backend address snapshots.

Real orders, order timeline, availability, box calculator, assessment request and quotes (request / list / details / accept / reject) are integrated in `features/orders` (`/orders/:orderId` and `/orders/:orderId/quotes/:quoteId`), not in this demo. The current backend does not expose customer invoice, receipt, deposit, or availability endpoints. Those features use the existing local fixtures in the explicitly labeled `?demo=orders` view; they never issue requests to unsupported routes. `GET /v1/me` remains live in that view, and its failures are not replaced with mock profile data.

Supported profile and address operations always use the live backend. Unsupported account operations use local demo fixtures.
