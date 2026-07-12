# base-builder-tools — Base Builder Tools

Static task dapp for Base and GitHub flows.

This repository contains a minimal dependency-free static site that demonstrates:

- A minimal proof contract that stores the deployer address.
- Creation and runtime bytecode for the proof contract.
- A tiny static server (serve.js) for local testing.
- A small browser UI (web/) that uses a Web3 provider (window.ethereum) to deploy contracts and send zero-value self-transactions and to query GitHub commit counts.

Files added/updated

- contracts/BaseBuilderProof.sol — Solidity source for the minimal proof contract.
- bytecode/creation.hex — contract creation (deployment) bytecode.
- bytecode/runtime.hex — contract runtime bytecode.
- serve.js — minimal dependency-free static server (node).
- package.json — provides `npm start` to run the server.
- web/index.html — minimal UI for connecting a wallet, deploying contracts, sending self-transactions, and querying GitHub commit count.
- web/app.js — client-side logic used by the UI.

Run locally

Install node if you want to use the bundled serve.js and npm script. No additional npm dependencies are required.

npm start
# or
node serve.js
# then open
http://localhost:5173

Browser UI notes

- The UI expects a Web3 provider (like MetaMask) available as window.ethereum.
- Deployments are performed by sending transactions whose data equals the creation bytecode. Your wallet will prompt to sign each transaction — gas must be paid by the connected account.
- The onchain helper sends zero-value transactions to your own address; these still require gas.
- The GitHub commit counter uses the public GitHub Search API. For higher rate limits or more correct results, provide a GitHub token in the browser console or modify web/app.js to add Authorization headers.

Security model

- No private key input in the UI.
- No backend, DB, analytics, external scripts, or CDNs are used.
- Read-only external API calls are performed for convenience (GitHub and Blockscout).

Contract summary

The proof contract stores the deployer (builder) address in storage slot 0 and exposes it via an auto-generated public getter `builder()`.

Creation and runtime bytecode are included in bytecode/*.hex.

License: MIT
