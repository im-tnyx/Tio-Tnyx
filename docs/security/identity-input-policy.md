<p><sub><strong>TNYX / SECURITY / AUTH-POLICY-01</strong></sub></p>

# Identity input and Email abuse policy

**Document Status: Mixed decision contract — Username Option C Owner-selected; unrelated policy proposals pending.** **Owner:** Identity Security / Mobile Architecture. **Audience:** future Auth implementers and reviewers. **Truth Boundary:** this document owns the candidate field-validation and alias/disposable-email policy; it does not own Auth protocol, account eligibility, product onboarding or local-data ownership. **Verification boundary:** repository baseline `04e11e31ff37eba4b2a4cafce41d3b89ab40a6d7`; provider-source findings describe capabilities, not deployed TNYX enforcement. No production Auth exists in this task. Public-document availability and exact validation evidence belong in the local handoff, not an invented verification date.

[Auth architecture and current Owner selection](../architecture/mobile-foundation.md#auth-doc-01c-owner-architecture) · [Product onboarding](../product/workout-app.md#production-onboarding) · [Local ownership and consent](../architecture/data-ownership-and-backup.md#guest-to-registered-migration) · [Repository security](COMMIT-ATTRIBUTION-GUARD.md)

## Contents

- [Authority and status](#authority-and-status)
- [Names and handles](#names-and-handles)
- [Password policy](#password-policy)
- [Email syntax and identity](#email-syntax-and-identity)
- [Provider-aware aliases](#provider-aware-aliases)
- [Disposable Email](#disposable-email)
- [OTP abuse](#otp-abuse)
- [Enforcement matrix](#enforcement-matrix)
- [Decision matrix](#decision-matrix)
- [Security acceptance](#security-acceptance)
- [References and evidence limits](#references-and-evidence-limits)

<a id="authority-and-status"></a>

## 01 / Authority and status

Preserve the Owner-selected **Email → Verify OTP → Create Password → Account Ready** Signup and **Email → Password** Login. Current architecture is Direct Supabase Auth, with Supabase as canonical identity authority. A future Backend may mediate approved operations while preserving the same subject UUID. This document proposes no Backend runtime, profile table, Auth hook deployment, schema, dependency or implementation interface.

Guest Mode requires no Supabase account or forced registration. Fitness records remain locally owned. Signup, matching Email, alias similarity or an Auth session cannot transfer Guest records, unlock another owner's data or silently upload workouts. Binding/import requires explicit consent and the separate local-ownership contract. Profile display values are not identity or authorization evidence.

AUTH-DOC-01C retains authority for OTP enrollment purpose, session eligibility, secure storage and Google linking. Its initial-password/direct-endpoint feasibility gates and strict explicit-consent-only Google linking blocker remain intact. This proposal neither resolves nor weakens them. If documents disagree, identify the question, inspect its owning contract and reconcile through bounded approval; do not combine contradictory statuses. The existing architecture candidate is preserved unchanged.

| Label | Meaning |
| --- | --- |
| OWNER-SELECTED | Explicit Owner decision: Username Option C direction/grammar and the identified future security requirements below; not implementation, infrastructure or hosted acceptance |
| PROPOSED | Recommended TNYX rule; not accepted or implemented |
| OWNER DECISION REQUIRED | A material product/security choice needs explicit approval before implementation |
| SUPPORTED | A documented/provider-source capability exists; selected plan/version/configuration still needs verification |
| VERIFIED | Evidence establishes the stated fact only at its named boundary; no hosted TNYX enforcement is VERIFIED here |
| UNVERIFIED | Hosted configuration, end-to-end behavior or native result lacks executed evidence |
| BLOCKED | A strict guarantee cannot proceed until authoritative enforcement and bypass coverage are demonstrated |

Only the explicitly Owner-selected Username Option C direction/grammar and identified future security requirements below have accepted decision status. All other numerical field limits, operational targets and policy recommendations remain PROPOSED unless their existing authority expressly states otherwise. Owner-selected Auth architecture and UX are preserved decisions, not newly proposed alternatives. Tests listed below are future acceptance requirements, not executed Auth tests.

<a id="names-and-handles"></a>

## 02 / Names and handles

Separate display, lookup and legal identity. Display Name remains a proposal. Owner-selected Username Option C is optional: no Signup, Login, Account Ready or Guest prerequisite. It is never a Login identifier; Supabase Auth UUID remains canonical identity. This supersedes any earlier proposed requirement to collect Username during Account Setup/profile completion. Display Name requiredness and other profile collection remain unapproved; no cloud resource is authorized.

| Field | Recommended candidate | Normalization and counting | Security / ownership |
| --- | --- | --- | --- |
| Display Name | Optional; absent allowed. If supplied, 1–64 extended grapheme clusters, additionally at most 256 Unicode scalar values and 1024 UTF-8 bytes | Validate Unicode; reject lone surrogates. NFC; trim outer Unicode whitespace after rejecting line breaks/controls. Collapse ordinary internal spacing separators to one U+0020; count the resulting value | Non-unique, pseudonyms permitted. Never require a real name. Emoji and writing-system joiners permitted in valid text sequences; no Email-derived default without consent |
| Username / Handle | OWNER-SELECTED Option C: optional, 3–16 ASCII characters; first lowercase letter, last lowercase letter/digit; interior lowercase letters/digits/single underscores; no dots or consecutive underscores | Trim surrounding U+0020 spaces, then ASCII lowercase. Reject invalid internal characters rather than silently deleting them; reject other whitespace, Unicode, emoji and invisible formatting. ASCII characters equal graphemes here | Future approved Account/Profile Settings capability; UUID-owned, normalized database uniqueness and atomic claim mandatory. Availability is advisory; no client-cache reservation |
| Legal Name | Do not collect; no demonstrated TNYX requirement | No limit/schema invented | Any later legal need requires minimization, purpose, retention, access and jurisdiction review; Display Name is not legal evidence |

The historical **3–16 grapheme** Username proposal is superseded for Username by Owner-selected ASCII Option C, including the no-dots/no-consecutive-underscores rules. This does not remove Unicode from proposed Display Names or imply multilingual handles are unsafe. Internationalized handles, dots or a longer range need a new justified policy decision and compatibility review. No existing account/handle is renamed automatically. Earlier architecture/profile-completion proposals remain historical alternatives on this question; the Owner decision here controls future Username behavior.

For Display Names, reject NUL, CR/LF, control characters and bidi override/isolate control characters; preserve ordinary RTL letters and legitimate text. Do not strip all zero-width joiners globally: this breaks scripts and emoji. Bound combining-mark sequences through scalar/byte caps; review rendering, moderation and screen-reader behavior. Pin the Unicode/extended-grapheme segmentation version across trusted validation and client previews; unavailable platform segmentation must not silently change accepted limits. Escape as plain text, never interpret a name as HTML/Markdown/navigation or a log format string.

Mandatory future reserved/impersonation enforcement does not approve a concrete list. An illustrative, still-PROPOSED handle set for separate review includes `tnyx`, `admin`, `administrator`, `support`, `security`, `system`, `moderator`, `official`, `help`, `root` and protected brand/staff variants. Exact namespace and collision/appeal policy need Owner approval. ASCII removes cross-script confusables but not `l`/`1`, `o`/`0` impersonation; official status must come from trusted application data, not a name. Use risk review/reporting for impersonation and abusive handles, language-aware moderation and an appeal route; no opaque profanity list or universal abuse detector is claimed. Avoid denying legitimate names by substring alone. Rename/release/cooldown and anti-squatting rules remain deferred until a handle feature is justified.

Validation UX must label each field's purpose and optionality, announce errors accessibly, associate inline error text with the input, retain non-secret text on failure and avoid color-only feedback. Show normalized non-secret input before final submission when it changes visibly. Do not announce raw passwords or OTPs in accessibility messages. Never use display/handle similarity as ownership evidence or an account-merge key.

<a id="username-option-c"></a>

### Owner-selected Username Option C / AUTH-POLICY-01B

**Authority:** the Owner selected Option C in AUTH-POLICY-01B and authorized this documentation consolidation after baseline-hash correction. Selection approves the product/architecture direction, exact grammar and mandatory future security requirements below. It does not implement the feature, approve private account/profile infrastructure, provision a database or authorize publication. Missing Username remains empty. No value or suggestion is generated from Email, Google profile, Display Name, phone, DOB or any other private/personal attribute.

**Exact grammar after surrounding U+0020 trim and ASCII lowercase:** 3–16 characters; first `[a-z]`, last `[a-z0-9]`; interior `[a-z0-9]` or single `_`. No leading/trailing/consecutive underscores and no dots. Validate length and the full character sequence together; no substring acceptance or silent deletion. Examples: `runner`, `runner_42`, `a_1` conform; `_runner`, `runner_`, `run__ner`, `run.ner`, `1runner` and internal spaces do not. These are policy examples, not availability or reservation claims.

#### Mandatory future database and claim guarantees

| Requirement | Authoritative boundary / acceptance condition |
| --- | --- |
| Normalized uniqueness | Database-enforced uniqueness for the selected normalized key, consistent with ASCII normalization. Optional missing values must not be treated as a claimed handle; null/absence representation needs implementation review |
| Atomic claiming | Validate and claim transactionally. Competing eligible claims by different owners cannot both acquire the same key; the successful committed claim has exactly one owner. Infrastructure failure may yield no success, never duplicate owners |
| Every permitted write | Grammar, normalized uniqueness, reserved/impersonation policy and owner checks apply to every allowed insert/update/RPC/Backend path. A privileged helper does not protect an independently writable column by itself |
| Verified ownership | Derive the caller from trusted authentication, not a request-body UUID. Update only the authorized owner; prevent reassignment. Stronger account eligibility must come from separately approved trusted evidence, never client flags |
| Reserved and impersonation controls | Enforce the reviewed policy at the authoritative write boundary; exact lists/patterns, exceptions and moderation process remain separately reviewed implementation details |
| Uniqueness conflicts | Handle the database conflict explicitly with an honest unavailable/conflict outcome. A prior successful availability result or suggestion is no reservation; do not report a failed write as success |
| Concurrent changes | Use an approved optimistic-concurrency mechanism for same-owner changes; do not silently overwrite a newer rename. Reconcile unknown outcomes with current authoritative state before retrying; do not assume every request is idempotent |
| Availability UX | Debounce for usability and reject stale responses using both operation generation and the current normalized candidate/owner context; invalidate on edits, suggestion selection, sign-out, account switch and unmount |
| Privacy-safe responses | No broad directory reads, owner IDs, Email/profile data or unnecessary account details. Narrow availability is still a probing oracle; query budgets, response categories, retention and abuse controls need separate review |

Availability never reserves a Username. If SECURITY DEFINER RPCs are selected later, require a reviewed least-privilege owner, fixed/empty search path, qualified object references, narrow EXECUTE grants and verified caller ownership; clients receive no privileged credential. Verify table/column grants, RLS, functions and direct calls together. RLS alone does not guarantee uniqueness, prevent same-owner lost updates or protect a bypassable RPC-only quota.

**Suggestions are optional for the initial release.** If introduced, use only the explicitly typed candidate as a variation seed, with a bounded search/output and authoritative policy/availability validation. Protected names must not produce impersonating alternatives. Selection triggers a new availability check; final ownership comes only from atomic claim. No private profile/provider data, broad user-directory information or fabricated available result may be used. Exact suggestion count/algorithm is not selected here.

#### UI, ownership and future Backend boundaries

Username belongs to a future separately approved Account/Profile Settings capability, outside Signup and Auth credential enrollment. Guest never needs a Username or Supabase account. Do not add mandatory Account Setup behavior. Presentational screens remain UI-only under the existing [feature architecture contract](../architecture/mobile-foundation.md#feature-architecture); controllers/use cases coordinate checks and claims, while trusted resource boundaries enforce ownership and validation. No component/interface is implemented by this contract.

Keep Username operations separately scoped from the credential-provider adapter where appropriate. Direct Supabase now and a future Backend must preserve the same canonical Auth UUID and stable semantic availability/claim/conflict outcomes. Backend introduction is not complete mediation if direct table/RPC/Auth paths remain bypassable. A rename must never change Supabase identity, account/session binding, fitness ownership or Guest ownership; no silent migration, forced registration or workout cloud upload.

**Still pending:** exact reserved-name/impersonation coverage, rename frequency, handle release/reuse/deletion lifecycle, query budgets, availability error categories, eligibility writer, suggestion design and cloud-resource representation. None is approved merely by choosing Option C. The broader Auth-only boundary, private profile-resource approval and all initial-enrollment/recovery/linking/hosted/native security gates remain unchanged.

<a id="password-policy"></a>

## 03 / Password policy

Existing Login has one password factor; Email verification during enrollment is not automatically an additional login factor. Evaluate the historical **8–64 characters** proposal against current password guidance: recommend **minimum 15 Unicode scalar values**, permitting passphrases, spaces and punctuation, with no forced uppercase/lowercase/digit/symbol composition, scheduled expiry or arbitrary password hints. Require change on confirmed compromise through an approved recovery protocol. This recommendation needs Owner approval and verified provider enforcement; it is not deployed policy.

### Length, Unicode and provider ceiling

Supabase provider-source review distinguishes the minimum measured by Unicode scalar count from a maximum measured in UTF-8 bytes. The inspected new-password hashing path uses bcrypt and rejects inputs exceeding **72 UTF-8 bytes**. Provider capability/version may evolve; do not infer an Argon2 migration from verification support or assume a hosted project has a different write path.

**Proposed direct-provider compatibility envelope:** at least 15 Unicode scalar values **and at most 72 UTF-8 bytes**, with both limits enforced without truncation. This accepts 64 ASCII characters (and up to 72 ASCII characters) but not every 64-character Unicode passphrase. The historical 64-character maximum is not retained as an extra unsupported scalar ceiling; the inspected native controls do not establish such a maximum. Extended grapheme count, JavaScript UTF-16 length, scalar count and UTF-8 byte count are distinct; show byte-limit errors without exposing the secret. Reject malformed Unicode. Do not silently trim, case-fold, normalize, substitute spaces, remove emoji or truncate passwords. Submit the exact entered sequence through enrollment/Login/recovery; no client-only NFC transform. NIST normalization guidance requires a consistent provider-supported enrollment/verification decision; this proposal cannot silently impose it on Direct Supabase.

**BLOCKED / OWNER DECISION REQUIRED:** an unconditional promise to support at least 64 arbitrary Unicode characters cannot be reconciled with this byte ceiling. Approve a clearly communicated compatibility envelope or separately evaluate supported provider evolution. Do not weaken the selected UX, install a custom password store, hash passwords client-side, prehash around bcrypt, proxy an unsafe endpoint, or rotate credentials to hide the mismatch. Any future server input-size bound must protect resource consumption before expensive hashing while preserving the selected semantic limit.

### Usability and screening

- Allow password managers, paste, autofill, long passphrases, spaces and ordinary Unicode. Use distinct new-password versus current-password input semantics; test Android/iOS autofill and secure keyboard behavior. Never auto-capitalize or autocorrect secrets.
- Provide an accessible visibility toggle, explicit concealed/revealed state and no secret in labels, announcements, analytics, errors or crash reports. Default concealed; handle screen capture/backgrounding through the separate native-security review, not a claim that masking prevents disclosure.
- Recommend one password field plus visibility rather than mandatory repeated typing. If confirmation is selected later, compare exact strings locally without sending or logging the confirmation; do not block password-manager fill/paste. Confirmation is UX, not extra authentication.
- Use React Native text-field length limits only as an additional UX guard; UTF-16 `maxLength` alone cannot enforce scalar/byte limits.
- A local strength meter is advisory, accessible and must not send secrets to third-party services. Block known common/compromised whole passwords through verified trusted enforcement. Do not reject merely because one dictionary word occurs inside a long passphrase.
- Supabase minimum length and selected strength controls are SUPPORTED capabilities. Choose no arbitrary composition requirement. Documented leaked-password protection has plan/configuration prerequisites; enabled state, outage behavior and coverage of every password mutation remain UNVERIFIED. Passwords or hashes must never be sent to an unapproved external checker from the app. A UI meter/list is not enforcement against direct requests.
- Never log passwords, OTPs, tokens or recovery material; exclude input values from form/error telemetry. Generic operation errors may still identify a policy failure after an authorized enrollment challenge without revealing whether an unrelated account exists.

Initial password enrollment, password change and reset are separate authorizations. A verified generic OTP session is insufficient proof of initial enrollment. Provider current-password/reauthentication controls have their documented conditions and recovery exceptions; the Auth architecture's purpose gate remains BLOCKED until proven. Apply selected password policy consistently at every actual credential mutation endpoint, including bypassed UI, recovery and future Backend paths. Do not promise that table RLS or a Before User Created hook validates later password updates.

<a id="email-syntax-and-identity"></a>

## 04 / Email syntax and identity

### Candidate supported address subset

Recommend conventional unquoted mailbox syntax with an ASCII local-part and a DNS domain. Do not claim complete RFC mailbox grammar. Internationalized domains may be accepted only with a tested IDNA pipeline and provider round trip; Unicode local-parts/SMTPUTF8, quoted local-parts, comments, domain literals and single-label domains are deferred. Give a clear unsupported-format message rather than claiming a valid but unsupported address is universally invalid. Never silently transliterate an international mailbox or invent a deliverable replacement.

| Limit / rule | Proposed interpretation |
| --- | --- |
| Minimum | One local-part octet plus `@` plus a DNS domain with at least two labels; shortest permitted syntax shape 5 ASCII characters such as `a@b.c` (syntax example, not a delivery claim). Do not require a fixed TLD length or a provider-specific allowlist |
| Maximum | At most 254 octets in the final transport address; local-part at most 64 octets; domain at most 253 ASCII octets without trailing dot, further constrained by the total. Each IDNA A-label 1–63 octets |
| Syntax | Exactly one `@`; nonempty local/domain. Local dot-atom permits ASCII letters/digits and `!#$%&'*+-/=?^_` plus backtick, `{`, `\|`, `}`, `~`, with dots separating nonempty atoms. Reject leading/trailing/consecutive local dots |
| Domain | DNS labels with permitted IDNA A-label form, no leading/trailing hyphen, underscore, empty/consecutive-dot label, leading/trailing dot, IP literal, port, URL scheme/path or wildcard. No hardcoded public-suffix snapshot silently defining ownership |
| Whitespace and control | Trim outer U+0020 spaces only. Reject tabs, CR/LF, NUL, internal spaces, other whitespace, malformed Unicode and invisible/bidi controls; do not delete characters until an invalid address appears valid |
| IDN | Validate and normalize domain with a reviewed UTS46 non-transitional/IDNA-compatible pipeline, STD3 checks and round-trip validation; lowercase final ASCII domain. Reject disallowed labels rather than hand-written Unicode replacements. Check A-label/whole-address lengths after conversion |
| Case and display | Preserve entered local-part case; lowercase domain only. Provider-returned verified identity/session and UUID own account identity. Show sanitized human form and safe ASCII domain where confusables matter; display is not a lookup/merge key |

Do not assume a fixed two-character minimum TLD. Length is evaluated after supported domain conversion; 254 UTF-16 units or graphemes is not an SMTP byte limit. An IDN homograph, successful DNS lookup or MX record is not proof of mailbox control. No synchronous app DNS check becomes a signup security boundary; delivery failure/temporary DNS must not trigger account mutation or automatic normalization. Provider parser compatibility must be tested before accepting this subset, including allowed punctuation and Punycode.

Keep four concepts separate: raw editable input, validated transport address, optional abuse-correlation key, and provider-verified identity. Send the validated transport address using supported Auth operations. The inspected provider validation lowercases Email addresses; it does not implement general Gmail dot/plus identity folding. Treat this as provider-source evidence, not verified hosted configuration. Prove selected-version storage/search/collision behavior and respect provider results without creating an independent account registry; do not change local-part spelling on the assumption that every mail provider is case-insensitive. Never perform a second identity match by lowercased Email, normalized alias, display name or a caller-supplied user ID. Existing accounts outside a future signup subset need a separately reviewed compatibility/recovery route; do not lock them out with a new Login-only regex.

Email confirmation proves control of a delivery channel at the time of the challenge; it is not a permanent unique human identity or initial-password authorization. Follow the selected OTP ceremony and resource eligibility gates. Duplicate/existing-address Signup must not reveal registration through response bodies, errors, timing, resend frequency or alternate flows. Use a generic check-email / Sign In / recovery explanation with bounded delivery and safe guidance; do not promise perfectly equal timing or send unlimited email to hide existence. Never accept an unverified Email as ownership or merge evidence.

<a id="provider-aware-aliases"></a>

## 05 / Provider-aware aliases

**Evidence limitation:** live Google/Microsoft/Apple/Yahoo reference pages were unavailable during this task. The delivery conventions below are provider-specific research leads and conservative design constraints, not freshly verified universal service guarantees; confirm exact official rules before enabling any derived abuse grouping.

**Identity rule:** no global `+tag` removal, dot removal, `googlemail` rewrite or alias-based uniqueness/merge. Let Supabase resolve the verified provider identity; use its immutable subject. Email change, recovery, provider linking and account ownership never use an abuse key as authentication proof. Automatic provider same-email identity linking remains its existing separate BLOCKED policy decision.

| Provider / example | Delivery semantics to evaluate | TNYX recommendation and limits |
| --- | --- | --- |
| Consumer Gmail `name@gmail.com`, `name+fitness@gmail.com`, `n.a.m.e@gmail.com` | Consumer Gmail plus-tag delivery and insignificant dots are research leads; fresh official-page verification unavailable | Preserve transport spelling. A versioned, Gmail-domain-only derived abuse grouping may remove dots and suffix beginning at `+`; use only risk/budget review, never ownership or automatic account merging |
| `name@googlemail.com` | Googlemail/Gmail delivery equivalence depends on the documented consumer-service context | Do not rewrite Auth Email. Group with Gmail only after current official/provider and selected-provider tests establish the exact domain rule; until then correlation is UNVERIFIED |
| Google Workspace / custom domain | Consumer Gmail dot behavior does not apply universally, even when Google hosts mail | No dot/plus/domain rewriting based on MX or brand. Tenant routing and actual mailbox ownership are not inferred |
| Outlook consumer / Microsoft 365 | Plus addressing may route to a base mailbox; tenant/service settings can differ | Keep plus and dots in identity. Do not assume aliases reveal a unique base account or apply consumer rules to all Microsoft-hosted/custom domains |
| Yahoo | Disposable-address/base-name and mailbox alias products differ by service | Do not strip dash, plus or dots to infer identity; do not infer mailbox ownership from a base-name resemblance |
| iCloud / Hide My Email | Configured aliases and relay addresses may route to one user while intentionally concealing it | Do not collapse aliases, block legitimate privacy relays by default or try to discover the private mailbox |
| Other/custom domains | Catch-all, forwarding, plus/dot behavior and tenant configuration are unknown | Exact validated address only; no guessed provider-independent canonical mailbox |

Any Gmail-only abuse key requires explicit Owner approval, documented scope/version, tested examples/counterexamples and privacy controls. Prefer a keyed server-side HMAC over approved normalized data for bounded correlation; it remains pseudonymous personal data, not anonymous. Key management, rotation/overlap and retention need separate approval; no secret or telemetry is created here. Avoid unsalted Email hashes, raw addresses, unbounded alias graphs and keys reused as identifiers in public errors/logs. When a key changes, do not rewrite identities or make old accounts inaccessible.

### Six independent decisions

1. **Authentication identity:** use verified Supabase UUID; preserve submitted address semantics, never local alias-derived identity.
2. **Abuse detection:** narrow proven provider rules may correlate attempts as a risk signal under trusted quotas; allow false positives and shared mailboxes.
3. **Signup eligibility:** recommend risk-based friction; do not deny a second account solely because two addresses might reach one inbox. Any strict alias restriction needs separately approved policy and complete mediation.
4. **Account uniqueness:** no automatic claim that one human/mailbox equals one account. Provider duplicate behavior must be verified; alias grouping is not a unique account index.
5. **Recovery:** challenge the registered, verified destination through approved purpose-specific provider flows. Never reroute to a stripped/base address or grant ownership through alias similarity.
6. **Existing collisions:** do not merge, delete, rename or transfer accounts/data. Generic Sign In/recovery/support guidance must preserve isolation and require verified authorization for any future linking.

**BLOCKED / strict alias-aware signup uniqueness:** an app preflight or future optional proxy cannot consistently restrict all Direct Supabase entry points. A creation hook may reject eligible new-user creation if supported/configured, but does not prove coverage of existing-user OTP, all OAuth attachment, Email changes, password mutations, alias races or identity linking. A separate database/RLS check cannot veto Auth endpoints. Prove endpoint coverage, concurrency and alias semantics before a hard policy; adding a Backend adapter alone changes none of those facts. No alias-admission enforcement is VERIFIED in TNYX.

<a id="disposable-email"></a>

## 06 / Disposable Email and admission

Temporary/public inboxes increase channel compromise and abuse risk. Domain lists are incomplete: domains rotate, unknown/new domains can be legitimate, shared hosts and subdomains complicate classification, and mainstream/compromised accounts can still abuse Signup. Disposable detection cannot prove unique people or stop all multi-account abuse. Privacy aliases, custom domains and legitimate privacy-focused providers are not inherently disposable/public mailboxes.

| Strategy | Benefit | Cost / failure mode | Recommendation |
| --- | --- | --- | --- |
| Hard block | Stops known high-confidence temporary/public-inbox admission before mail cost | False positives, appeal cost, stale lists, adversarial domain rotation and direct-endpoint gaps | Only a later explicitly approved narrow rule, with trusted complete coverage and rollback; not default or currently enforced |
| Risk-based friction | Combine credible disposable evidence with attempt/rate signals and provider-supported CAPTCHA/delays | More UX/accessibility work; needs server enforcement and may frustrate legitimate users | Recommended default direction, pending Owner approval and provider feasibility |
| Allow with monitoring | Lowest admission friction; useful for uncertain labels/list outage | Mail cost and abuse remain; monitoring alone cannot stop an attack | Recommended for ambiguous classification, bounded by independently enforced universal quotas; never log secret/fitness data |

Proposed operational contract, not new infrastructure:

- Select a licensed, provenance-reviewed source with explicit coverage, maintainer/history, update mechanism, false-positive process and integrity/version metadata. No blocklist vendor or public list is automatically adopted. Track exact list version, reason/confidence, reviewer and rollback artifact.
- Review available updates daily; fast-track verified emergency corrections. A list older than 7 days enters degraded advisory-only mode unless a separately reviewed emergency rule applies. These are proposed service targets, not existing scheduled jobs. Pin the last known-good artifact; no uncontrolled runtime downloads during Auth requests.
- Normalize only the domain through the same reviewed IDNA pipeline. Match exact domains; include subdomains only through explicit audited rules with label boundaries. Do not substring-match (`bad.example` must not match `notbad.example`), globally collapse to a public suffix, block all users of a shared host, or infer disposability from IDN/new-registration/absence of MX alone.
- New-domain age/registration signals are optional, privacy/cost-reviewed risk inputs; no mandatory third-party lookup or automatic domain-age ban. Consider availability, accuracy, international coverage and provider data-sharing before selection.
- Provide a neutral appeal route without exposing account existence, raw Email or security-list details publicly. Trusted reviewers can approve a narrow, expiring, audited allowlist exception. Define review response objective and Owner/operator responsibility before a hard block launches. Rollback must disable a faulty rule/version without weakening independent abuse budgets or changing identities.
- Process domain-only classification where possible. Bound deduplicated/pseudonymous abuse telemetry to a proposed 30-day maximum, shorter for raw transient request data; approve necessity, access, deletion and jurisdiction first. Record event class, coarse outcome, rule version and bounded correlation reference, not OTP/password/token/full Email/IP/device fingerprint or workout data in unrestricted logs. Operational retention may need a different justified duration; no legal-compliance claim.
- Classification outage/untrusted update: do not replace it with an unreviewed list. Fall back to advisory/unknown classification with universal provider limits still active; do not manufacture a safe/blocked verdict. A future approved hard-block rule's outage policy must be explicit and tested before launch.
- Offline: no Signup/OTP delivery is possible; keep independent Guest access. Do not queue a credential/Email for later automatic Signup or claim an offline blocklist proves online eligibility.

Before User Created can be evaluated for server-side domain admission to covered new accounts. Hook lifecycle, support/plan, invocation/failure semantics, latency budgets, synthetic tests and provider-level bypass coverage must be proven. Do not query an unauthenticated app-supplied admission verdict or claim a hook runs on every resend, existing session, Email change or Google link. No hook is deployed by this document.

<a id="otp-abuse"></a>

## 07 / OTP, delivery and abuse budgets

Historical targets remain **PROPOSED / unapproved / UNVERIFIED**: six-digit OTP, ten-minute expiry, sixty-second resend cooldown, five sends per Email per hour, five incorrect attempts per challenge, fifteen-minute cooldown. Owner-selected screen order does not approve any of them. Source support for an OTP primitive is not evidence of atomic single use, exact counters or recovery-purpose isolation.

| Control | Capability and remaining gate |
| --- | --- |
| Provider-native request/send/verify limits | Supabase documents endpoint/IP/send intervals and project email-delivery limits. Verify chosen version/plan/settings, custom SMTP and CAPTCHA before relying on them. Values change; no hosted value or production mail capacity is established here |
| Per-Email/account quota | Minimum send interval or IP limit is not an exact five/hour rolling mailbox budget. Define scope, windows, atomic updates and cross-purpose interactions; strict custom quota is BLOCKED until supported provider-wide enforcement exists |
| Per-device signal | Treat identifiers as resettable/spoofable risk hints, not identity or sole lockout key. No fingerprinting SDK/hardware identifier collection is approved; reinstall must not reset authoritative quotas |
| Distributed abuse | Enforce independent project/provider capacity, IP/network and identity budgets without allowing one dimension to bypass another. Shared NAT, attackers rotating IPs and account-targeted lockout denial need tests |
| CAPTCHA | Provider-supported CAPTCHA can add friction where covered; evaluate native/browser accessibility, challenge tokens, expiry/replay, server verification and direct endpoint coverage. A UI checkbox is not protection; vendor, configuration and failure behavior remain unapproved |
| Challenge attempts, replay and races | Need authoritative per-challenge purpose/subject binding, atomic redemption/outcome handling and bounded incorrect attempts. Provider verify endpoint rate limiting alone does not prove these properties |
| Recovery and existing accounts | Separate initial enrollment from recovery/login authorization. Do not transform generic OTP into a password-reset permission, leak account state or make wrong attempts permanently lock a legitimate account |
| UX and outages | Honor authoritative retry-after/error outcomes without automatic resend loops; accessible countdown/cancel/retry and honest unknown outcomes. No optimistic success or retry through privileged/weaker credentials |

Never require CAPTCHA or network just to use Guest local fitness capabilities. Monitoring must be sanitized and approved; account enumeration, Email flooding, provider billing/quota exhaustion and lockout abuse are distinct threats, not solved by a single domain list or CAPTCHA.

<a id="enforcement-matrix"></a>

## 08 / Enforcement and bypass matrix

All client checks below are usability hints. SUPPORTED means capability evidence, not deployed proof. Every server policy must be tested by requests bypassing screens/adapters; a future Backend cannot claim exclusive enforcement while an original direct endpoint remains open. No policy database/table is approved here.

| Policy | Client | Supabase native | Database / RLS | Auth hook | Future trusted boundary / bypass and negative test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Display/handle grammar and reserved names | Accessible preview/length errors and stale-response rejection | Arbitrary profile grammar not implied by Auth metadata | Could protect a separately approved profile resource; normalized unique constraint and all-path validation required, RLS alone insufficient | Creation-only metadata checks do not cover every update | Future profile authority validates all writes; forged metadata/direct update/racing claims and concurrent renames | Username Option C and identified guarantees OWNER-SELECTED; Display Name and exact reserved/operational details PROPOSED; enforcement UNVERIFIED |
| Password minimum/ceiling | Scalar+byte count; no transforms | Minimum and inspected 72-byte ceiling SUPPORTED; exact version/settings unverified | Cannot gate Auth password API | Creation hook not a password-update validator | Every credential mutation must enforce policy; direct OTP/recovery/password endpoints and long Unicode negative cases | PROPOSED; full 64-Unicode promise BLOCKED |
| Compromised password | Advisory private local feedback only | Documented provider capability with plan/config prerequisites | No protection for Auth credentials | Do not presume universal hook coverage | Test every mutation and checker outage/fail-open behavior; no unapproved password export | SUPPORTED capability; UNVERIFIED deployment |
| Email syntax/length/IDN | Safe subset and transport-byte checks | Provider parser/normalization must be verified; may differ | Owns only an approved app resource, not provider identity | Can assess covered new-user admission only | Direct signup/OTP/OAuth/change-Email parser parity and compatibility for existing users | PROPOSED; UNVERIFIED |
| Alias grouping/uniqueness | Never authoritative | Provider identity remains authority; app alias restrictions not inferred | App index cannot forbid direct Auth calls | Covered creation may be restricted; no universal coverage proof | Trusted risk budgets; test alternate provider/domain, OAuth attachment and races | Risk signal PROPOSED; strict guarantee BLOCKED |
| Disposable domain | Non-authoritative explanation | No universal provider blacklist asserted | Cannot gate independent Auth API | Candidate before-create domain validation where supported | Versioned source/appeals; test spoofed input, blocked/stale list and uncovered operations | PROPOSED; UNVERIFIED |
| OTP quotas/replay | Safe UX and stale-response rejection | Native limits SUPPORTED; exact custom challenge/Email budgets not established | Cannot rate-limit separate Auth APIs | Creation-only hook cannot count all sends/verifications | Complete endpoint coverage, concurrency and lockout tests; no optional-proxy-only policy | Custom guarantees BLOCKED pending proof |
| CAPTCHA | Accessible provider integration if selected | Supported coverage requires exact endpoint/config tests | Not a substitute | No assumed generic CAPTCHA hook | Reject missing/expired/replayed tokens by direct API; native challenge failure tests | PROPOSED; SUPPORTED capability; UNVERIFIED |
| Enrollment/Account Ready | Show pending, no permission from UI | Purpose/eligibility needs provider enforcement | Only applicable resource grants/RLS may enforce trusted readiness; not Auth mutation | No dedicated eligibility hook presumed | Account-only resource authorization, recovery-purpose and direct password bypass tests | Existing AUTH-DOC-01C BLOCKED gates preserved |
| Guest/local owner | No Auth prerequisite | No Auth/anonymous user needed for Guest | Future local transaction/isolation, not cloud RLS ownership | N/A | Explicit local binding consent and account-switch isolation | Accepted direction; runtime implementation/evidence separate |

<a id="decision-matrix"></a>

## 09 / Owner policy decisions

Only the explicitly identified Username Option C direction/grammar and future guarantees are Owner-selected. Other recommendations are not approval. Numeric historical proposals remain visible in the owning architecture; the newer Owner decision supersedes its Username alternative without editing that preserved candidate.

| Field / control | Proposed rule | Reason | Enforcement | Status |
| --- | --- | --- | --- | --- |
| Display Name | Optional; 1–64 graphemes, 256 scalars / 1024 bytes if provided | Pseudonyms/accessibility; bound complex input | Future approved profile writer; client preview | PROPOSED / OWNER DECISION REQUIRED |
| Username | Optional; not Signup/Login/Guest prerequisite; 3–16 lowercase ASCII, first letter/last alphanumeric, single internal underscores, no dots | Owner-selected Option C; UUID remains identity | Mandatory future normalized database uniqueness, atomic claim, owner/all-path validation and concurrency safeguards; infrastructure separately gated | OWNER-SELECTED direction/grammar/guarantees; implementation UNVERIFIED; operational details pending |
| Legal Name | Do not collect | No demonstrated fitness need | Product/privacy contract | PROPOSED |
| Password | At least 15 scalars AND at most 72 UTF-8 bytes; no composition/truncation/transforms | Single-factor guidance + inspected provider ceiling | Provider credential endpoints; all-purpose coverage tests | PROPOSED; Unicode promise/strict purpose gate BLOCKED |
| Email syntax | ASCII dot-atom local; tested IDNA domain; no SMTPUTF8 local yet | Clear deliverable subset with honest unsupported cases | Provider-compatible trusted admission and parser tests | PROPOSED / UNVERIFIED |
| Email length | Transport address ≤254 octets; local ≤64; domain ≤253; labels ≤63 | Protocol-oriented bounds after IDNA | Trusted validation, not client length alone | PROPOSED / UNVERIFIED |
| Gmail plus aliases | Preserve identity; optional narrow consumer-Gmail abuse grouping | Reduce abuse without ownership confusion | Trusted risk budget only | PROPOSED; strict restriction BLOCKED |
| Gmail dot aliases | Same; no rules for Workspace/custom domains | Consumer delivery semantics are not universal identity | Versioned narrow risk policy | PROPOSED |
| Googlemail | No Auth rewrite; correlation waits for exact-rule proof | Avoid unsupported equivalence | Provider/source and hosted verification | UNVERIFIED / OWNER DECISION REQUIRED |
| Other provider aliases | Preserve exact semantics; no universal strip/remove rule | Tenant/provider variability and privacy | Provider canonical UUID; no inferred merge | PROPOSED |
| Disposable Email | Risk friction default; ambiguous allow-with-budgets; hard deny only narrow later approval | False positives, privacy and list churn | Covered trusted admission, audited list/appeals/rollback | PROPOSED / OWNER DECISION REQUIRED |
| OTP abuse limits | Keep historical values unapproved; select enforceable budgets | Native limits differ from desired challenge quotas | Provider-wide send/verify enforcement | PROPOSED; strict custom guarantees BLOCKED |

Owner must still decide Display Name policy, Username operational details and separately approved resource implementation, password envelope versus broader Unicode target, supported Email subset, abuse-only alias grouping, disposable treatment/source/appeal ownership, retention and actual quota/CAPTCHA controls. Username Option C optionality/ASCII grammar is already selected and must not be re-requested as undecided. Do not ask for reapproval of OTP-first UX, optional Signup, Supabase canonical identity or Guest/local ownership. Existing Google consent-only linking and initial-enrollment enforcement need their separate decisions/evidence.

<a id="security-acceptance"></a>

## 10 / Future security acceptance matrix

**All scenarios NOT_RUN / UNVERIFIED.** No Auth endpoints, users, credentials, hooks or native sessions were exercised. Separate deterministic source tests, isolated hosted-provider negative tests and real Android/iOS acceptance. A mocked test or static policy review is not enforcement evidence. Tests require later bounded authorization, synthetic data, exact app/Auth/config/list/Unicode versions, steps, expected/actual outcome, sanitized evidence and reviewer disposition. No production account probing is authorized.

| Scenario | Positive / boundary / adversarial cases | Required boundary and evidence |
| --- | --- | --- |
| Display Name | Absent; 1/64/65 graphemes; 256/257 scalars; 1024/1025 bytes; combining marks, emoji ZWJ, RTL text, illegal controls | Source normalization/segmentation; future writer bypass; Android/iOS rendering, screen reader/large text |
| Handle | Length 2/3/16/17; ASCII uppercase and outer U+0020 normalization; dot, leading/trailing/consecutive underscores, digit-first, internal spaces, emoji/confusables and reserved variants; competing claims and same-owner renames | Source validation; future approved writer/normalized uniqueness/all-path ownership and optimistic-concurrency tests; stale/owner-switched UI responses and typed-only suggestion recheck; no Signup/Guest requirement |
| Password boundaries | 14/15/64/65 scalars (65 ASCII accepted within the byte ceiling); 71/72/73 bytes; multibyte/emoji; pasted whitespace; malformed Unicode; two inputs sharing first 72 bytes | Source count/no transform; provider reject-without-truncation across enroll/change/recovery; old-account Login compatibility |
| Password usability | Passphrase, all-lowercase, manager generation/autofill, paste, reveal/conceal, interrupted form | Real Android/iOS keyboards, focus and screen readers; no secret in diagnostics or unexpected network requests |
| Password compromise | Known compromised whole string; safe long passphrase containing common word; checker outage | Isolated hosted plan/config and fail-open/closed behavior for every mutation; UI is not sufficient |
| Email length/syntax | Transport/local/label/domain limits ±1; total-bound interactions; punctuation; doubled dots, controls, URLs, quoted or Unicode local | Source and direct-provider parity; no silent input repair/truncation; generic unsupported error |
| IDN | Valid U-label/A-label round trip; disallowed/bidi/mixed-script confusables; expanded length overflow; malformed Punycode | Pinned source parser and provider behavior; safe display/ASCII domain UX; no ownership from lookalike |
| Gmail aliases | Base, plus, dots, Googlemail; two existing UUIDs; case; recovery and Google attachment | Hosted identity/collision behavior and abuse-key version; no merge/reassignment/rerouted challenge |
| Non-Gmail aliases | Workspace/custom dots; tenant plus disabled; Yahoo variants; iCloud relay; forwarding/shared inbox | Source counterexamples and hosted behavior where supported; never strip arbitrary alias syntax |
| Disposable lists | Exact/subdomain match boundaries; rotated/new domain; malicious update; outdated/failed source | Trusted covered admission; pinned integrity/version/rollback; no substring/shared-host overblock |
| False positives | Legitimate privacy provider, relay, custom domain, successful appeal and expired exception | Isolated admission policy and audited allowlist; no public Email/account disclosure; list failure degrades as selected |
| Enumeration | New/existing/unconfirmed/blocked address, rate-limit and recovery responses, timing/delivery differences | Isolated hosted bodies/status/timing/resend checks; no claim of mathematically identical timing |
| Send flooding | Parallel send/resend, project quota exhaustion, many IPs, one mailbox's aliases, shared NAT and new devices | Provider-wide authoritative counters; no UI/new-install bypass or attacker-induced permanent lockout |
| OTP replay/concurrency | Expired, reused, wrong-purpose code; parallel redemption; valid code after wrong attempts | Actual provider atomicity/counters and resulting sessions; deterministic stale-client response tests |
| Recovery abuse | Existing password/Google account, generic OTP then direct password update, recovery exception and session revoke | Existing AUTH-DOC-01C purpose/credential gates; no reset via Signup route or alias ownership shortcut |
| Direct endpoint bypass | Omit app/Backend; forge metadata, identity IDs and eligibility; alternate signup/OAuth/change Email/password endpoints | Isolated complete-mediation negative evidence; hooks/RLS apply only to their own operations |
| Future Backend migration | Old/new client, same UUID, direct provider calls, unknown outcome, denied proxy and rollback | Auth architecture compatibility contract; no dual mutation/weaker fallback, forced re-registration or silent local transfer |
| Guest independence | Offline Guest, cancel Signup, switch accounts, fail verification/appeal | Future approved local isolation/consent tests; Guest does not need network/CAPTCHA/account; no fitness cloud payload |

### Review risks that remain open

| Severity | Risk / disposition |
| --- | --- |
| HIGH | Alias-derived merges/recovery rerouting could permit takeover: explicitly prohibited; hosted collision/linking behavior remains unverified |
| HIGH | Client-only admission/quotas or an optional Backend leave direct-provider bypass: strict guarantees BLOCKED until coverage proven |
| HIGH | Generic OTP session may bypass initial-password eligibility or cross recovery purposes: existing blocker preserved, not solved by validation |
| HIGH | Provider automatic same-email linking may violate strict consent-only policy: existing BLOCKED / OWNER DECISION REQUIRED remains |
| MEDIUM | Unicode password promises conflict with inspected byte ceiling; no silent truncation or unapproved alternate password storage |
| MEDIUM | Disposable/alias correlation can harm legitimate/privacy users, leak PII or enable lockout denial: narrow scope, appeals, quotas and retention approval required |
| MEDIUM | Divergent client/provider parsers, Unicode versions and Login compatibility can lock users out: future source/hosted/native parity evidence required |

<a id="references-and-evidence-limits"></a>

## 11 / References and evidence limits

Official references inform proposals; they do not establish TNYX hosted settings. Verify current selected versions, feature availability and exact controls again before implementation. No reference imports another application's identity policy.

- [Supabase password security](https://supabase.com/docs/guides/auth/password-security): minimum/strength and leaked-password capabilities; provider-source review supplies the scalar-versus-byte constraint, not a deployed guarantee.
- [Supabase rate limits](https://supabase.com/docs/guides/auth/rate-limits), [Email OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) and [Before User Created](https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook): evaluate actual endpoint/lifecycle coverage.
- [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking): automatic attachment and manual consent are separate; owning architecture records the blocker.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html): password guidance is a reference, not a TNYX certification/compliance claim.
- [SMTP RFC 5321](https://www.rfc-editor.org/rfc/rfc5321), [SMTPUTF8 RFC 6531](https://www.rfc-editor.org/rfc/rfc6531), [Unicode grapheme segmentation](https://www.unicode.org/reports/tr29/) and [UTS46 IDNA](https://www.unicode.org/reports/tr46/): protocol/counting boundaries; the proposed supported subset is intentionally narrower than all mailbox grammar.
- [Gmail dots](https://support.google.com/mail/answer/7436150), [Gmail aliases and filtering](https://support.google.com/mail/answer/22370), [Exchange Online plus addressing](https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/plus-addressing-in-exchange-online) and [iCloud aliases](https://support.apple.com/guide/icloud/add-and-manage-email-aliases-mm6b1a490a/icloud): verify current service/tenant behavior; unknown alias rules remain unverified.

No implementation, hosted verification, dependency, infrastructure, credential, publication, merge or production activation is authorized by this policy candidate.
