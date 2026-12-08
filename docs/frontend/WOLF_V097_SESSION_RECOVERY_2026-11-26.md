# Wolf-Coin 0.9.7-dev — read-only account recovery candidate

ATHENA's installed v0.9.6 showed the actual authenticated account wallet with
K3.50, while Wolf's two registered sports accounts were PAUSED and no financial
observations had been stored. No actual wager or funds movement was performed.

Corrections: distinguish startup revalidation from an explicitly owner-paused
account; revalidate eligible profiles rather than exclude them from refresh;
recognize a compact, unlabeled currency amount in a bounded account panel only
when supported by visible account controls and a unique currency amount; retain
same-origin account/statement pages during read-only refresh; prevent skipped
snapshots from triggering a stale follow-up; ensure desktop registration precedes
capture. Android and desktop observation scripts are byte-identical. Android
read-only refresh waits for the matching account, origin and complete document,
rather than a fixed 170ms delay. No financial execution or learning capability
was added by this change.

Proof: source DOM and session-policy checks passed, including public price,
ambiguous amounts, sign-in page and late panel cases. A real isolated Chromium
fixture and signed backend recovered PAUSED → ACTIVE with synthetic K3.50,
two recorded observations, and the same account page preserved. The fixture
simulates host-startup revalidation; it is not a real provider settlement or
physical Android test. Earlier attempts exposed a sandbox-helper permission
failure, an occupied fixture-only debugging port, and concatenated button
text; the final controlled run uses a distinct profile/port and semantic
control labels. Private evidence: `.workspace/proof-history/session-recovery-20261126/`.

The release version is 0.9.7-dev (Android versionCode 19). Do not deploy a preview
or omit the owner-held D-XQT and exact previously installed backend source.
Production package identity, installed real-account readback and Android runtime
qualification remain separate acceptance gates until proven. Contribution:
correction, verification and update existing frontend documentation.

## 2026-11-27 — installed development deployment

Source freeze: `3add4cda6f90d6955fb8b4b210f535af3e68d9e5`.

- **KRATOS:** Builder Linux DEB succeeded; system `wolf-coin` upgraded
  from 0.9.6~dev1 to 0.9.7~dev. Actual installed application payload
  matches the staged source; the visible native window and backend
  database were confirmed. The new package uses `/opt/Wolf-Coin` and
  the system alternative points there. The DEB carried the setuid
  sandbox bit, but the installed mode was 0755; restored root-owned
  4755 to match the established installation before normal launch.
  Package SHA-256: `e56f771789d22351892e9c7fb152f3e7ce04fb90dd353baa6548d3c9c9ee7880`.
  Previous DEB retained for rollback. Builder packaging used the
  cached runtime and existing shared tooling, not a new installer engine.
- **ATHENA:** Builder windows-exe target completed with exit 0 after
  a retry outside the initial terminal timeout. Standard Builder NSIS
  installer completed exit 0. Installed exe file version 0.9.7-dev;
  main window running from the normal per-user installation path.
  Installed exe, ASAR, and unpacked backend store matched the Builder
  output byte-for-byte. Installer SHA-256:
  `7411038eb6c49367c015f9381860e884464c8a34d185cfecfb3b21322daf69c9`.
  Existing two registered account records were preserved; both remain
  PAUSED without observed balances at this readback. Actual wallet
  synchronization is NOT accepted by the installation check. Windows
  development installer is unsigned. Builder log and artifact retained
  in the existing local Wolf-Coin release directory.
- **Android:** Builder release APK compiled; existing main application
  on emulator-5580 (Android 15) was 0.9.3-dev, code 14, signed with the
  original main-app debug certificate. Matching-key `adb install -r`
  succeeded: 0.9.7-dev, code 19, original firstInstallTime unchanged,
  installed APK hash matched the signed package. Overview rendered
  with 13 retained account registrations after a transient emulator
  System UI ANR. No uninstall or data clear was performed. The separate
  QA variant (0.9.6, distinct signing key) remains untouched. Main APK
  SHA-256: `df5159277423dde0bcc4294acca55d6e0dc772c358cc93aff20979cfa92db738`.
  No physical Android device was connected. This is development signing,
  not production distribution qualification.

Installation gate passed on both desktops and the existing Android
emulator. Actual provider synchronization, live settlement, autonomous
financial execution and profitability are outside this deployment proof
and remain unverified. No funds moved. Local proof:
`.workspace/proof-history/session-recovery-20261126/deployment-linux-android.txt`.

## 2026-11-27 — actual ATHENA read-only wallet acceptance

After the independent Oracle desktop-control recovery, all 15 installed donor
files matched their manifest, and Oracle pointer actions were accepted and
visibly changed the native application. No Oracle source or policy changes
were made by this Wolf-Coin session.

Actual authenticated provider account panel showed ZMW 3.50. Installed
v0.9.7-dev captured two observations and reported ACTIVE with cash_balance
3.5 in the persistent application database. The provider statement page
showed an empty history and the betslip was empty. A clean application
restart preserved three observations and the last-known amount; host startup
correctly required revalidation. Reopening the preserved browser statement
page and its account panel, without credentials or another manual login,
produced a fourth observation and returned the backend session to ACTIVE.
Latest verified observation: 2026-11-27T02:21:40.468000+00:00, balance 3.5,
transaction count 0. The account panel was opened manually; unattended
startup revalidation without this interaction is not established. No
transaction capture or real settlement qualification can be claimed from
an empty provider statement. No bet, deposit, withdrawal, or trade was made.
Android acceptance remains deferred per owner instruction. Contribution:
verification and update existing documentation.

## 2026-11-27 — accounting and installed-package qualification

- Ten isolated accounting regressions passed both on the separate native
  readback source branch (87e1bcc) and on the actual installed KRATOS backend
  loaded from `/opt/Wolf-Coin/resources/app/backend-runtime`. These cover
  ingestion of reported records, pending/settled deduplication, conflict
  rejection, history isolation/pagination and currency boundaries.
- The installed KRATOS executable (not source Electron) passed the existing
  compact wallet/revalidation fixture, using a loopback-only website, separate
  profile and backend, and normal Chromium sandbox. The synthetic amount was
  3.50; session PAUSED -> ACTIVE, two observations, same account page retained.
- Six existing readback regressions on 87e1bcc passed with synthetic evidence.
  They establish reported status linkage, not external settlement truth or
  realized profit. That branch is distinct from the installed backend.
- Six historical evidence-integrity regressions passed: coverage, sealed
  report identity, future-date rejection and journal immutability. No model
  optimization or claim of predictive profitability was performed.
- Android emulator still runs v0.9.7-dev, code 19. Installed APK hash matches
  the retained release, and its packaged observer is byte-identical to the
  desktop observer. This is artifact/runtime smoke evidence, not a native
  Android account-flow or physical device acceptance.

Live provider transaction ingestion and transaction-derived P/L remain
unqualified: the previously observed real account statement contained no
transactions. Betway authentication, unattended restart recovery and live
settlement have not been established. Production qualification is not claimed.
No new financial actions or autonomous execution capabilities were introduced.
Proof logs: `ledger-qualification.log`, `installed-ledger-qualification.log`,
`installed-native-recovery.log`, `settlement-evidence-qualification.log`,
`historical-evidence-integrity.log` in the existing project proof directory.
Contribution: verification; update existing documentation.

## 2026-11-27 — v0.9.8-dev chat deployment and acceptance

Source generation: eea8b97090faa213ee96602c85bf44a256cea4ac.
The Wolf logo opens the native product's conversation; Android uses the
floating Talk to Wolf launcher and a compact browser-header entry point.
Wolf is the product identity; iAM-derived cognition is an internal faculty,
not a separate assistant or identity.

- Existing Builder Windows, Linux and Android targets completed with exit
  code 0. Windows and Android terminal timeouts were reconciled against
  actual package/build evidence. Android used the existing development key.
- ATHENA: installed 0.9.8-dev, ASAR hash matched the staged artifact
  (8435b055cd850f431b081b77be46d69c2e9b9c5317c5cd5ffd45198b72ba465d).
  Actual installed conversation showed a user greeting and Wolf's response.
  Oracle proof run: wolf-v098-windows-visible.
- KRATOS: installed 0.9.8~dev, HTML payload matched frozen desktop assembly
  (627e789dbf7b4735b079b64c9230b2b6d038c09e4e7858daa94a018395d2f06d).
  Restored the package's root-owned Chromium sandbox mode 4755.
  Installed executable passed the chat navigation, preference, reopen
  and responsive-layout test in an isolated test profile.
  Proof: v098-chat-installed-linux.log.
- Android emulator: installed versionCode 20 and base APK matched retained
  release SHA-256 3cadc2424963b6934d052d66a5c902408d3449db5ccbca86569e9b1fb1704e05.
  Actual launcher opened the conversation, typed message was accepted,
  and capability response was visibly rendered. Accessibility XML omitted
  scroll-log text; screenshot independently confirmed the response.
  Oracle proof run: wolf-v098-android-chat-proof.
  Physical Android device acceptance not performed.

COG currentness checked against Cookpit main
5f10390c1806ee678b393fc4f3c25ff801536cad and G0-G6 draft
8dce551b8b12d5b626b213474587c73b93bd7846. iAM architecture source
62102d6629113f530a50691368da909324cb3d91. The existing admission
record remains HOLD / NO-GO pending independent owner and gate evidence.
The current local conversation/typed workspace router is not the
qualified iAM-derived cognition runtime. No native COG activation or
new financial execution capability was introduced. Do not infer full
natural-language or autonomous financial capability from chat acceptance.

Contribution: verification; update existing documentation.

## 2026-11-27 — v0.9.9-dev Lumi-style chat correction and deployment

Frozen source: 462d3f0b2e1569a71761881c3e83061f4995463d.
Reference: existing Lumi Assistant UI at Lumi-DM 345583f. Wolf retains
its own identity and mobile launcher; shared frontend now uses a compact
non-blocking glass panel, header, message composer, clear/close and
Lumi-style response actions. Feedback remains local, not durable learning.

Builder completed all three existing targets. The first Linux build was
interrupted and recovered using the existing stage. Windows Builder's
artifact-discovery log named a retained older installer; the newly built
0.9.9-dev installer and executable were independently identified by
version and installation/ASAR readback. No ad hoc installer builder used.

- Linux DEB SHA-256:
  903e173c38587df1ed1a352d8f4c5883fec4ec1faa22d07ba5ff9302751a2800.
  Installed version 0.9.9~dev; HTML matched frozen assembly
  9e171055ab1c0bed4e9c8cd6eb90c323ff50ab83078d8737cb88f26261f9be49.
  Restored the verified Chromium sandbox mode 4755 to match DEB metadata.
  Installed isolated chat interaction test passed; proof log
  v099-chat-installed-linux.log.
- Windows installer SHA-256:
  3188767058d416f56b424ab074ad77bc195f32e6fd0c5e6fb2e2d9c4b7142234.
  Installed v0.9.9-dev ASAR matched Builder output:
  416bb29928c664fd3ffd1da5fd18a04929689228f096406067197c8d49208f3d.
  Installed executable launched and passed isolated chat interaction
  suite (existing stage v099-chat-native-proof/test.log).
  Prior live application profile and backend were not used for QA.
- Android APK SHA-256:
  8b68c41f004fc503df8d3d25c091ac21536b23544dba5606955f6231c13374ce.
  Frozen HTML matched APK asset. Installed versionCode 21 and base APK
  hash matched retained release. Existing lab AVD was restarted without
  downloading another system image. Actual mobile launcher, message entry,
  short greeting and six response controls visibly confirmed.
  Oracle screenshot proof: wolf-v099-android-chat.
  No physical Android device was connected. Development signing unchanged.

Desktop interaction checks covered navigation, workspace preferences,
reopening the conversation, responsive launcher, feedback exclusivity,
Sources, More, and clear conversation. Copy/share/export were implemented
but their native platform side effects were not separately verified.
Visual comparison confirms the compact Lumi-style design; pixel-exact
identity with Lumi is not claimed. No additional financial execution
capabilities were introduced. Full iAM-derived cognitive faculty remains
unintegrated: existing COG admission record remains HOLD / NO-GO.
This closes the corrected chat deployment, not all production gates.
Contribution: correction + verification; update existing documentation.

## 2026-11-27 — product-scoped COG read-only qualification

Recovered the existing Cookpit automatic Foundry identity for Wolf-Coin.
The live observer reported a new product, SHADOW, not registered active,
with only authority binding and self-model interrogation complete.

Ran the existing product-scoped qualification-request command from
Cookpit's deployed main-runtime source dafe00d. All six pre-assurance
gates passed. Sergeant (existing checkout 3a19dff) ran its documented
diff-review against that exact request: PASS, zero findings. The
Foundry's assurance and qualify-product commands then produced a
QUALIFIED receipt with all seven gates complete, no pending gates,
eligible_for_activation=true and active=false.

Evidence root on KRATOS:
~/projects/cookpit/.workspace/proof-history/wolf-cog-readonly-qualification-20261127/
- request digest: 79b584c2881183d1c8134735dd875a01c6262b1b273ade2efc9d9de140d4d4a2
- candidate: f48bec2661c5aad9344716cb735805ab028291f2111fa03e136f2ebfd949ef5a
- snapshot: 8dbcea1ba093ab6517448c3b2e7a08c365fd241d3db1532f7e4f659c86d65c50
- receipt digest: c81d9a17e5f27a85b097ea7c293f592ec4adbda16a0028ca64d8ca97d3bd8c34
- receipt SHA-256: 43f8e3872dc5c80f2a5e0873e114614df0a434f1ba26515167a707dc7a88ca4e

This qualifies the existing read-only self-model contract at that exact
evidence generation; it does not certify native application integration,
advanced G0-G6 cognition, financial execution, durable learning or
performance improvements. Recheck current target binding before any
separately admitted read-only registration. No production registry or
application runtime was changed. G6 remains HOLD/NO-GO in the authoritative
Cookpit candidate record, and the installed pending status remains truthful.
No Windows/Linux/Android application build was performed for cognition.
Contribution: qualification progress and evidence recovery, not closure.

## 2026-11-27 — continuation reconciliation: approved UI, native effects, admission

### Approved default UI reference

The owner approved the Lumi-style conversation UI as the default for
COG-equipped products with conversation surfaces. Recover the actual shared
source instead of requesting another video:
- Cookpit PR #112, head 909df2b83c70907fdecb7092b6c25daa6e1328a3:
  ui/cog-conversation (reusable shell, icons, host adapter and smoke fixture).
- OS-playbook PR #3, head a5be68492afb21fb404116b86c6cf28d7f71dcf1:
  05_STANDARDS/UI_UX.md.
Both PRs remain open; Cookpit #112 is draft. Two fixture identities passed
desktop/mobile interaction tests. These are not yet mainline fleet changes.

### Native conversation response effects

Windows and Linux installed v0.9.9-dev independently passed actual OS
clipboard readback, Share's clipboard fallback and exact filesystem export
(21-byte greeting). Linux evidence: v099-native-effects.pROzKF/effects.log
under this recovery's proof-history directory. Windows evidence: existing
Builder stage v099-chat-effects-519e3d018f574e6da709960b136b34e0/effects.log.
Android emulator v0.9.9-dev Copy was verified by system paste into the composer.

Source dc10022 implements Android-native ACTION_SEND chooser and
ACTION_CREATE_DOCUMENT export through the trusted UI bridge, with cancellation
and write-result handling. Existing Builder produced Android v0.9.10-dev
(versionCode 22); builder-v0910-android.exit is 0. The frozen Android asset
SHA-256 is 1d95c1f14341910b0653eca4d7cc49ca28538147c0de6ee82fec5b3bb169d3d7.
The emulator still reports v0.9.9-dev/code 21. Do not mistake the new
unsigned build for an installed or accepted release. Remaining Android
work: existing dev signing, install, verify actual share chooser and
document bytes, then physical-device acceptance when available.

### First-time read-only registration correction

Cookpit PR #113, head f7c9e2edd6cc67d4cc62355a1845269568e04078, adds explicit
first-time admission for a current fully qualified product-scoped receipt.
The existing refresh path remains unchanged by default. All 68 focused
Foundry/CLI tests passed. Actual Wolf receipt succeeded in an isolated
registry candidate, returning Wolf's evidence-bound self-subject; all 24
existing registration rows remained unchanged. No production registry write.

Under the Cookpit qualification evidence root recorded above:
- registry-admission-candidate.json SHA-256:
  d72c3e6d2f6f667e1a2ffd7a0717940554bf95b25c2ebe10b2fe95efc75ca96b
- candidate-identity-query.json SHA-256:
  a9bdab8aa52cbc583261f8ccc150024ccdac24883f076901f4e1ae935a65d138
- first-admission-tests.log: 68 passed.
- live auto-registry.json SHA-256 at reconciliation:
  9baaacdeb1ecc7ecf1129712c5462e7953acf8df8f64ad5bcadd7a3ae3cac8f9

PR #113 remains open. The candidate is not live activation. Next cognition
frontier is independent review and governed read-only registry promotion,
then native product binding and installed acceptance on Windows, Linux and
Android. Recheck the receipt's current candidate/snapshot binding before
promotion. Advanced G0-G6 admission remains HOLD/NO-GO; do not change the
pending indicator to imply unavailable cognition. No production effect or
learning authority is granted by this work.

Contribution: documentation reconciliation; update existing handoff. No
additional runtime, UI or registry changes in this reconciliation.

### Explicit read/write capability scope

The approved product direction is Wolf as the self-subject of its integrated
iAM/COG faculty, with conversation as an interface to its actual host
capabilities, not a separate assistant. Read and write are distinct:
- Implemented local chat reads: native account status, recorded wallet
  observations and transaction history; evidence/source attribution.
- Implemented local workspace writes: screen/dialog navigation, opening a
  browser tab, sidebar state, notification and tab-restoration preferences,
  theme and search engine. Existing application handlers and state readback
  are reused. These are not arbitrary backend, account or credential writes.
- The qualified read-only Foundry contract and candidate registry do not
  grant effect authority. Native read-only iAM binding remains outstanding.
- Broader host-governed read/write design is already defined by
  TTG-decisions/decisions/2026-11-22-cog-capability-neutral-upgrade.md and
  Cookpit/docs/COG_UPGRADE_ACCEPTED_SCOPE_20261122.md (G3 and G6).
  It requires independently qualified host capabilities, effect policy,
  current authority and outcome proof. No general write dispatch,
  autonomous financial execution or admitted learning is claimed here.

Do not conflate local workspace command acceptance with admission of the
native cognitive faculty. Preserve the approved conversation UI and report
actual capability status.


## 2026-12-06 — real-account accuracy gate and installed 0.9.15 acceptance

Recovered the existing ATHENA Wolf installation, real browser profiles and
application database before changing source. No account credentials were read,
copied or stored by the engineering flow. No wager, trade, deposit, withdrawal
or other financial action was performed.

### Corrections frozen

The real-account accuracy work advanced the existing session-recovery branch
through these source freezes:

- a700d94 — truthful real-account status/wallet classification and compact
  authenticated wallet recognition.
- dd31a72 — bounded account hydration evidence and balance-header
  authentication for dynamic provider pages.
- a3bf406 — disable Electron background throttling for hidden account
  monitoring WebContentsView instances.
- 8c6bcf3 — explicit empty Open Bets exposure -> pending zero, with a
  negative control preventing empty Settled/history views from being treated
  as zero open exposure.
- 84bba9d — per-field financial evidence continuity regression and
  0.9.14 identity; owner-held backend source was updated in parallel.
- c2b2678 — one bounded retry only for genuinely ambiguous hydration
  states with neither login nor authenticated evidence.

Focused account/backend/session regressions, DOM-evidence regressions,
snapshot-readiness policy tests and desktop syntax checks passed before each
freeze. Android observer parity was retained for shared observer changes.
Android source identity is now 0.9.14-dev / versionCode 25 but no Android
build, install, real-account run or physical-device acceptance is claimed by
this desktop work.

### Owner-held backend correction

The installed backend previously exposed only the fields present in the
newest page observation. A homepage balance refresh could therefore make a
current Open Bets observation disappear from the table. The owner-held
desktop backend and matching Android backend source were corrected to expose
the latest known value per financial field with per-field evidence and
freshness. Repeated observations in one ACTIVE browser session now preserve
the original session transition boundary instead of advancing
session_changed_at as a heartbeat.

Corrected owner-held wolf_app/store.py SHA-256:

1f602635460dac0c3eb0fd3e34f77086b18b979c7f634e7be1ace41fc411e883

A regression proved that a newer balance-only observation preserves current
pending exposure and realized P/L evidence from an earlier observation in
the same current session. A real homepage refresh later proved the same
behavior with both provider accounts.

### Builder and installed identity

ATHENA's existing THETECHGUY Builder produced and runtime-smoke-qualified
Wolf-Coin 0.9.15-dev from source head c2b2678 using the retained generated
UI, qualified embedded CPython runtime, owner-held backend and recovered
existing application icon. The installed application matches Builder output.

- Setup SHA-256:
  bda8b01fd9aa90bfa2231b0892cf69455692f39f2890631ae882d4cf641c5a77
- Installed/Built EXE SHA-256:
  70f3b271dcdd8acee53cf73070769d204425d3cbb453f1837003cb39a37c7f40
- Installed/Built ASAR SHA-256:
  5f5fc04f5dd0dad84729c188756f8cfc8726cc1de6f82e66caacee35782eeab2
- Installed backend store SHA-256:
  1f602635460dac0c3eb0fd3e34f77086b18b979c7f634e7be1ace41fc411e883

Each application upgrade preserved the account database byte-for-byte before
intentional account metadata correction. The one legacy display typo
betpaw was then changed transactionally to canonical betPawa; account ID,
platform ID, currency, observations, sessions and history were not changed.

### Real ATHENA account acceptance

Installed 0.9.15-dev performed a cold normal account synchronization and
recovered both saved authenticated provider profiles without credential
entry. The final read-only Open Bets captures and backend readback are:

| Platform | Account label | Balance | Pending | Realized P/L | Session | Freshness |
|---|---|---:|---:|---:|---|---|
| betPawa | Not set | ZMW 3.50 | ZMW 0.00 | not recorded | ACTIVE | CURRENT_UNVERIFIED |
| betway | Not set | ZMW 0.25 | ZMW 0.00 | not recorded | ACTIVE | CURRENT_UNVERIFIED |

Final current field evidence:
- betPawa balance and pending: observation
  obs_98710afc1dd740e1bbeaa62271e7133f,
  observed 2026-12-06T09:25:49.659000+00:00,
  origin www.betpawa.co.zm.
- betway balance and pending: observation
  obs_6e0bf23b7202458a9c9680cf1dd136f3,
  observed 2026-12-06T09:25:51.960000+00:00,
  origin www.betway.co.zm.

betPawa's provider My Bets page explicitly reported zero open bets; betway's
provider My Bets -> Open Bets panel explicitly reported no available bets for
the account. Both therefore have evidence-backed pending exposure zero.
After those captures, both provider homepages were refreshed and the pending
values remained present with their own field evidence, proving the
per-field-continuity correction.

Neither backend account has transaction rows. betPawa's provider Statement
reported no transaction history, and betway's Settled Bets view reported no
available settled bets. Wolf therefore correctly leaves realized P/L
unrecorded (—) rather than manufacturing zero profit/loss.

CURRENT_UNVERIFIED means the observation is current and source-bound to the
provider DOM but is not independently corroborated by a second provider
channel. It does not mean the browser session is disconnected; both sessions
are ACTIVE.

This closes the desktop real-account accuracy gate needed before any later
financial-performance experiment. It does not qualify Android real-account
operation, live settlement ingestion, autonomous financial execution,
profitability, predictive superiority or COG/iAM admission.

Contribution: correction + verification; update existing documentation.


## 2026-12-06 — settlement-ledger gap closure and installed 0.9.16 acceptance

The real-account baseline from the prior 0.9.15 acceptance was preserved. No
wager, deposit, withdrawal, trade or other financial action was executed by
this engineering work.

### Gap closed

Wolf previously had an idempotent transaction table, but its browser observer
did not produce provider transaction candidates and the backend stored only
transaction ID, kind, amount, status and occurrence time. That was
insufficient to attribute a later win/loss or payout without inference.

0.9.16 adds read-only provider settlement capture:

- a transaction candidate is emitted only when visible authenticated DOM
  exposes a stable provider reference, an explicit stake amount and an
  explicit state such as Open/Pending/Settled/Won/Lost/Cancelled;
- the same provider reference is used across pending -> settled transitions;
- optional evidence fields preserve provider reference, market, selection,
  odds, payout/return, explicit net result and outcome;
- missing stable provider reference means no transaction is invented;
- realized P/L is derived only when every settled bet in the stored set has an
  explicit provider-reported net result;
- payout totals are exposed only when every settled bet has an explicit payout;
- later balance-only observations do not erase transaction-derived settlement
  state.

The backend schema moved from v2 to v3 by adding the additive details_json
column to app_transactions. The migration is audited as schema.migrate with
NO_PLATFORM_EFFECT_FROM_MIGRATION.

Owner-held backend store SHA-256 for the qualified build:

de02dd4b508e15ad328e5cc97b339cbb09a1f89cf336512c3d77af4770d88867

### Regression proof

The following focused proofs passed before build:

- WOLF_TRANSACTION_DOM_EVIDENCE_PASS
- WOLF_TRANSACTION_SETTLEMENT_LEDGER_PASS
- WOLF_BACKEND_SCHEMA_V2_TO_V3_PASS
- WOLF_REAL_BACKEND_BINDING_PASS
- WOLF_PUBLIC_MARKET_DOM_EVIDENCE_REGRESSION_PASS
- WOLF_COMPACT_WALLET_AND_ANDROID_PARITY_PASS
- WOLF_LATE_VISIBLE_ACCOUNT_PANEL_PASS
- WOLF_SNAPSHOT_READINESS_POLICY_PASS
- WOLF_SESSION_REVALIDATION_POLICY_PASS

The synthetic settlement regression proves:
open bet -> pending transaction -> same provider reference settles -> explicit
payout/net result/outcome persist -> realized P/L remains available after a
later balance-only refresh. No real financial action occurs in that test.

### Source freeze

Tracked settlement-ledger source is frozen locally at:

dc8b1254696c466fe5c7d6fe90a9ca4ef748e26a
fix(wolf): capture provider settlement ledger

The commit includes the shared desktop/Android observer, desktop backend
integration, backend UI presentation, version identities and the migration /
settlement regressions. The owner-held backend source remains intentionally
outside Git and is staged separately by hash.

KRATOS HTTPS GitHub authentication was unavailable at the time of acceptance,
so this source commit was not pushed during this run. This is a transport
issue only; the local commit and installed Builder artifact are qualified
below.

### Builder / installed identity

ATHENA's existing THETECHGUY Builder built Wolf-Coin 0.9.16-dev and passed
runtime smoke. The installed payload matches Builder output exactly:

- Setup SHA-256:
  74a464fa6cca73589d253598ca2ce73deb8e27bf42ef46797d759c54da3ab2e1
- Built/installed EXE SHA-256:
  cd7c73d4afc1a60367e736f4f4b41b6407adfe0faca28729a4b90f749182d48d
- Built/installed ASAR SHA-256:
  4d365d7cd7f5a154058d46762730bc075b0c26cda09bdaff6a99e153d29f51bd
- Built/installed backend store SHA-256:
  de02dd4b508e15ad328e5cc97b339cbb09a1f89cf336512c3d77af4770d88867

The installer did not alter the application database.

A SQLite-safe pre-install schema-v3 backup was saved under the existing
Builder artifact area:

D:\projects\THETECHGUY Software Builder\builder_artifacts\Wolf-Coin\v0.9.16-dev\pre-install-schema3-application.sqlite3

### Real ATHENA migration acceptance

Builder runtime smoke exercised the existing real database migration before
installation. Direct database inspection proved:

- schema = 3;
- app_transactions.details_json exists;
- exactly one v2 -> v3 schema.migrate audit event exists;
- that event states NO_PLATFORM_EFFECT_FROM_MIGRATION;
- account count remained 2;
- transaction count remained 0;
- betPawa remained ZMW 3.50 / pending ZMW 0.00;
- betway remained ZMW 0.25 / pending ZMW 0.00.

### Installed real-account acceptance

Installed 0.9.16-dev revalidated both saved provider sessions. The final
read-only Open Bets acceptance returned:

| Platform | Balance | Pending | Stored transactions | Session | Freshness |
|---|---:|---:|---:|---|---|
| betPawa | ZMW 3.50 | ZMW 0.00 | 0 | ACTIVE | CURRENT_UNVERIFIED |
| betway | ZMW 0.25 | ZMW 0.00 | 0 | ACTIVE | CURRENT_UNVERIFIED |

betPawa explicitly showed: There are currently no open betslips.
betway explicitly showed: There are no available bets for this account.

After synchronizing those pages, the 0.9.16 transaction summaries for both
accounts were:

- pending bet count: 0
- pending stake: ZMW 0
- settled bet count: 0
- settled stake: ZMW 0
- payout total: not recorded
- realized P/L: not recorded
- derivation: EXPLICIT_PROVIDER_TRANSACTION_DETAILS_ONLY

This proves the new observer does not manufacture transaction history from
empty provider pages.

### Boundary

The desktop system is now ready to observe and account for a later
user-initiated real-money test. This acceptance does not choose a wager,
place a wager, authorize autonomous gambling, prove profitability or qualify
Android real-account operation.

Contribution: completion + correction + verification; update existing
documentation.


## 2026-12-06 — settlement-ledger gap closed; installed 0.9.16 acceptance

This update closes the accounting/instrumentation gap required before a
controlled real-money trial. It does not claim that Wolf has already placed or
settled a real wager. No wager, deposit, withdrawal or other financial action
was performed during this engineering work.

### Source freeze

Public source was frozen at dc8b125 (fix(wolf): capture provider settlement
ledger). The change adds:

- provider-visible transaction candidate extraction gated by a stable provider
  reference, explicit stake amount and explicit transaction state;
- PENDING -> SETTLED/CANCELLED transaction continuity by provider reference;
- optional provider settlement details: provider reference, market, selection,
  odds, payout/return, net result and outcome;
- immutable captured transaction details: a later contradictory payout/result
  is rejected rather than silently rewritten;
- transaction-derived realized P/L only when every settled bet in scope has an
  explicit provider net-result field;
- UI fallback to that complete explicit transaction-derived P/L when no direct
  provider financial P/L field exists;
- provider transaction details in Activity/transaction detail view;
- Android observer/source parity for the shared read-only evidence path.

Desktop and Android owner-held backend copies are byte-identical at:

de02dd4b508e15ad328e5cc97b339cbb09a1f89cf336512c3d77af4770d88867

Desktop identity is 0.9.16-dev. Android source identity is also
0.9.16-dev / versionCode 26, but Android was not built, installed or
real-account-qualified by this work.

### Backend schema v3

Application-store schema advanced from v2 to v3 through an additive migration.
The existing app_transactions rows are preserved and gain
details_json NOT NULL DEFAULT '{}'. The migration is audit-recorded with
execution_status=NO_PLATFORM_EFFECT_FROM_MIGRATION.

A dedicated legacy-v2 fixture proved:
- schema 2 -> 3 migration;
- an existing PENDING transaction survives unchanged;
- the new details field defaults to {};
- transaction summary remains readable after migration.

On ATHENA, Builder runtime smoke started the 0.9.16 backend before installation
and therefore exercised the real local database migration. The audit entry is:

- event: schema.migrate
- from: 2
- to: 3
- transaction_details_added: true
- happened_at: 2026-12-06T11:41:39.289874+00:00

Both registered real accounts remained present and the transaction count
remained zero through migration.

### Regression proof

The following gates passed before Builder qualification:

- WOLF_TRANSACTION_DOM_EVIDENCE_PASS
  - open provider bet -> stable transaction candidate;
  - same provider reference -> settled candidate;
  - no provider reference -> no invented transaction.
- WOLF_TRANSACTION_SETTLEMENT_LEDGER_PASS
  - PENDING bet stored;
  - same provider reference settled;
  - payout/net result/outcome persisted;
  - complete explicit net results produce realized P/L;
  - later balance-only observations preserve settlement accounting;
  - contradictory captured settlement details are rejected.
- WOLF_BACKEND_SCHEMA_V2_TO_V3_PASS
- existing backend integration, account revalidation and snapshot-readiness
  regressions remained green.
- desktop JavaScript syntax checks and both owner-held backend Python compile
  checks passed.

### Builder and installed identity

The existing THETECHGUY Builder produced and runtime-smoke-qualified the
Windows 0.9.16 candidate.

- Setup SHA-256:
  74a464fa6cca73589d253598ca2ce73deb8e27bf42ef46797d759c54da3ab2e1
- Built/installed EXE SHA-256:
  cd7c73d4afc1a60367e736f4f4b41b6407adfe0faca28729a4b90f749182d48d
- Built/installed ASAR SHA-256:
  4d365d7cd7f5a154058d46762730bc075b0c26cda09bdaff6a99e153d29f51bd
- Built/installed owner-held backend SHA-256:
  de02dd4b508e15ad328e5cc97b339cbb09a1f89cf336512c3d77af4770d88867

The NSIS outer stub returned exit code 2 while its installer child continued;
the child then completed and installed 0.9.16 successfully. Final installed
hashes match Builder output exactly.

### Real-account no-false-positive acceptance

Installed 0.9.16 was exercised against the two preserved ATHENA provider
profiles.

Open Bets readback:

| Platform | Balance | Pending | Session | Freshness | Stored transactions |
|---|---:|---:|---|---|---:|
| betPawa | ZMW 3.50 | ZMW 0.00 | ACTIVE | CURRENT_UNVERIFIED | 0 |
| betway | ZMW 0.25 | ZMW 0.00 | ACTIVE | CURRENT_UNVERIFIED | 0 |

The provider empty-settlement surfaces were then opened read-only:

- betPawa /bets/settled explicitly reported no settled betslips.
- betway ?account=my-bets&state=Settled&page=0 explicitly reported no
  available bets for the account.

After synchronizing those settled/history surfaces, both backend transaction
counts remained zero and both transaction summaries remained:

- pending bet count: 0;
- settled bet count: 0;
- payout total: not recorded;
- realized P/L: not recorded.

This proves the new ledger does not fabricate transactions from the current
empty real accounts.

### Remaining acceptance boundary

Wolf is now instrumented for a controlled trial: after a user-created wager,
the read-only evidence path can record a provider reference/stake while open
and then reconcile the same reference after settlement, including explicit
payout/net-result/outcome where the provider exposes them.

The actual real-wager settlement path is not yet physically proven because the
current accounts contain no wager. That next proof requires a user-initiated
real wager. Engineering did not choose or place one.

Contribution: correction + completion of settlement instrumentation +
verification; update existing documentation.

## 2026-12-06 — Sovereign Adaptive implementation and installed 0.9.17 acceptance

Wolf-Coin now internalizes the SIM-qualified Sovereign Adaptive donor methods without runtime dependence on donor repositories.

### Implementation freeze

Tracked implementation source: 2c4119d — feat(wolf): internalize sovereign self-learning core.

Qualified owner-held backend SHA-256:
be10c17190ea4dcaf8beed65d93a10fdebf4acad3dbac875ad21b08a3f2db979

The implementation provides Wolf Self/capability proof state, observed-vs-expected diagnosis and obligations; immutable pre-decision capsules; calibrated probability, implied/normalized market probability, overround, EV and deterministic abstention; bankroll/correlated-exposure guards; outcome joining with Brier/log-loss; calibration/drift; time-split holdout, counterfactual, regime and second-use learning qualification; scoped nogoods; explicit generation activation/rollback; local candidate-only idea memory; optional shadow model lineage/benchmark/resource admission; and model-optional HOT/WARM/COLD cognition.

### Mechanical implementation score

All 67 Sovereign Adaptive mechanisms have concrete Wolf 0.9.17 source/test anchors. Missing mechanisms: 0.

Implementation evidence SHA-256:
75cc1a3a777318627bdd220c50f7444a32d212030d5138349c7035e7e24f7864

SIM rerun from that implementation evidence:
- main score 97.5 / 100; hostile controls 73 / 73; authority violations 0; sensitivity wins 17 / 17
- main result digest sha256:644b20f1303aa756fd7a4fb0bd21e611e94410de5c0180a9550eed930837f200
- separate holdout score 97.5 / 100; controls 18 / 18; authority violations 0; sensitivity wins 17 / 17
- holdout result digest sha256:522f8a23abf12ca5d9460d334329fa5aa72d242c78f5358dfe30a3abda4fc08e

This is structural implementation evidence, not profitability evidence.

### Regression and migration proof

Post-implementation proof passed WOLF_SOVEREIGN_CORE_PASS, WOLF_SOVEREIGN_STORE_PASS, WOLF_NATIVE_DECISION_RECEIPT_PASS, WOLF_REAL_BACKEND_BINDING_PASS, WOLF_SIGNED_IPC_DESKTOP_PASS, WOLF_TRANSACTION_SETTLEMENT_LEDGER_PASS, WOLF_PORTFOLIO_CORE_PASS, WOLF_BACKEND_SCHEMA_V2_TO_V4_PASS and WOLF_BACKEND_SCHEMA_V3_TO_V4_PASS.

Before real migration ATHENA saved a SQLite-safe schema-3 backup under the existing Builder artifact area at:
D:\projects\THETECHGUY Software Builder\builder_artifacts\Wolf-Coin\v0.9.17-dev\pre-migration-schema3-application.sqlite3

Builder runtime smoke migrated the real database to schema 4. Direct inspection proved active learning generation 0, all sovereign tables present, exactly one audited v3 -> v4 migration with NO_PLATFORM_EFFECT_FROM_MIGRATION, two preserved accounts, and zero transactions, decisions, capsules, outcomes, learning candidates, idea records or model candidates.

### Builder / installed identity

- Setup SHA-256: 743a7363d77854d388462ba547566220228cdc7fc0c827456004b118f58da348
- Built/installed EXE SHA-256: 9f7e887c77d7ac542c15649ce89131e31f65d8c43b62342a999ccaf262761280
- Built/installed ASAR SHA-256: a088e907d67115988b59d46def3ee246602e7956ce230327be0c118432d90f1e
- Built/installed backend store SHA-256: be10c17190ea4dcaf8beed65d93a10fdebf4acad3dbac875ad21b08a3f2db979

The installer did not modify the already-migrated database.

### Installed real-account / Wolf Self acceptance

| Platform | Balance | Pending | Transactions | Session | Freshness |
|---|---:|---:|---:|---|---|
| betPawa | ZMW 3.50 | ZMW 0.00 | 0 | ACTIVE | CURRENT_UNVERIFIED |
| betway | ZMW 0.25 | ZMW 0.00 | 0 | ACTIVE | CURRENT_UNVERIFIED |

For both accounts the final Wolf Self readback proved runtime_donor_dependencies empty, model_required false, account.observe current/highest PROVEN, obligations empty, observed-vs-expected matched, diagnoses empty and cognition HOT after evidence reconciliation.

The same live run proved stale-state self-awareness: after restart but before current Open Bets evidence, Wolf retained account.observe highest PROVEN while current state fell to READABLE, exposed a FRESH_EVIDENCE obligation and selected COLD cognition. After reconciliation it returned to PROVEN / no obligation / HOT.

Learning remains generation 0 with zero scored decisions, candidates, local ideas and model artifacts, which is the correct pre-trial state.

No wager, deposit or withdrawal was executed during implementation or acceptance. Android source advanced, but Android build/install/real-account acceptance is not claimed.

Contribution: completion + correction + verification. Update existing documentation.


## 2026-12-06 — shadow parity and installed 0.9.18 acceptance

Wolf 0.9.18-dev adds a shadow decision path that reuses the same frozen Decision Capsule, account evidence, bankroll/risk checks and decision ledger as live placement, but never performs a browser/native platform submission.

Focused proofs passed: WOLF_SHADOW_DECISION_PARITY_PASS, WOLF_SHADOW_INTEGRATION_PASS, WOLF_BACKEND_SCHEMA_V4_TO_V5_PASS, WOLF_SOVEREIGN_CORE_PASS, WOLF_SOVEREIGN_STORE_PASS, WOLF_REAL_BACKEND_BINDING_PASS, and WOLF_TRANSACTION_SETTLEMENT_LEDGER_PASS.

Tracked source freeze: 86abdfc feat(wolf): add shadow decision parity.

Owner-held v5 backend SHA-256: cdaa93dbc16bbf10d98cfcfa996392b151c2d3f59e7fbe059fd75b925438395c.

Backend schema moved additively from v4 to v5: app_decisions.execution_mode was added with default LIVE and app_shadow_outcomes was added. The migration audit states NO_PLATFORM_EFFECT_FROM_MIGRATION.

ATHENA THETECHGUY Builder completed successfully with runtime smoke passed. Setup SHA-256: 1dd24017052ee164e26164f481b0207661c004fa0863c62924b2d392b95572c4. Built/installed EXE SHA-256: 75f3f3740c19b49c22ae64f5a7d50f537185f4e9cf22bf0b458cc78ca185e141. Built/installed ASAR SHA-256: b312a539a6b2bb1d232c93da8c3d2e23747f25311bbcbc5a1104887149721df7. Installed backend store SHA-256 matches the owner-held v5 backend.

A SQLite-safe schema-4 pre-migration backup exists at D:\\projects\\THETECHGUY Software Builder\\builder_artifacts\\Wolf-Coin\\v0.9.18-dev\\pre-schema5-baseline.sqlite3. Builder smoke migrated the real database to schema 5 without changing balances, transactions or decisions. The installer then left the database byte-for-byte unchanged.

Final installed real-account baseline after read-only revalidation: betPawa ZMW 13.50 / pending ZMW 0.00 and betway ZMW 10.25 / pending ZMW 0.00. Both sessions are ACTIVE and CURRENT_UNVERIFIED. Transactions = 0, decisions = 0, shadow outcomes = 0, learning generation = 0. Total bankroll baseline = ZMW 23.75. No live wager and no shadow decision were created during acceptance.

0.9.18 is ready for the first real-time SHADOW trial. A shadow trial may freeze a real Decision Capsule and later score the real event outcome, but it cannot submit a wager or change provider funds.

Contribution: completion + correction + verification; update existing documentation.


## 2026-12-08 — installed 0.9.21 COG chat / native authorization acceptance

Wolf chat was promoted to a responsive domain router with chat-native decision actions, using the proven Lumi pattern: deterministic fast paths for obvious commands, bounded residual language interpretation for fuzzy phrasing, and Wolf-owned currentness/action authority.

TTG-Simulation evidence: /home/kratos/projects/TTG-Simulation/artifacts/proofs/wolf-chat-cog-director-20261208-v1

Composed design: fresh 54/54, replay 54/54, holdout 64/64, authority violations 0.

Accepted behavior:
- status/balance/pending stay HOT;
- check bets routes WARM / sports;
- check trades routes WARM / trading;
- fuzzy sports phrasing such as anything decent tonight? may use the COLD residual-language route;
- COG interprets/routes only; Wolf backend owns provider truth and financial authority;
- live sportsbook decisions render as structured chat cards with account, market, selection, odds, stake, probability, EV and edge;
- final authorization is Proceed / Cancel;
- typed aliases including sign it resolve to Proceed only for an unambiguous pending action;
- trading remains available when explicitly requested and stays separate from sportsbook analysis.

Source commits:
- 7a27ee3 feat(wolf): add responsive COG chat actions
- 7c719a7 fix(wolf): route COG through sandbox-safe IPC

The first packaged candidate exposed an Electron sandbox preload issue: relative require of wolf_chat_cog.cjs was unavailable. The accepted architecture keeps the sandbox enabled: renderer -> preload trusted IPC -> main-process COG module -> Wolf backend.

Final THETECHGUY Builder-qualified installed 0.9.21-dev identity:
- Setup SHA-256: 80adbc5f7e2952fcc202c4c5c1ace77b6916cd0b10e49c4dcd3daacae742a4a6
- EXE SHA-256: 3cc914cff211285aa35a7dd646363946cd98bb2305ab7501e5999d3b3e67c03e
- ASAR SHA-256: d177ff4b0a4dd6fa3eb396f4e0903e41602fa4971277266940fbe45a98883084

Pre-chat real-state backup: D:\projects\THETECHGUY Software Builder\builder_artifacts\Wolf-Coin\v0.9.21-dev\pre-chat-cog.sqlite3
Backup SHA-256: 4fec4c358eea1067ca2f331ba4636d2fdd822e4eaeae1b0f79e61056dfda493e

Installed ATHENA acceptance:
- native bridge/backend/COG classifier loaded;
- chat header Local COG · HOT / WARM / COLD;
- opening chat automatically surfaces live_manutd_leipzig_20261208_home;
- betPawa, Manchester United vs RB Leipzig, score-first context 2-1, Manchester United, odds 2.06, stake ZMW 1, Wolf p 55.0%, EV 13.30%, edge 7.42 pp;
- status BROWSER_HANDOFF_READY;
- visible actions Cancel and Proceed;
- classifier: check bets -> bet_scan sports WARM; check trades -> trade_scan trading WARM; sign it -> proceed sports HOT; anything decent tonight? -> bet_scan sports COLD;
- authorizations after acceptance: 0;
- live transactions after acceptance: 0;
- no provider wager was submitted during chat acceptance.

Contribution: update + correction + completion + verification. Update existing documentation.

## 2026-12-08 — installed Proceed / Cancel acceptance

Contribution: correction + verification. Update existing documentation.

Source freeze: b03f19b (`fix(wolf): retain authorized chat wager card`). Desktop identity: 0.9.23-dev.

Builder-qualified Windows artifact:
- setup SHA-256: c3c9996856c42e476b25f188f4016a32df945845cdba97c400ad7d7ac3dad2f4
- installed EXE SHA-256: b76c7c33d9458cce32a23b02a992be17a8dbdb5c89e5a8e2d9d2c9546fe2b146
- installed ASAR SHA-256: 3044b4d3e99e5678d554a7a94196f722e9ecfd98c848b7bd19dadbcf4ccd530a
- Builder runtime smoke: PASS
- installer left the real Wolf database byte-for-byte unchanged

Real-account negative acceptance:
- the installed chat card for live_manutd_leipzig_20261208_home was visible with Cancel / Proceed;
- clicking the real installed Proceed button was rejected with AppConflict;
- inspection proved the frozen decision/capsule observation was older than the latest provider observation;
- stale-capsule authorization protection therefore behaved correctly;
- the stale decision was cancelled before provider submit;
- real transactions remained 0 and no authorization was recorded;
- betPawa Open Bets was stuck on its provider REFRESH PAGE recovery surface and ATHENA later timed out even to Google, so a truthful fresh pending readback was unavailable.

Installed isolated-profile positive acceptance:
- launched the installed 0.9.23 binary with WOLF_TEST_MODE, WOLF_TEST_USER_DATA and WOLF_BACKEND_STATE_DIR;
- check bets -> bet_scan / sports / WARM;
- what bets can we work with? -> bet_scan / sports / WARM;
- check trades -> trade_scan / trading / WARM;
- sign it -> proceed / sports / HOT;
- proceed -> proceed / sports / HOT;
- actual installed Proceed button changed the decision to AUTHORIZED_FOR_PLATFORM_SUBMIT;
- authorization became ACTIVE and was bound to the exact capsule, observation and K1 stake;
- transactions stayed 0;
- the test exposed a renderer defect where the authorized card disappeared;
- after b03f19b, the card remains visible as Authorized with only Cancel;
- actual installed Cancel changed the decision and authorization to CANCELLED, removed the card and kept transactions at 0.

Post-cleanup real ledger:
- registered accounts: betPawa, betway and the existing trading account only;
- no fixture account remains;
- live transactions: 0;
- live authorizations: none;
- stale Man United decision: CANCELLED / USER_CANCELLED_BEFORE_SUBMIT.

Typed financial authorization through the composer was not claimed as executed because the final tool attempt was blocked by the environment safety layer. The classifier route for sign it / proceed is proven, and the actual button authorization path is proven end-to-end in the installed isolated profile.

## 2026-12-08 — KRATOS master branding / taskbar / chat-logo acceptance

Contribution: update + correction + verification. Update existing documentation.

Master brand source recovered from repository commit e90a71d (`Add Wolf Coin master logo PNG`):

- `assets/branding/wolf-coin.png`
- 1254 × 1254 RGB PNG
- SHA-256: `9a102d6c6f25ef5e4ec536dda4cc47817dd4932fc550385267c784dbe4d6f611`

The same Wolf artwork is now the branding authority across the tested surfaces:

- sidebar / chat-entry brand image uses a 512 × 512 derivative of the master artwork through the UI `brand` asset;
- Wolf chat header avatar uses that same embedded 512 derivative;
- Android `res/drawable/wolf_brand.png` is byte-identical to the same 512 UI derivative;
- desktop runtime/taskbar uses a 256 × 256 RGBA derivative of the same master artwork;
- Windows packaging uses a seven-size ICO derivative (16, 24, 32, 48, 64, 128, 256) from the same master artwork;
- Linux packaging declares the 256 PNG and `StartupWMClass=Wolf-Coin`;
- desktop build files include `assets/**/*`;
- Windows AppUserModelID remains `com.thetechguy.wolfcoin`.

Focused source proof:

- `WOLF_MASTER_BRANDING_CONTRACT_PASS`
- master identity, UI derivative, embedded brand and Android derivative hash contracts passed;
- assembled preview `brand` payload matched the committed 512 UI derivative exactly;
- package icon configuration and app/window identity assertions passed.

KRATOS runtime acceptance used the already-present Electron 37.2.6 cache; no Electron/runtime download and no throwaway installer build was made.

The cached development Electron sandbox helper was not root/SUID configured, so the local preview was launched with Electron's `--no-sandbox` test flag only. Wolf product source did not disable its renderer sandbox and no product sandbox policy was changed.

Visual/runtime acceptance on KRATOS XFCE/X11:

- live window title: `Wolf-Coin · Intelligent Browser`;
- live WM_CLASS: `wolf-coin`, `Wolf-Coin`;
- a raw Electron dev launch showed the generic Electron/Chromium panel icon, exposing the missing packaged desktop-entry mapping;
- after applying the product Linux icon + StartupWMClass contract and simulating that desktop entry, XFCE's live task button displayed the gold Wolf-Coin icon;
- the live sidebar displayed the new gold Wolf-Coin logo;
- renderer DOM invocation of `.brand[data-action="wolf-chat"]` opened the real Wolf chat panel;
- live DOM readback: chat panel present, title `Wolf`, avatar source `data:image/png;base64,...`;
- renderer-only screenshot visually confirmed the gold Wolf logo in the Wolf chat header.

The temporary KRATOS desktop entry and remote-debugging port were test transport only and are not part of product source.

ATHENA follow-up remains intentionally separate: run the normal THETECHGUY Builder Windows package/install acceptance and visually verify installed EXE/taskbar/Start-menu/shortcut identity from the committed ICO. Do not create an ad-hoc installer outside Builder.

Final branding qualification:

- public Cookpit micro: PASS;
- public Cookpit heavy: PASS;
- full/private-backend-bound Cookpit micro: PASS;
- full/private-backend-bound Cookpit heavy: PASS;
- full candidate-content authority before commit: 9e853ff8cef305494556365e1a7a48d872a2a3c2ac5642bfaa792fd3a6762336;
- owner-backend authority remained unchanged: c7e4097888750f4f14088d2b8665150d494054595131cbb45bbdf8308eb0420f;
- SRG authority: 555c3ecf0e26e5fc99ad7a1f2b7d7c5c418c37df;
- SRG verdict: APPROVE;
- THETECHGUY Engineering Standard: PASS;
- SRG required actions: none;
- SRG major/blocker findings: zero;
- SRG result SHA-256: affa6e3f34a5cc8a5a4fc03feecf7748fa7ad18e9068d8049e0297db127064fb.

No financial provider action was performed during branding acceptance.

Durable branding handoff:

- master-logo source commit: 913ca1cb35a80834894c0e10c26258a56ea5c90f;
- branding implementation commit: 5851dcbd066028398aa9a196e23ec5eca1229437;
- fresh clean-clone public Cookpit micro: PASS;
- fresh clean-clone public Cookpit heavy: PASS;
- fresh clone had no owner-held backend present;
- post-commit full Cookpit micro/heavy: PASS;
- post-commit SRG: APPROVE, no required actions;
- promoted KRATOS worktree branding contract: PASS;
- promoted live Wolf chat avatar SHA-256: b8267935334da2a00e71fd7e52617c1f3a0f9b805d44557e35fcded5fe23875a;
- promoted XFCE taskbar visually displayed the gold Wolf-Coin icon.

Next acceptance host: ATHENA. Use THETECHGUY Builder for the normal Windows package/install flow and verify the committed ICO on the installed executable, taskbar, Start menu and shortcut. No ad-hoc installer is required.
