

# VeriFi AI

Wallet auth, bank linking, budgets, AI coach, loan scoring — plus optional on-chain loan records and risk attestations.
##
![screenshot](Main.png)
## Stack

- React + Vite + Tailwind + Tremor
- Express + Prisma + SQLite
- Wallet login (EVM + Solana)
- Hardhat contracts + viem (optional; sim mode works without a node)
- OpenAI for the coach (optional)

## Setup

```bash
cp .env.example .env
# set JWT_SECRET, OPENAI_API_KEY if you want the coach

npm install
npm run db:push
npm run db:seed
npm run dev
```

API: http://localhost:3001 · App: http://localhost:5173

`BLOCKCHAIN_MODE=simulation` is the default — fake tx hashes so you can demo without running a chain.

### Actually hitting a chain

```bash
npm run contracts:install
npm run contracts:compile
npm run contracts:node          # terminal 1
