npm run contracts:deploy        # terminal 2
```

Stick the printed addresses + Hardhat account #0 key in `.env`, set `BLOCKCHAIN_MODE=live`.

Contracts live in `contracts/`:
- `VeriFiLoan` — create / approve / disburse / repay
- `TrustAttestation` — park a risk score against a wallet

Eligibility check writes an attestation (EVM wallets). Loan apply creates an on-chain loan. Admin status changes sync to the contract. Users can see it under Chain.

## Features

- Wallet login (MetaMask, Coinbase, Phantom, etc.)
- Mock bank link (swap for real Plaid later)
- Transactions, budgets, insights
- AI coach (`OPENAI_API_KEY`)
- Loan eligibility + apply
- Admin dashboard (approve / disburse loans)
- Light/dark theme

## Layout

```
contracts/          Hardhat + Solidity
server/             Express API
  src/blockchain/   viem helpers
  src/loan-scoring/
src/                React app
```

## Scripts

| | |
|---|---|
| `npm run dev` | api + frontend |
| `npm run db:push` / `db:seed` | sqlite |
| `npm run contracts:compile` | solc |
| `npm run contracts:test` | hardhat tests |
| `npm run contracts:node` | local chain |
| `npm run contracts:deploy` | deploy to localhost |
