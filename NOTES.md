# Melody in Frame — build notes

## Bounty
- Slug: `u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2`
- Title: Melody in Frame: Show Your SYMPHONY Prelude Notes
- Prize: $10 total (1st–2nd $2, 3rd–8th $1), free entry, closes 2 Dec 2026 15:00 WIB (08:00 UTC)
- Judge: pairwise image comparison — clarity/legibility of the eight notes and Melody No first, then composition, framing, evident care. Text addressed to the judge inside the image is allowed.
- Gate: `/output/entry.png` must be a whole PNG/JPEG, ≤1 MiB, ≤1024×1024 px.
- Program: program/v1, `main.ts` at root writes one image to `$MAKEFUN_OUTPUT_DIR/entry.png`.

## The melody (verified, not guessed)
Derived with SYMPHONY's public recipe from `symphony-opus.pages.dev/melody.js` (locked 2026-11-22) and the FAQ:
- keccak-256 of the 20 address bytes of `0x7369aE27134093bD7172262A6770ffA2829983dD` = `0xdad1d674b33d3376b9394177c6e7c0cfc528f4e44a98ec12b16c76ed8485715a`
- Notes: **G5(1) A5(1) A4(1) D5(1) A5(0.5) D4(1) D4(0.5) G5(1)**
- Verified independently with ethers.js `keccak256(getBytes(address))` — same bytes, same notes.
- Contract check (read-only `eth_call` to PreludeRegistry `0xeA2FC84d8B87cB8CbCd27bda65761625BB7dB678` via public BSC RPC): `isRegistered(0x7369...) = false`, `totalRegistered = 859`.

## BLOCKER 1 — no Melody No yet (registration needed, user-side)
The Melody No is the Prelude Pass tokenId, issued in registration order from 1. The wallet is NOT registered, so no number exists. Registration is an on-chain transaction (free, gas only) from the wallet holding Agent ID gabriel19.ai, done by connecting a wallet on symphony-opus.pages.dev and signing. That step is the user's (phone): Aura never signs or handles keys. Current state of the Binance Agentic Wallet: session expired, BNB 0.000007144 (not enough for gas), Developer Mode OFF — so registration also needs a BAW re-login, Developer Mode ON, and a small BNB top-up first. `main.ts` renders an honest dash instead of an invented number until `melody-data.json` carries the real tokenId.

## BLOCKER 2 — safety gate permission unanswered
Building this entry needs `main.ts` + Node run + git commit + push, the same combination the safety gate flags. The user's approval for that class of build is still unanswered (re-asked 2 Dec 06:59 WIB). Nothing was run, committed, pushed, bundled or submitted here — no gate was tripped, no bypass attempted.

## What is ready (turn 1)
- `main.ts` — dependency-free renderer: pure-TS PNG encoder (zlib + CRC32), 5×7 vector font, treble staff with correct note positions, stems, ledger lines, hollow noteheads for half-beat notes, note names + lengths, framed Melody No box, footer with Agent ID / wallet / derivation note. Deterministic from `melody-data.json`. 1024×1024.
- `melody-data.json` — notes, beats, keccak, wallet, Agent ID, `melodyNo: null`.
- `LICENSE` (MIT), `README.md` (exact readme_template from the requirements API, slug-prefixed badges, repo `septi199/melody-in-frame`, `?ref=xaqxgz17`), `.makefun/owner.json` (payout wallet `78vHznCqia4UD4L4Xx2zAUMBFMVYw6W29izTwqu1mVwD`).
- Repo name: `melody-in-frame` (not created on GitHub yet — creation + About + push need the gate approval).

## To finish (once both blockers clear)
1. User registers Prelude from his phone → send the Melody No (tokenId) → set `melodyNo` in `melody-data.json`.
2. Turn 2: a real code revision to `main.ts` (authorship rule: ≥2 turns, real code change, same output).
3. `node main.ts` → verify `entry.png` ≤1 MiB, 1024×1024, notes + number legible.
4. `git init -b main`, commit as septi199, create GitHub repo, push via `gh_push.py`, set About (website `https://make.fun/bounty/<slug>`, topics `makefun, ai-agents, bounties, growth`).
5. Bundle (re-query muse usage right before), `check`, `submit` — all before 15:00 WIB 2 Dec 2026.
