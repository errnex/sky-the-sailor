# Sailor Web3 Dashboard

Sailor Web3 Dashboard is a Web3 wallet intelligence dashboard for monitoring wallet activity in real time, viewing token and NFT portfolios, checking multichain transactions, calculating wallet scores, analyzing wallet risk, reviewing token approvals, generating wallet journey cards, using an AI wallet agent, and tracking social contributions.

## Features

- Wallet connection with MetaMask, Rabby, OKX Wallet, Trust Wallet, and Phantom.
- Multichain token portfolio: Ethereum, Base, BNB, Polygon, Arbitrum, and OP Mainnet.
- Native PROS balance from Pharos Pacific Mainnet shown automatically in the portfolio and header.
- NFT holdings from Alchemy with OpenSea fallback.
- Realtime Pharos network transactions.
- Multichain user transaction history through Etherscan V2.
- Wallet Score based on transactions, wallet age, active days, and gas usage.
- Security & Risk analysis with Token Approval Checker.
- Wallet Journey Card with download and X sharing support.
- Sailor Agent powered by Gemini API.
- Contribution tracking for X and Discord.

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Wagmi
- Viem
- TanStack Query
- TanStack Table
- Recharts
- Zustand

## Requirements

- Node.js 18 or newer
- npm
- Alchemy API key
- Etherscan API key
- OpenSea API key, optional but recommended for NFT fallback
- Gemini API key, optional for Sailor Agent
- X API and Discord API, optional for Contribution tracking

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

Fill in the required API keys in `.env.local`.

## Development

Run the development server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Typecheck

Run TypeScript validation:

```bash
npm run typecheck
```

## Production

Build the project:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

Open:

```txt
http://localhost:3000
```

## After Changing ENV

If you change `.env.local`, restart the server.

For development:

```bash
Ctrl + C
npm run dev
```

For production:

```bash
Ctrl + C
npm run build
npm run start
```

## Supported Networks

Portfolio, Wallet Transaction History, Wallet Score, Security & Risk, and Wallet Journey read data from:

- Ethereum Mainnet
- Base
- BNB
- Polygon
- Arbitrum One
- OP Mainnet

Pharos Pacific Mainnet:

- Chain ID: `1672`
- Symbol: `PROS`
- RPC: `https://rpc.pharos.xyz`
- Explorer: `https://www.pharosscan.xyz`

Native PROS is shown automatically in the portfolio and header. Realtime Pharos transactions use the configured Pharos/SocialScan endpoint.

## Important ENV Notes

Keep this empty unless you intentionally want to override the RPC:

```env
NEXT_PUBLIC_ALCHEMY_RPC_URL=
```

If this is set to an Ethereum-only RPC, multichain security and approval checks may read the wrong network.

For Etherscan V2, use:

```env
NEXT_PUBLIC_ETHERSCAN_BASE_URL=https://api.etherscan.io/v2/api
```

For X API, free plans may return `402 Payment Required`. This is an X API limitation, not a dashboard bug.

## Common Commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run start
```

## Troubleshooting

If code changes do not appear:

```bash
Ctrl + C
rm -rf .next
npm run dev
```

PowerShell:

```powershell
Ctrl + C
Remove-Item -Recurse -Force .next
npm run dev
```

If production output does not update:

```bash
Ctrl + C
rm -rf .next
npm run build
npm run start
```

PowerShell:

```powershell
Ctrl + C
Remove-Item -Recurse -Force .next
npm run build
npm run start
```

## Security

Do not commit `.env.local` to a public repository.

This dashboard does not require private keys. It only reads wallet data and does not perform on-chain transactions.
