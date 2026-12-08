# WhatsApp Integration — Simulator & Live Cloud API Adapter

*Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/*

## 1. Built-in Simulator (`/console/simulator`)
Out of the box, Hakku runs a full interactive WhatsApp simulator backed by MySQL (`conversations` and `messages` tables) and powered by the **exact same eligibility engine and dynamic question planner** as `/check`.

- Supports English, Kannada, and Hindi.
- Supports `SKIP` ("I don't know") and `STOP` (immediately marks the conversation `stopped` and ceases outbound messages).

## 2. Live WhatsApp Business Cloud API Adapter (`/webhooks/whatsapp`)
To connect a live Meta WhatsApp Business Cloud API number for an NGO or district desk:

1. Set the environment variables:
   - `WHATSAPP_VERIFY_TOKEN` — webhook verification token configured in Meta App Dashboard
   - `WHATSAPP_ACCESS_TOKEN` — Meta Cloud API permanent system user token
   - `WHATSAPP_PHONE_NUMBER_ID` — WhatsApp Business phone number ID
2. Point Meta's webhook callback URL to `https://<your-domain>/webhooks/whatsapp`.
3. `GET /webhooks/whatsapp` verifies `hub.verify_token` and echoes `hub.challenge`.
4. `POST /webhooks/whatsapp` receives inbound messages and routes them through the Hakku planner. When credentials are absent, the webhook stays safely inactive (`mode: "simulator_only"`).
