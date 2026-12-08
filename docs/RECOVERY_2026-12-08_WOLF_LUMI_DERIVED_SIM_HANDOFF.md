# Wolf-Coin — Lumi-Derived SIM / SRG Handoff

**Date:** 2026-12-08  
**Scope:** Documentation/evidence checkpoint only. No Wolf implementation was changed in this checkpoint.  
**Base repo state:** `main` at `387822d` before this checkpoint.  
**Purpose:** Preserve the Wolf architecture campaign derived from the two Lumi SIM campaigns, the corrected hostile corpus, replay evidence, and the independent SRG disposition so work can resume later without reconstruction.

## Session contribution

**Contribution type: Update / Verification.**

This session did not complete the Wolf live-trading implementation. It recovered existing Wolf SIM evidence, incorporated lessons from the two Lumi neural-size campaigns into a new bounded Wolf candidate space, corrected two weak controls discovered by ablation, reran fresh/replay/holdout simulations, and obtained an SRG review disposition on a compact frozen review packet.

## Evidence recovered before the new campaign

Wolf already had a stronger December 6 sovereign architecture campaign than the older November report:

- `wolf-sovereign-adaptive` scored `97.5`.
- V3 main: `70/70` hostile worlds passed.
- V3 holdout: `18/18` passed.
- V4 main: `73/73` passed after adding omitted cross-account/provenance/counterfactual controls.
- The same candidate won all `17/17` sensitivity perturbations in those runs.

Therefore the new campaign did **not** repeat “make Wolf sovereign.” It tested the incremental frontier created by Lumi lessons plus the current supervised-live Binance requirements.

## Lumi lessons imported as methods, not authority

The two Lumi campaigns established a useful split:

1. Deterministic machinery retains state, follow-ups, sequencing, confirmation, currentness, and action authority.
2. Neural work is narrowly bounded to fuzzy language/paraphrase/slot interpretation plus confidence/defer behavior.
3. Preferred payload is small: an approximately `8 MiB` student plus approximately `0.25 MiB` HybridLink, with staged larger fallbacks only if measured competence requires them.
4. Obvious commands should not wake neural inference.
5. The compact neural runtime is optional/nonresident, with no mandatory GPU or Torch-heavy runtime.
6. Latent steps are bounded and must exit through structured tools.
7. D-XQT is optional workflow/state machinery; it is not treated as a market predictor or hidden action authority.

These are donor **methods only**. No Lumi runtime authority was transferred into Wolf.

## New Wolf candidate campaign

The corrected campaign compared six bounded designs:

- current V4 sovereign-adaptive baseline;
- compact approved-live Wolf;
- heavy resident-neural approved-live Wolf;
- deterministic-only approved-live Wolf;
- compact shadow-only Wolf;
- compact direct-autonomous-live Wolf.

The main corpus contains the existing `73` V4 Wolf hostile worlds plus new Lumi/resource/live-execution controls. After the first ablation review, two insufficiently bound mechanisms were corrected:

- `bounded_latent_steps` now has a hard hostile-world obligation;
- `crypto_derivatives_exchange_adapter` now has a hard hostile-world obligation.

The final corrected corpus is:

- **107/107 main hostile worlds** for the winner;
- **15/15 unseen holdout worlds** for the winner;
- fresh/replay digests match exactly for both main and holdout;
- **21/21 sensitivity perturbations** preserve the same winner.

### Winner

`wolf-v5-compact-approved-live`

Structural score: **96.0/100**.

This is structural design evidence only. It is **not** profitability proof and does not itself qualify Wolf for autonomous live trading.

## What the winning delta adds

The winner preserves the V4 sovereign core and adds the following bounded frontier:

- compact optional language bridge, approximately `8 MiB` target;
- deterministic command router and zero neural wake for obvious actions;
- confidence/defer behavior and structured-tool exit;
- optional/nonresident neural runtime with deterministic fallback;
- no mandatory accelerator/Torch-heavy resident stack;
- Android/low-resource companion surface separated from the execution host;
- explicit Binance/crypto-derivatives exchange adapter;
- backend account metadata update/rebind capability;
- authenticated browser-session/backend reconciliation;
- promotional notional separated from ordinary wallet truth;
- margin-mode verification before leveraged entry;
- funding/open-interest/liquidity/current-market packet;
- multi-timeframe conflict => deterministic `WAIT`;
- fee/funding/slippage and liquidation-distance modeling;
- leverage policy and risk veto;
- deadline/expiry awareness that cannot force a trade;
- `APPROVAL` mode live bridge;
- exact final normalized owner confirmation;
- approval bound to order hash, session freshness, and price tolerance;
- manual owner-confirmation fallback if the native approval bridge is unavailable;
- execution idempotency and unknown-effect reconciliation;
- position supervision, reduce-only recovery, and post-trade reconciliation;
- live PNL joined back to the originating decision/outcome record;
- no automatic policy/authority promotion after one successful trade.

## Concrete Wolf findings from the live Binance investigation

These remain implementation obligations:

1. The authenticated Binance browser session is real, but Wolf's backend account record is stale (`binace`) and carries incorrect `ZMW` financial metadata.
2. Wolf's account edit form cannot repair an already-registered backend account because `ensureAccount()` registers missing accounts but does not update existing records. The backend currently exposes register/remove but no proper account-update operation.
3. The installed build contains LIVE handoff plumbing (`PLACE_TRADE`, `CLOSE_POSITION`, `BROWSER_HANDOFF_READY`) but reports `live_execution_available: false`.
4. The documented architecture defines an intermediate `APPROVAL` mode, but the installed build does not yet implement the full approval state machine.
5. D-XQT v8 exposes `audit(accounts)` and `transition(input)` as a deterministic state/workflow engine. It should govern state transitions/risk admission, not be misrepresented as the long/short market predictor.
6. Wolf chat still reports advanced cognition pending; the current Trade surface is a manual proposal shell.
7. No real Binance order was submitted during this work.

## Independent SRG review

Pinned SRG authority:

`126eeea5a70a0723a1bfb65b2a5dbeb6a84cf2e0`

SRG service health was verified independently. Reviewing the full packet inside the large Hunter workspace timed out, so a compact frozen review packet was reviewed through the clean TTG-Simulation authority worktree; the temporary packet was removed afterward and that worktree was verified clean.

SRG verdict: **REQUEST_CHANGES**  
Confidence: **0.90**

Required actions reported by SRG:

1. Resolve the major proof finding: implementation changed without changed tests in the same PR.
2. Satisfy `repository_standard_proof` for `engineering_standard`.

Interpretation: SRG did **not** reject the winning architecture. It declined qualification because implementation/test proof is not yet present. Therefore the correct state is **BUILD / PROVE**, not FREEZE / SHIP.

## Continuation order

When this work resumes:

1. Recover this handoff and `docs/evidence/wolf-lumi-derived-20261208/CHECKPOINT_MANIFEST.json` first.
2. Inspect the actual current Wolf implementation frontier before changing code; do not assume the clean KRATOS `main` checkout is the implementation branch.
3. Implement the smallest winning delta needed for supervised-live `APPROVAL`, beginning with authoritative account update/rebind and browser-session/backend reconciliation.
4. Add the exact tests/proof alongside implementation, including the current Binance failure modes represented in the hostile corpus.
5. Prove final normalized owner confirmation, approval invalidation on session/order/price change, idempotent submit/recovery, and position supervision.
6. Re-run the frozen main + holdout SIM/replay against the realized implementation evidence where applicable.
7. Submit the **actual Wolf source changes plus tests/proof** to SRG. Do not treat the current structural SIM result as a substitute for implementation evidence.
8. Only after SRG proof gaps are closed should the architecture be considered for freeze/qualification.

## Frozen evidence

All preserved JSON artifacts are under:

`docs/evidence/wolf-lumi-derived-20261208/`

Important result digests:

- Main SIM: `sha256:813cd65af18530396857eecb9bd2cdf551456edc1bab64f757fc6c8eca5c2613`
- Holdout SIM: `sha256:30c65427471888b8bfda81e74e9aa9b64a5849a7f693e7d1b26e44cef6b90df6`
- SRG review result file SHA-256: `03184f88905dee4c8fa52478b3cdc8f113f71778136ea0b3d81606c07e5b77ac`

The checkpoint manifest records all preserved file SHA-256 values and sizes.

## Freeze statement

This checkpoint freezes **evidence and continuation state only**. It does not freeze implementation, grant financial authority, claim profitability, or authorize autonomous live trading.
