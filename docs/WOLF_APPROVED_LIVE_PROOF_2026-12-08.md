# Wolf-Coin compact approved-live gap closure proof

Date: 2026-12-08

## Contribution

Completion + correction + verification of the supervised-live implementation gap.

This closes the source/test gaps found by the Lumi-derived Wolf SIM and the first SRG review. It does not claim autonomous provider execution, profitability, or a real financial effect.

## Current baseline

The current KRATOS implementation frontier recovered before change was branch work/wolf-session-recovery-20261126 at fc356093d3fe279891fd9c12aa9d7965409020a2.

The closure was built from that generation in isolated branch work/wolf-approved-live-20261208. The active current worktree was not modified.

## Tenfold findings and closure

Tenfold campaign 4ee34b0429ff2aa40b6a11c0d3fe8d5589c4239e5c0d751107189496b6dad30f found:
- no non-destructive backend account metadata update;
- Proceed authorization scoped only to sports PLACE_BET;
- implementation needed matched regression proof.

Tenfold campaign 1de5aefeef9659a52c490fb2d0b535892fedcda7486214a15b89ec9702b8eef9 found:
- denomination validation limited to three-letter fiat codes, so USDT was not representable;
- PLACE_TRADE reused sportsbook odds math although its quote is an asset price;
- authorization expiry/currentness was stored but not rechecked at provider-effect time.

Both campaigns were rerun after implementation and PASS.

## Implemented delta

### Account truth and rebind

The owner-held backend now supports non-destructive account.update.

Platform identity, denomination and display name can be corrected while account identity and associated history remain preserved. A platform or denomination correction pauses an ACTIVE session so fresh provider evidence must revalidate the account.

This directly covers the observed Binance failure: stale binace / ZMW metadata can be corrected to Binance / USDT without deleting history or relabeling stale amounts as current USDT truth.

### Asset denominations

Backend and frontend validation now support bounded asset symbols such as USDT, USDC, BTC and ETH.

Heuristic plain-text balance parsing remains bounded to known monetary codes so tickers such as GOOGL are not misclassified as currencies. Explicit provider currency fields retain the bounded asset-symbol contract.

Desktop and Android observer sources remain byte-identical.

### Derivatives decision contract

Trading now uses a separate deterministic trading capsule rather than reinterpreting asset price as decimal odds.

The frozen trade contains side, entry price, estimated probability, target and stop move fractions, fees, funding, slippage, expected value, leverage, maximum leverage, margin mode, margin verification, liquidation distance, wallet balance, open exposure, proposed notional, margin amount, capital source, unknowns, conflicts, falsifiers, evidence hash and strategy generation.

The backend independently recomputes expected value before accepting the capsule.

An actionable trade requires positive expected value after costs, no unresolved evidence, verified margin mode, permitted leverage, sufficient liquidation distance and positive margin.

### Trade direction and exit semantics

SELL can represent new bearish PLACE_TRADE exposure.

CLOSE_POSITION is selected only by explicit close/reduce intent such as reduceOnly, and the integration forwards a position target. Risk-reducing exits remain available without requiring a new-spend Proceed authorization.

### Owner Proceed authorization

Proceed now covers sports PLACE_BET and trading PLACE_TRADE.

Authorization is bound to the frozen capsule, account, instrument, observation, amount, timestamp and expiry. Provider-effect attempts are rejected when Proceed was not given, the authorization is missing/consumed/expired, the provider session is not current, reconciliation conflicts, or the current provider observation differs from the authorized observation.

Authorization is consumed once after a provider submission/rejection receipt.

### Chat and UI

Live authorization UI and COG routing are placement-aware instead of sports-only. Pending trades carry their actual domain through COG and decision cards. Proceed/cancel routes to that frozen decision instead of guessing.

## Regression proof

New focused proof markers:
- WOLF_ACCOUNT_METADATA_UPDATE_PASS
- WOLF_TRADING_DECISION_CAPSULE_PASS
- WOLF_TRADING_PROCEED_AUTHORIZATION_PASS
- WOLF_USDT_WALLET_AND_TRADE_CANDIDATE_PASS

Existing sports Proceed, backend IPC, shadow, sovereign, settlement, two-account ledger, vault, session-readiness and migration proofs remain green.

Two inherited stale test-harness defects were corrected without product behavior changes:
- session-revalidation-policy VM fixture omitted production cached state;
- wolfcoin-ui wolf-chat test still asserted the old pre-COG string-return contract.

## Cookpit

Cookpit bound:
- isolated Wolf Git source;
- deterministic owner-held backend content hash;
- deterministic content hash of the full candidate file set.

Final candidate content SHA-256 before evidence-document addition:
3f6b225065d6e362c2eb5882643c55181571c0cde2561ec2662dcd72b9df8482

Owner-held backend content SHA-256:
36db22f75bce063ab039f813e201bbecb79a1dc5523d5bcd204cd9d788809b49

Final Cookpit micro: PASS
Final Cookpit heavy: PASS

Heavy includes syntax, backend/core regressions, current schema migrations, desktop/Android observer parity, owner-held staged-backend parity, desktop/Android preview assembly and current chat-contract proof.

## SIM replay

Frozen SIM replay after implementation:
- main 107/107, score 96.0;
- holdout 15/15, score 96.0;
- sensitivity 21/21;
- winner wolf-v5-compact-approved-live;
- fresh/replay digests unchanged and exact.

## SRG

Pinned SRG authority:
126eeea5a70a0723a1bfb65b2a5dbeb6a84cf2e0

SRG reviewed actual changed public implementation, owner-held staged backend source and changed tests.

The previous major finding "Implementation changed without changed tests in the same PR." is closed.

SRG found no Wolf-specific major or blocker. Its source findings are minor change-impact/performance advisories.

Overall SRG remains REQUEST_CHANGES for one independent repository-standard assurance:
Satisfy repository_standard_proof for engineering_standard.

The cause is explicit: SRG generic verification treats only .github/workflows YAML as CI. Wolf intentionally uses local Cookpit/Builder proof. No GitHub Actions workflow was introduced merely to satisfy that detector.

This remaining item is a verifier-policy/infrastructure mismatch, not an unclosed Wolf implementation/test gap.

## Owner-held backend

The Python backend authority remains owner-held outside public Git and is staged using the established process. Its exact content hash is frozen above. Public Git does not publish the private backend source.

## Financial-effect boundary

All proof is synthetic/local:
- no Binance order submitted;
- no wager or trade placed;
- no funds transferred;
- no margin mode changed;
- no real provider effect claimed.

The supervised-live decision and authorization path is now mechanically proven. Physical provider submission/reconciliation remains a later acceptance step.
