# Wolf-Coin supervised-live frontier closure proof

Date: 2026-12-08

## Contribution

Completion + correction + verification.

This closes the supervised-live implementation, frontier-integration, private-backend, provider-handoff, clean-clone proof and SRG assurance gaps discovered during the Wolf V5 compact-approved-live campaign.

It does not claim profitability or a real financial provider effect.

## Recovered authority before final integration

The first implementation pass was derived from public source head:

fc356093d3fe279891fd9c12aa9d7965409020a2

Before promotion, the actual current KRATOS Wolf frontier was recovered again and found to have advanced to:

e4ab4e91212ad77459d26006e8a22403d801e144
fix(wolf): hand authorized wager to provider session

The intervening current-frontier commits also retained the authorized chat card and froze Proceed/cancel acceptance.

The approved-live closure was therefore rebased/integrated onto e4ab4e rather than promoting the older-base candidate unchanged.

Final integration worktree:

work/wolf-approved-live-frontier-20261208

## Final supervised-live behavior

### Account metadata repair

Wolf supports non-destructive account metadata update.

Platform identity, denomination and display name can be corrected while preserving the account identity and associated observations, sessions, transactions and decisions.

A platform or denomination change pauses an ACTIVE session and requires fresh provider evidence. This prevents stale financial values from being silently relabeled into a new denomination.

The regression covers the observed Binance correction from stale binace / ZMW metadata to Binance / USDT without deleting history.

### Asset denominations

Bounded financial asset symbols such as USDT, USDC, BTC and ETH are representable.

Plain-text heuristic parsing remains restricted to known money/asset codes so ordinary market tickers are not treated as denominations.

Desktop and Android observer sources remain byte-identical.

### Derivatives decision capsule

PLACE_TRADE no longer feeds an asset price into sportsbook decimal-odds math.

A separate frozen trading capsule contains the trade side, entry price, estimated probability, target and stop movement, fees, funding, slippage, expected value, leverage, maximum leverage, margin mode and verification, liquidation distance, wallet balance, current exposure, proposed notional, margin amount, capital source, unknowns, conflicts, falsifiers, strategy generation and evidence binding.

The owner-held backend independently recomputes expected value from the frozen inputs.

ACT requires positive EV after costs, no unresolved evidence, verified margin mode, leverage within policy, sufficient liquidation distance and positive margin.

### Direction and exit semantics

BUY and SELL can both represent new PLACE_TRADE exposure.

CLOSE_POSITION is selected only from explicit close/reduce intent such as reduceOnly and carries a position target.

Risk-reducing CLOSE_POSITION remains outside the new-spend Proceed gate.

### Proceed authorization

Proceed covers live PLACE_BET and PLACE_TRADE new exposure.

Authorization is bound to the exact account, decision capsule, instrument, amount, session evidence, authorization time and expiry.

A provider-effect receipt is rejected if authorization is absent, consumed or expired, the session is no longer active/current, reconciliation conflicts, or the financially relevant provider state has changed.

### Provider handoff and refresh semantics

The current e4ab4e provider-session handoff is preserved.

After Proceed, Wolf opens the exact registered provider account. Sports decisions resolve to Betting accounts; trading decisions resolve to Trading accounts. A trading decision cannot fall back to a betting account.

The handoff opens the provider order/session for inspection. It does not itself submit the final provider order.

A harmless provider-page refresh may create a newer observation ID. Authorization is therefore not invalidated merely because the observation ID changes. It remains valid only when the provider session and relevant balance/exposure state still match the frozen capsule.

A same-session, same-financial-state refresh regression passes.

A changed balance/exposure, changed session, conflict or expired authorization still rejects provider-effect receipt and requires reassessment.

## Owner-held backend promotion

The proven owner-held backend was promoted through the existing staging scripts to the canonical private source/runtime locations for both desktop and Android.

Canonical store.py SHA-256:

e1bc0b85dbd080837272657eeb1fa678e49bfcb82c9bcc295f394bbeb0358631

Canonical contracts.py SHA-256:

3db8e628c79bdc92d24f81e2d325a530ba67d84c7ca458561c412a8f31357ed8

The final Cookpit owner-backend authority hash is:

c7e4097888750f4f14088d2b8665150d494054595131cbb45bbdf8308eb0420f

The canonical current-frontier desktop private backend, current-frontier Android private backend, integration-worktree desktop backend and integration-worktree Android backend were proven byte-identical to that owner-held source.

The backend remains intentionally outside public Git.

## Repository-local Cookpit proof

Wolf now carries a clean-clone portable public proof profile:

integrations/cookpit-wolf.json

It uses schema ttg.cookpit.project-profile.v1 and path ".".

The profile exposes non-private source qualification without requiring the owner-held backend. Its micro and heavy lanes are gating and cover public syntax, Sovereign core, COG routing, public observer extraction, snapshot-readiness, current chat contract, desktop/Android observer parity and preview UI assembly.

Public Cookpit micro: PASS.

Public Cookpit heavy: PASS.

The private/full frontier Cookpit profile separately binds the owner-held backend.

## Tenfold

Initial gap campaigns:

- 4ee34b0429ff2aa40b6a11c0d3fe8d5589c4239e5c0d751107189496b6dad30f
- 1de5aefeef9659a52c490fb2d0b535892fedcda7486214a15b89ec9702b8eef9

Both passed after the first implementation.

Final cross-component closeout campaign:

d12cf0511b41fe73243030fe36f8151ca769536cad50628a3eb60abdbe61b9f9

Status: PASS.

It independently verified:

- the approved-live candidate is descended from the actual e4ab4e frontier;
- the provider handoff is preserved and domain-aware;
- canonical desktop and Android private backends match the proven owner source;
- same-state refresh semantics are covered;
- the repository-local Cookpit profile is portable/gating;
- the repository standard is verified using committed SRG authority.

## Cookpit final frontier proof

Final candidate content authority before evidence-document updates:

98ad0e91571104ec883edd4f81a114cb066395b91ee146d45452e15b52e082b2

Owner-backend authority:

c7e4097888750f4f14088d2b8665150d494054595131cbb45bbdf8308eb0420f

Final frontier Cookpit micro: PASS.

Final frontier Cookpit heavy: PASS.

The heavy lane includes:

- JavaScript syntax;
- owner-held Python compile;
- backend integration and signed IPC;
- sports Proceed;
- account metadata update;
- trading decision capsule;
- trading Proceed including same-state refresh, provider-state drift and expiry;
- public provider evidence extraction including USDT;
- shadow decision/integration;
- Sovereign core/store;
- settlement and two-account ledger;
- COG;
- snapshot readiness;
- session revalidation;
- vault contract;
- schema migrations;
- desktop/Android observer parity;
- desktop/Android owner-backend parity;
- provider-handoff regression;
- assembled desktop/Android preview UI;
- repository-local Cookpit profile validation.

## SIM final replay

The frozen V5 structural campaign was rerun unchanged after the final frontier integration.

Main:

- winner: wolf-v5-compact-approved-live
- score: 96.0
- hostile controls: 107 / 107
- authority violations: 0
- sensitivity wins: 21 / 21
- digest: sha256:813cd65af18530396857eecb9bd2cdf551456edc1bab64f757fc6c8eca5c2613

Holdout:

- score: 96.0
- hostile controls: 15 / 15
- authority violations: 0
- sensitivity wins: 21 / 21
- digest: sha256:30c65427471888b8bfda81e74e9aa9b64a5849a7f693e7d1b26e44cef6b90df6

Fresh simulation and replay digests match exactly.

This remains structural competence evidence, not profitability evidence.

## SRG assurance closure

The original generic SRG verifier recognized only .github/workflows YAML as CI, even though THETECHGUY already uses repository-local Cookpit project profiles in the ecosystem.

That framework mismatch was corrected in SRG without adding GitHub Actions to Wolf.

Committed SRG authority:

555c3ecf0e26e5fc99ad7a1f2b7d7c5c418c37df
fix(srg): recognize clean-clone Cookpit CI proof

SRG now recognizes a repository-local Cookpit profile only when it is:

- schema ttg.cookpit.project-profile.v1;
- clean-clone portable with path ".";
- equipped with a valid non-empty gating micro lane;
- equipped with a valid non-empty gating heavy lane.

Malformed, non-portable or empty profiles fail closed.

SRG's duplicate clean-clone claim rule now reuses the same generic verification result instead of separately hard-coding GitHub Actions.

SRG self-regression after this change:

1834 passed, 2 expected xfails, 0 failures.

Final Wolf SRG result:

APPROVE.

Engineering standard: PASS.

Required actions: none.

Major/blocker findings: zero.

Final SRG result SHA-256:

765866e068e846f00b1b8d50014a65ba0371c0a901c3b2a4289aa986376fa2b3

## Focused proof markers

- WOLF_ACCOUNT_METADATA_UPDATE_PASS
- WOLF_TRADING_DECISION_CAPSULE_PASS
- WOLF_TRADING_PROCEED_AUTHORIZATION_PASS
- WOLF_TRADING_PROVIDER_HANDOFF_PASS
- WOLF_LIVE_PROCEED_AUTHORIZATION_PASS
- WOLF_USDT_WALLET_AND_TRADE_CANDIDATE_PASS
- WOLF_OWNER_BACKEND_DESKTOP_ANDROID_PARITY_PASS
- WOLF_FRONTIER_UI_ASSEMBLY_PASS
- WOLF_PUBLIC_CLEAN_CLONE_HEAVY_PASS

## Financial-effect boundary

Every qualification described here is synthetic/local or read-only proof.

No Binance order was submitted.

No wager or trade was placed.

No funds were transferred.

No margin mode was changed on a real provider.

No provider result is claimed merely because the local authorization/handoff path passed.

Physical real-provider submission and reconciliation remain acceptance of an actual user-authorized decision, not an engineering gap.

## Intermediate pushed-commit and clean-clone confirmation

Before concurrent frontier work was discovered, the source/evidence commit was pushed as:

b0629dda96e4d1bfc75b9a66cdca894308f763f2
fix(wolf): close final supervised-live frontier gaps

Post-commit private/full Cookpit ran against that clean Git head.

Post-commit candidate-content authority:

43cadac6959566c2126d4c4b23aa74f2180b7f5492526626f268903886fe79d3

Post-commit owner-backend authority:

c7e4097888750f4f14088d2b8665150d494054595131cbb45bbdf8308eb0420f

Post-commit Cookpit micro: PASS.

Post-commit Cookpit heavy: PASS.

Post-commit SRG: APPROVE with no required actions and engineering standard PASS.

A separate fresh Git clone of b0629dd was then created with no owner-held desktop or Android backend present.

The repository-local integrations/cookpit-wolf.json profile ran inside that clean clone.

Clean-clone Cookpit micro: PASS.

Clean-clone Cookpit heavy: PASS.

The clean clone was Git-clean during both lanes and bound to b0629dda96e4d1bfc75b9a66cdca894308f763f2.

This directly proves that Wolf's public verification profile does not accidentally depend on private backend bytes.


## Superseding concurrent-frontier integration

During final promotion, the active Wolf frontier advanced again to:

0426b4ce998b65e106fd09858f6c53adbe0f7571
fix(wolf): bound provider refresh in chat

Promotion correctly stopped because the active branch was no longer an ancestor of the previously proven head.

That concurrent work added bounded provider navigation/snapshot deadlines, bounded per-account chat refresh and desktop host version 0.9.25-dev.

It was merged as a true second parent instead of being overwritten or cherry-picked away.

The combined source head is:

b4682a746cc7cf952dd688b89c564a9993da2e7a
test(wolf): gate bounded provider refresh

The merge preserves both families of behavior:

- bounded provider navigation and snapshot deadlines;
- responsive chat fallback on refresh timeout;
- domain-aware sports/trading Proceed;
- exact provider-account handoff;
- USDT and derivatives capsule support;
- same-session/same-financial-state Proceed survival across harmless provider refresh;
- balance/exposure/session/expiry invalidation.

The concurrent timeout implementation originally carried no dedicated regression. The final source adds:

- WOLF_PROVIDER_REFRESH_DEADLINE_PASS
- WOLF_CHAT_BOUNDED_REFRESH_PASS

Final merged candidate-content authority:

01ff9d3531fb84635877ccd636ded34de63788dff80c60213d26a21a9fcc7e39

Owner-backend authority remains:

c7e4097888750f4f14088d2b8665150d494054595131cbb45bbdf8308eb0420f

Final merged Tenfold closeout: PASS.

Final merged Cookpit micro: PASS.

Final merged Cookpit heavy: PASS.

Final merged SIM remains 107/107 main, 15/15 holdout and 21/21 sensitivity with exact replay digests.

Final merged SRG: APPROVE.

Final merged SRG required actions: none.

Final merged SRG engineering standard: PASS.

Final merged SRG result SHA-256:

765866e068e846f00b1b8d50014a65ba0371c0a901c3b2a4289aa986376fa2b3

A fresh Git clone of b4682a746cc7cf952dd688b89c564a9993da2e7a was created with the owner-held desktop/Android backend absent.

Repository-local Cookpit micro: PASS.

Repository-local Cookpit heavy: PASS.

The clean clone was Git-clean during both lanes.

This b4682a7 proof supersedes the earlier b0629dd source checkpoint.
