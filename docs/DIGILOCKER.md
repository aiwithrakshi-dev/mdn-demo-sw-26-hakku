# DigiLocker Adapter (Simulated)

*Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/*

Hakku ships with a **simulated DigiLocker adapter** (`GET /api/v1/documents/digilocker/simulate`) that demonstrates how a citizen can pull verified document metadata (e-Ration Card, Nadakacheri Income Certificate, SSLC Marks Card) without uploading raw photos.

- **Important:** No live government DigiLocker API call is made in this deployment. Every simulated response is clearly labelled `simulated: true`.
- **Production Integration:** Connecting live DigiLocker requires registered API Setu / DigiLocker Requester OAuth2 credentials (`DIGILOCKER_CLIENT_ID`, `DIGILOCKER_CLIENT_SECRET`, and approved redirect URI).
