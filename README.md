# Groq Chat

A clean Expo chatbot UI with a small local Node proxy for Groq chat completions.

## Project structure

```text
.
|-- App.js
|-- src
|   |-- components
|   |-- constants
|   |-- screens
|   |-- services
|   `-- utils
`-- server
    |-- index.js
    `-- src
```

## Where to put your Groq API key

Create `server/.env` from `server/.env.example`, then paste your key there:

```env
GROQ_API_KEY=your_real_key_here
GROQ_MODEL=openai/gpt-oss-120b
PORT=8787
```

Do this before starting the proxy server. Do not put the Groq key in `App.js`, `src/`, or any `EXPO_PUBLIC_*` variable because those values are bundled into the client app.

## App proxy URL

Create `.env` from `.env.example` for the Expo app:

```env
EXPO_PUBLIC_PROXY_PORT=8787
```

When testing on a physical phone, use Expo's LAN connection, not Tunnel, and keep your phone and computer on the same Wi-Fi. The app will infer your computer's LAN IP from Metro and call the local proxy on port `8787`.

If you need to force the URL manually, add this to `.env` and replace the IP with your computer's Wi-Fi IPv4 address:

```env
EXPO_PUBLIC_API_BASE_URL=http://your-ipv4-address
```

Do not use `localhost` on a physical phone. On a phone, `localhost` means the phone itself, not your computer.

If the phone still cannot connect, allow Node.js through Windows Firewall for private networks.

## Commands

```bash
npm run server
npm start
```
