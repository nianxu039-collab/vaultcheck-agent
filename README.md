# VaultCheck Agent

A privacy-preserving AI agent pattern: the agent answers eligibility
questions with **yes/no only**. Raw private data (birth date, income,
documents) never leaves the vault boundary — the agent, the app, and
their logs only ever see a boolean.

## Problem

AI agents that help users apply for quests, grants, accounts, or jobs
usually need private facts: Are you an adult? Is your email verified?
Do you hold a passport? Today users paste raw documents and dates into
chat logs to prove these. That data then lives forever in logs the user
does not control.

## How it works

1. The owner stores private facts once, inside the vault.
2. The owner grants an agent permission to ask **specific named
   questions** (`is_adult`, `has_verified_email`, ...), nothing else.
3. `ask()` evaluates inside the vault and returns only `{ answer: boolean }`.
4. Ungranted questions and unknown agents are denied.
5. Grants are revocable at any time, effective immediately.
6. Every grant, question, denial, and revocation is audit-logged —
   without logging any private value.

## Run it

```bash
npm test   # 7 offline tests
npm run demo
```

## Terminal 3 integration path

This prototype models Terminal 3's architecture locally so the flow can
be tested offline. In production the same boundary maps onto T3N:

- Vault data -> tenant KV map, namespaced under the owner's `did:t3n:` identity
- Question evaluation -> a Rust/WASM TEE contract, so logic that touches
  sensitive data runs inside confidential-computing hardware
- `grant()` / `revoke()` -> member-delegation grants scoped to specific
  contract functions and hosts, signed by the data owner
- The agent gets its own identity and credits and pays for its own calls;
  it never holds a standing key to raw PII

Status, honestly: the local prototype and tests are complete. T3N SDK
integration (API key claim, TEE contract deployment, credit usage) and
real-user traction are not yet done — those are the next steps, and
traction is what the Build+Scale scoring mostly weighs.
