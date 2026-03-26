# Generic Telegram Mini App Client

A sleek, modern Telegram Mini App (TMA) that allows users to input any Bot Token and manage that bot's messages and replies directly from their Telegram interface.

## Tech Stack
- **Frontend**: React (Vite) + TypeScript
- **Styling**: Tailwind CSS (v4)
- **SDK**: @telegram-apps/sdk-react
- **Persistence**: Telegram Cloud Storage

## Deployment Instructions

### 1. Run via Docker
To start the development environment:
```bash
docker-compose up
```
The app will be available at `http://localhost:5173`.

### 2. Expose with HTTPS
Telegram Mini Apps require an HTTPS URL. Use `ngrok` or `Cloudflare Tunnel`:
```bash
# Using ngrok
ngrok http 5173
```
Copy the `https://...` URL provided.

### 3. Register in @BotFather
1. Open [@BotFather](https://t.me/BotFather) on Telegram.
2. Send `/newapp`.
3. Select the bot that will host this app (your "Gateway Bot").
4. Provide a title and description.
5. Upload a photo (640x360).
6. When asked for the **URL**, paste your HTTPS URL from step 2.
7. Set a short name (e.g., `client`).
8. You will receive a link like `t.me/YourBot/client`.

### 4. Usage
- Open the app link in Telegram.
- Enter any Bot Token (from another bot you own).
- Test the connection.
- Start receiving and replying to messages!

## Security Note
This app uses `window.Telegram.WebApp.CloudStorage` to save your bot token. This ensures your token follows your Telegram account across devices but stays within the Telegram ecosystem. Always use a dedicated "Gateway Bot" for hosting the Mini App for maximum security.
