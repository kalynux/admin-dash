/**
 * Delegated refusals, keyed on `details.platformCode`.
 *
 * When wi-admin forwards a jovi-mall refusal it answers
 * `PLATFORM_OPERATION_REJECTED` at the platform's original status, and
 * `details.platformCode` is **the only handle on why**. jovi-mall's registry is
 * ~541 codes and wi-admin passes them through unmapped; only **seven** are
 * published on the admin surface. The rest of these were read from
 * `backend/jovi-mall` source across phases 6–11.
 *
 * ── Where this copy came from ─────────────────────────────────────────────────
 * Most sentences were written in the phase that built the screen and are moved
 * here verbatim, not rewritten. Several are load-bearing in ways that are not
 * obvious from the code name, and the notes below are the reason each survived
 * review:
 *
 * - `SHIPMENT_NO_ELIGIBLE_AGENTS` is a **partial success, not a refusal**. By
 *   the time it throws, the previous agent has been detached, the session
 *   deleted and capacity recomputed — the shipment is now unassigned. Copy that
 *   says "nothing happened" is the bug.
 * - `COD_DEPOSIT_*` copy is the dashboard's own. jovi-mall sends a
 *   `details.hint` written for the **agent's** dashboard ("hand it to your
 *   agency instead"); rendered to an administrator it addresses the wrong
 *   person about the wrong screen. The figures beside it are unambiguous, so
 *   these sentences use those. Do not "simplify" this into showing `hint`.
 * - `COD_DEPOSIT_WRONG_RECIPIENT` is a **403 no permission can fix** — only the
 *   party the cash was handed to may confirm, and `agency` is the normal route.
 *   The affordance is withheld up front; this copy is for the race.
 * - Agencies use a `DELIVERY_` prefix, so a branch on
 *   `AGENCY_VERIFICATION_CONFLICT` never fires.
 *
 * A code absent from this map is not a failure: `resolveErrorMessage` falls
 * through to jovi-mall's own sentence, which is English but specific, and warns
 * once in development naming the code to add.
 */

const platform = {
    // ─── Identity verification ────────────────────────────────────────────────
    /*
      ⚠ **An absence, not a fault, and the copy has to say so.** It means "no such
      party, **or** an account in a state that has no verification record" — and
      the second is the ordinary case, because most accounts never start one.
      Worded for the second.
    */
    KYC_SUBJECT_NOT_FOUND: 'This account has no verification record',

    // ─── Shipments ────────────────────────────────────────────────────────────
    SHIPMENT_STATUS_CONFLICT: 'The shipment moved while this was open',
    SHIPMENT_NOT_FOUND: 'The platform has no such shipment',
    SHIPMENT_REASSIGN_SAME_AGENT: 'That is the agent already carrying this shipment.',
    SHIPMENT_REASSIGN_REQUIRES_MANUAL_AGENT:
        'This shipment is past pickup, so the platform will not pick an agent for it. Choose one.',
    SHIPMENT_NOT_REASSIGNABLE:
        'No agent is bound to this shipment, so there is nothing to reassign from. Cancel it instead, or wait for the offer to be accepted.',
    SHIPMENT_REASSIGNMENT_NOT_ALLOWED: 'This shipment cannot be reassigned in its current state.',
    SHIPMENT_REASSIGNMENT_CONFLICT: 'The shipment moved while this was open',
    SHIPMENT_NO_ELIGIBLE_AGENTS: 'No replacement is available',
    SHIPMENT_REJECTION_NOT_ALLOWED: 'This shipment cannot be cancelled in its current state.',
    AGENT_NOT_ELIGIBLE_FOR_ASSIGNMENT: 'The platform will not dispatch to that agent right now.',

    // ─── Pushing a shipment: assign-agent, move-agency, forced reassign ──────
    /*
      Two groups (2026-10-02). The first five are refusals `force: true` cannot
      get past, so their copy names the remedy and never hints at "Push anyway".
      The rest are the eligibility and limit checks force DOES waive — each says
      what is wrong in plain words, because "Push anyway" sits right under it and
      the operator has to know what they are overriding.
    */
    AGENT_MEMBERSHIP_NOT_APPROVED:
        'This agent has no active contract with the shipment’s agency. That is required even when pushing.',
    SHIPMENT_ALREADY_HAS_AGENT: 'An agent already holds this shipment. Use Reassign instead.',
    SHIPMENT_ALREADY_HAS_PENDING_OFFER:
        'This shipment is already on offer to an agent. Wait for the answer, or let the offer expire.',
    SHIPMENT_NOT_OFFERABLE: 'This shipment cannot be offered to an agent at its current status.',
    DELIVERY_AGENCY_NOT_ACTIVE: 'That agency is not active.',
    COD_AGENCY_LIMIT_EXCEEDED:
        'This would take the agency over the cash on delivery it is allowed to hold.',
    CONTRACT_COVERAGE_REGION_NOT_COVERED:
        'The agent’s contract does not cover the region this shipment is going to.',
    AGENT_AT_CAPACITY: 'This agent is already carrying as many shipments as they can.',
    AGENT_TRACKING_NOT_ALLOWED: 'This agent has location tracking turned off.',
    AGENT_DEVICE_LOCATION_DISABLED: 'Location is switched off on this agent’s phone.',
    AGENT_DEVICE_STATE_UNKNOWN: 'The platform has not heard from this agent’s phone recently.',
    COD_ORDER_AMOUNT_EXCEEDS_LIMIT:
        'The cash to collect on this order is more than this agent may carry.',
    COD_AGENT_EXPOSURE_EXCEEDED:
        'This agent is already holding as much cash on delivery as they are allowed.',
    COD_AGENT_TRUST_TOO_LOW: 'This agent is not yet trusted to carry cash on delivery.',

    // ─── Orders and refunds ──────────────────────────────────────────────────
    ORDER_ALREADY_CANCELLED: 'This order is already cancelled.',
    ORDER_CANCEL_REQUIRES_REFUND:
        'This order has been paid. Refund it first, then cancel — the money and the fulfilment are two separate acts, deliberately.',
    ORDER_NOT_CANCELLABLE: 'The platform refuses to cancel this order in its current state.',
    ORDER_DISPUTE_NOT_ACTIVE:
        'This order has no open dispute to resolve. Another administrator may have resolved it already.',
    ORDER_WRONG_TYPE: 'A digital order has nothing to dispatch.',
    ORDER_PAYMENT_REQUIRED:
        'The platform dispatches an unpaid order only when it is cash on delivery.',
    ORDER_DISPUTE_HOLD: 'This order is frozen by a payment dispute. Resolve the dispute first.',
    REFUND_POLICY_OVERRIDE_REQUIRED:
        'This refund crosses the vendor’s policy. Override it deliberately, or decline.',
    REFUND_AMOUNT_EXCEEDS_MAX:
        'That is more than is left to refund. This is a money invariant — no override waives it.',
    REFUND_ORDER_IS_COD:
        'This is a cash-on-delivery order. The money never went through a gateway, so there is nothing here to reverse.',
    REFUND_ORDER_NOT_PAID: 'This order was never paid, so there is nothing to refund.',
    REFUND_GATEWAY_NOT_SUPPORTED:
        'This order’s payment gateway has no refund API. That is an expected outcome, not a fault — only Stripe implements one today.',
    REFUND_GATEWAY_FAILED:
        'The payment gateway refused the refund. Nothing was taken from the vendor; check the gateway before retrying.',
    REFUND_ALREADY_FULLY_REFUNDED: 'This order has already been fully refunded.',

    // ─── Cash on delivery ────────────────────────────────────────────────────
    COD_DEPOSIT_INVALID_AMOUNT: 'The platform refused the amount',
    COD_DEPOSIT_EXCEEDS_BALANCE: 'That is more cash than the agent is holding',
    COD_DEPOSIT_AGENCY_ALREADY_SETTLED: 'The platform is no longer owed this',
    COD_DEPOSIT_WRONG_RECIPIENT:
        'This cash was handed to the agency, so only the agency can confirm it. No permission changes that.',
    COD_DEPOSIT_ALREADY_RESOLVED: 'This deposit has already been settled.',
    COD_REMITTANCE_ALREADY_RESOLVED: 'This remittance has already been settled.',
    COD_DISCREPANCY_ALREADY_RESOLVED: 'This discrepancy has already been resolved.',
    CONTRACT_SETTLEMENT_EXCEEDS_OUTSTANDING: 'This agency is not owed that much',

    // ─── Agents and contracts ────────────────────────────────────────────────
    AGENT_NOT_FOUND: 'The platform has no such agent.',
    // Since 2026-09-27 this gates cash on delivery only — on a reassign it means
    // a COD shipment; a prepaid one is never refused for it.
    AGENT_KYC_NOT_VERIFIED: 'This agent isn’t verified and can’t carry cash on delivery.',
    AGENT_PLATFORM_BANNED: 'This agent is banned platform-wide.',
    // Raised by the pin AND by the release since 2026-09-21 — a release is refused
    // when the plan's value is below what the contracts hold — so the sentence
    // names the resulting pool rather than "that figure".
    AGENT_COD_THRESHOLD_BELOW_ALLOCATED:
        'The COD pool would fall below what this agent’s contracts already hold. Lower the contract slices first.',
    AGENT_COD_THRESHOLD_OUT_OF_BOUNDS: 'The platform refused that figure as out of bounds.',
    AGENT_COD_POOL_CONFLICT:
        'The agent’s COD pool changed while this was being saved. Reload it and try again — nothing was changed.',
    AGENT_MEMBERSHIP_ALREADY_EXISTS: 'This agent already holds a contract with that agency.',
    AGENT_MEMBERSHIP_NOT_FOUND: 'These two are not working together',
    CONTRACT_NOT_FOUND: 'The platform has no such contract.',
    CONTRACT_INVALID_TRANSITION: 'The contract cannot move to that state from where it is.',
    // The three administrative interventions are chosen to be ones the agency
    // holds unilaterally, so this is a platform-side guard rather than something
    // an operator can talk their way past — it is not a missing permission.
    //
    // ⚠ Kept for the record, and unreachable: this one is forwarded at 403, and
    // the `authorization` allowlist drops `platformCode`. Nothing can key on
    // it — the dialogs branch on the status and render the server's sentence.
    CONTRACT_TRANSITION_NOT_PERMITTED:
        'The platform does not allow this party to make that change, whatever permission you hold here.',
    // ⚠ `CONTRACT_STATUS_REQUEST_…`. The shorter `CONTRACT_REQUEST_…` was a
    // name this dashboard invented; jovi-mall has never declared it.
    CONTRACT_STATUS_REQUEST_ALREADY_PENDING:
        'A request is already open on this contract. It has to be answered before another can be raised.',
    CONTRACT_HAS_OUTSTANDING_COD:
        'The agent still owes this agency cash. It has to be settled before they can be moved.',
    CONTRACT_HAS_UNPAID_EARNINGS:
        'This agency still owes the agent earnings. They have to be paid before the agent can be moved.',

    // ─── Agencies ────────────────────────────────────────────────────────────
    DELIVERY_AGENCY_NOT_FOUND: 'The platform has no such delivery agency.',
    // Renamed from `DELIVERY_AGENCY_STATUS_CONFLICT` on 2026-09-15 (BR-026 § 3) — the
    // compare-and-set moved off `status` onto the verdict, so the old name named the
    // wrong field. It now refuses only a repeat of the SAME verdict, so this sentence
    // must not say "changed this agency": nothing changed, and the remedy is to re-read
    // the verdict rather than to look for a deactivation.
    DELIVERY_AGENCY_VERIFICATION_CONFLICT:
        'Another administrator has already recorded this verdict.',

    // ─── Vendors ─────────────────────────────────────────────────────────────
    VENDOR_NOT_FOUND: 'The platform has no such vendor.',
    VENDOR_STATUS_CONFLICT: 'Another administrator changed this vendor first.',
    VENDOR_KYC_STATUS_CONFLICT: 'Another administrator decided it first.',
    VENDOR_PRODUCT_NOT_SUSPENDABLE: 'It is no longer on sale.',
    VENDOR_PRODUCT_NOT_OVERSIGHT_SUSPENDED:
        'This product was not taken down by an administrator, so restoring it here would overrule the vendor’s own decision.',
    VENDOR_PRODUCT_UNSUSPEND_BLOCKED: 'Something still blocks putting this product back on sale.',
    CATALOG_PRODUCT_NOT_FOUND: 'The platform has no such product.',

    // ─── Ticket followers (2026-10-10) ────────────────────────────────────────
    /*
      Add: the id matches no platform user. The dialog picks from a search, so
      this is the pasted-id path or an account removed in between.
    */
    USER_NOT_FOUND: 'No user has this id.',
    /*
      Add: the user exists and does not hold the role sent. The dialog names the
      role and lists `details.roles` when they arrive; this is the fallback.
    */
    TICKET_FOLLOWER_ROLE_MISMATCH: 'This user does not hold that role.',
    /*
      jovi-mall's general ticket refusal. On a follower removal it means the
      creator, the current assignee or an administrator, and the panel says so
      in its own words — ⚠ a forwarded 403 drops `platformCode`, so this
      sentence is for the day it travels and for the other ticket writes.
    */
    TICKET_ACCESS_DENIED: 'The platform does not allow this on that ticket.',

    // ─── Users ───────────────────────────────────────────────────────────────
    USER_STATUS_CONFLICT: 'Another administrator changed this account first.',
    USER_CONTACT_REQUIRED: 'An account must keep at least one login identifier',
    AUTH_EMAIL_TAKEN: 'That email already belongs to another account',
    AUTH_PHONE_TAKEN: 'That phone number already belongs to another account',
    /*
      The account exists and has no customer profile. Two flows reach it — the
      bot-memory reset and the COD restriction (2026-10-10) — and both hide
      their control on such accounts, so this is for the race. An absence, not
      a fault. Each dialog says it in its own words; this is the sentence for
      anywhere that does not, so it names neither.
    */
    AUTH_PROFILE_NOT_FOUND:
        'This account has no customer profile, so there is nothing here to act on.',
    /*
      The COD restriction's compare-and-set (2026-10-10): the account is already
      in the state asked for. The dialog re-reads and shows what is stored
      rather than rendering this; it is the fallback.
    */
    COD_RESTRICTION_UNCHANGED:
        'Cash on delivery is already in that state — another administrator may have changed it first. Reload to see what is recorded.',

    // ─── Role closure (jovi-mall ADR-A10) ─────────────────────────────────────
    /*
      Say "close", never "delete" (ADR-A02 D-2). The request dialog renders
      `details.blockers` itself; these are the floor for any other path.
    */
    ROLE_CLOSURE_BLOCKED:
        'This role cannot be closed yet — live work or money is still attached to it. Nothing was sent.',
    ROLE_CLOSURE_ALREADY_PENDING:
        'A closure request for this role is already waiting for the user’s answer.',
    ROLE_CLOSURE_ROLE_NOT_HELD: 'This user does not hold that role.',
    ROLE_CLOSED: 'That role is already closed. Closing a role cannot be undone.',
    ROLE_CLOSURE_REQUEST_NOT_FOUND:
        'Nothing is waiting to withdraw — the user may have answered first.',

    // ─── The shared product-category list (2026-10-04) ────────────────────────
    /*
      The Categories screen turns the first two into a merge offer and never
      shows these sentences there; they are the floor for any other path.
    */
    CATEGORY_NAME_TAKEN: 'Another category already has that name. Merge into it instead.',
    CATEGORY_IN_USE: 'Products still use this category, so it cannot be deleted. Merge it instead.',
    CATEGORY_MERGE_INVALID: 'Choose a different category that still exists.',
    CATEGORY_NAME_INVALID: 'Use 2–60 characters, with at least one letter or digit.',
    CATEGORY_NOT_FOUND: 'This category was just changed by someone else. Refresh the list.',

    // ─── Review moderation (2026-10-05) ───────────────────────────────────────
    /*
      The Reviews screen reloads the row on the first and removes it on the
      second, with its own toast; these are the floor for any other path.
    */
    REVIEW_STATUS_CONFLICT: 'Someone else already changed this review. Refresh to see where it is now.',
    REVIEW_NOT_FOUND: 'This review was already deleted.',

    // ─── An administrator's own phone (WhatsApp OTP) ──────────────────────────
    /*
      ✅ **All six arrive now.** Two of them could not until 2026-09-15: wi-admin's
      `projectDetails` ran a `rate_limit` refusal through an allowlist of
      `retryAfterSeconds`/`limit`/`windowSeconds` with `platformCode` left off, so
      both 429s (`RESEND_TOO_SOON`, `TOO_MANY_ATTEMPTS`) reached us as a bare
      `PLATFORM_OPERATION_REJECTED` with nothing to key on, and these two keys
      were dead copy kept for the day the allowlist widened. **BR-025 § 2 widened
      it** (`detail-policy.ts:68`), and it is every delegated 429 on the service,
      not just this flow.

      ⚠ **The keys earn their difference now, so keep the two sentences opposite.**
      The cooldown leaves the code in the operator's hand working; the spent
      attempt limit has **destroyed** it. Before the fix both rendered as the
      category line plus a retry line — a fair landing for the first and a wrong
      one for the second, which is the argument that carried the change.

      `DELIVERY_FAILED` always arrived: it is a 502, and the 5xx branch of the same
      function keeps `platformCode` on purpose. ⚠ Its *message* is replaced with a
      registry default, so this sentence must carry the explanation itself — do not
      write "the message below says which".
    */
    PHONE_VERIFICATION_NO_TARGET:
        'There is no phone number on your account to send a code to. Save one first.',
    PHONE_VERIFICATION_CODE_INVALID: 'That code is not right. Check the digits and try again.',
    /* Deliberately distinct from INVALID: the remedy is a new code, not a retype. */
    PHONE_VERIFICATION_CODE_EXPIRED:
        'That code has expired, or there is none in flight. Send a new one.',
    PHONE_VERIFICATION_TOO_MANY_ATTEMPTS:
        'Too many wrong codes. That one has been destroyed — send a new one.',
    PHONE_VERIFICATION_RESEND_TOO_SOON:
        'A code was just sent. Wait a moment before asking for another.',
    /*
      ⚠ **This sentence used to name the ordinary cause and must not any more.**
      It read "this usually means nobody has messaged the platform from that number
      in the last 24 hours", which was true while the deployment had no approved
      AUTHENTICATION template: every administrator was outside WhatsApp's window and
      every send failed. Both faults closed on 2026-09-15 — the template was approved
      in `en` and `fr`, and the window is now recorded on every inbound message — so
      a failure here is the edge case it reads as, and telling somebody their own
      silence caused it would send them chasing a remedy they do not need.

      ⛔ **And never add "message the platform on WhatsApp first" as a remedy.**
      Until 2026-09-21 that advice was actively harmful — a window-key mismatch in
      jovi-mall made texting the bot the one thing that guaranteed this failure —
      and `phone-verification.md` now says to remove it from every frontend. By the
      time this code arrives every route has been tried; retry, then report it.
    */
    PHONE_VERIFICATION_DELIVERY_FAILED:
        'WhatsApp would not deliver the code. Nothing is wrong with your number — try again in a moment.',

    // ─── Credential recovery ─────────────────────────────────────────────────
    // ⚠ `USER_CREDENTIAL_LINK_THROTTLED` **became reachable on 2026-09-15** and
    // is still not worth branching on. `rate_limit`'s allowlist gained
    // `platformCode` (BR-025 § 2) but not `scope`, and `scope` — `party` versus
    // `administrator` — is the whole distinction: *this person has been sent too
    // many* versus *you have sent too many*, two different remedies.
    // `SendCredentialLinkDialog` therefore still matches the status and renders
    // jovi-mall's own sentence, which is the only thing that says which. This
    // copy says nothing about that on purpose, and nothing should be added: it
    // cannot know. ⚠ `errors.md`'s row still claims both keys are dropped;
    // `detail-policy.ts:68` says otherwise and source wins.
    USER_CHANNEL_UNAVAILABLE:
        'This person has no address on that channel. Telegram only works once they have connected the bot themselves.',
    USER_CREDENTIAL_LINK_THROTTLED: 'Too many recovery links have been sent recently.',
    USER_LOGIN_LINK_ROLE_UNSUPPORTED:
        'Sign-in links are for customers only. Vendors, agencies and agents reach money and other people’s data, so send a password-reset link instead.',
    // Distinct from MESSAGING_DELIVERY_FAILED next door on purpose: this one is
    // 'there is nobody to send to' and retrying will not help, while that one is
    // 'try again'. The legacy handler flattened both into one 400.
    MESSAGING_CONNECTION_NOT_FOUND:
        'They have not connected Telegram, so there is no chat to send to. Only accounts that ran /connect with the bot can be messaged.',
    MESSAGING_DELIVERY_FAILED:
        'The channel accepted the request and did not deliver it. Nothing was sent — try another channel.',
    // jovi-mall raises this at 409 here, where its own login path uses 403. The
    // account has to be reinstated before there is anything to send them into.
    AUTH_ACCOUNT_SUSPENDED: 'This account is suspended, so there is nothing to send them back into.',

    // ─── Billing ─────────────────────────────────────────────────────────────
    BILLING_PLAN_CODE_EXISTS: 'That code is already taken by another tier',
    BILLING_PLAN_NOT_FOUND:
        'The platform cannot find this plan. It has most likely been archived — an archived tier cannot be assigned, though its existing subscribers keep running on it.',
    BILLING_PLAN_INACTIVE: 'This plan is not purchasable.',
    BILLING_PLAN_ROLE_MISMATCH: 'This plan is for a different kind of owner.',
    BILLING_PENDING_PLAN_EXISTS:
        'This owner already has a term waiting to start, because their current one has not lapsed yet. Wait for it to activate, or cancel it on the platform first.',

    // ─── Money ───────────────────────────────────────────────────────────────
    EARNINGS_PAYOUT_REQUEST_NOT_PENDING: 'This payout is no longer pending.',

    /*
      ── The gateway-transfer refusals, ADR-024 ──────────────────────────────

      ⚠ **These are the fallback, not the primary rendering.** `SendPayoutDialog`
      branches on each of these codes and draws a notice with the right
      affordances — a retry where one is safe, a route to the manual path where
      it is not — because the difference between them is *what to do next*, which
      a sentence alone cannot carry. What is here is what reaches a toast or a
      generic form error if one of them ever surfaces somewhere else.

      ⛔ **Every sentence below has to survive being read on its own.** The two
      that must never imply the money came back are `TRANSFER_FAILED` and the
      `failed` status it produces: a failed transfer has returned nothing.
    */

    /** `409`. ⛔ Never offer a retry beside this one — sending again risks a second transfer. */
    /** `409` on resolve-unknown — a callback or the sweep settled it first. Nothing was written twice. */
    EARNINGS_PAYOUT_NOT_PROCESSING:
        'This payout was settled while you were looking — a late confirmation or the reconciliation sweep got there first. Reload to see what happened.',

    EARNINGS_PAYOUT_TRANSFER_IN_FLIGHT:
        'A transfer is already in progress for this payout. Reload to see where it got to — it cannot be sent again, or rejected, until the provider confirms.',

    /*
      ⚠ **One code, two situations, and this sentence has to cover both.** At
      `422` it is the destination (a bank or card the gateway cannot reach); at
      `503` it is the deployment (automatic payouts switched off). The dialog
      separates them on the status; this fallback names the remedy they share,
      which is the manual path.
    */
    EARNINGS_PAYOUT_GATEWAY_UNSUPPORTED:
        'This payout cannot be sent automatically. Move the money yourself and record it with Mark paid.',

    /*
      ⚠ **"Still held" is the load-bearing half.** The gateway refused the
      transfer and nothing was returned to the owner — the request is still open
      and still needs a retry or a rejection.
    */
    EARNINGS_PAYOUT_TRANSFER_FAILED:
        'The gateway refused this transfer. The funds are still held — nothing has been returned to the owner. Retry it, or reject the request to release the money back to them.',

    /** `409` on the send path — the same fact `EARNINGS_PAYOUT_REQUEST_NOT_PENDING` reports on the others. */
    EARNINGS_PAYOUT_NOT_SENDABLE: 'This payout has already been resolved.',

    /*
      `409`. A request carries one endorsement, and losing this race costs
      nothing — hence "already", not "cannot".
    */
    EARNINGS_PAYOUT_ALREADY_TRIAGED:
        'Somebody has already reviewed this request. Reload to see their endorsement.',

    // ─── Files ───────────────────────────────────────────────────────────────
    /**
     * `POST /files/upload`, arrived with BR-015 on 2026-08-26.
     *
     * ⚠ **The only one of the four upload constraints wi-admin cannot check.**
     * It never parses the body, so max files, field name and the accepted MIME
     * list are enforced by jovi-mall's pipeline and arrive here as a delegated
     * refusal. `details.violations[]` names the offending file, which the upload
     * panel renders — this sentence is the frame around that list, so it says
     * what to do rather than repeating what was wrong.
     */
    UPLOAD_POLICY_VIOLATION: 'The platform would not accept one of these files.',

    // ─── Account statements ──────────────────────────────────────────────────
    /**
     * `POST /accounts/:ownerType/:ownerId/statements` with `delivery: "email"`,
     * 2026-09-27. Both are 409s from jovi-mall's mail relay, and both have the
     * same remedy: download the file instead. The dashboard cannot choose the
     * recipient — jovi-mall sends only to the registered, verified address — so
     * neither sentence offers to type one in.
     */
    STATEMENT_RECIPIENT_MISSING:
        'This account has no email address on file, so nothing was sent. Download the statement instead.',
    STATEMENT_RECIPIENT_UNVERIFIED:
        'This account’s email address is not verified yet, so nothing was sent. Download the statement instead.',

    // ─── Payment routing ─────────────────────────────────────────────────────
    /**
     * `PUT /dev-tools/payments`, 2026-09-30 (jovi-mall ADR-A08). The Payments
     * screen renders both itself — it reloads on the conflict and lists
     * `details.errors[]` on the invalid one — so these are the floor for any
     * other path, and neither promises a retry: the conflict needs a human to
     * look again, and the invalid one needs a different choice.
     */
    PAYMENT_SETTINGS_VERSION_CONFLICT:
        'Someone else changed payment routing first. Nothing was saved — reload, look at what they did, and decide again.',
    PAYMENT_SETTINGS_INVALID:
        'Those payment settings break a routing rule, so nothing was saved.',

    // ─── Delivery-fee refunds (jovi-mall ADR-A11, 2026-10-04) ────────────────
    /*
      All three refuse a settle, at 409. The dialog branches on each and says
      what to do next; this copy is the floor for anywhere else they surface.
    */
    DELIVERY_FEE_REFUND_NOT_SETTLEABLE:
        'This refund is no longer owed — it was settled already, or another administrator got there first. Reload to see it.',
    DELIVERY_FEE_REFUND_ALREADY_COVERED:
        'A refund of the whole order already returned this money. Paying it again would pay the customer twice — settle it as covered by the order refund instead.',
    DELIVERY_FEE_REFUND_NOT_COVERED:
        'Nothing else has returned this money, so it is still owed. Send it to the customer, then record how you paid.',

    // ─── Earnings pauses (2026-10-05) ────────────────────────────────────────
    /*
      The pause and resume dialogs branch on the two 409s and replace the form
      with a reload; this copy is the floor anywhere else they surface.
    */
    EARNINGS_ALREADY_PAUSED:
        'This payout is already paused — by another administrator or by the platform. Their reason is kept; reload to see it.',
    EARNINGS_NOT_PAUSED:
        'This payout is not paused any more — someone resumed it first. Nothing changed twice; reload to see who.',
    EARNINGS_PAUSE_TARGET_NOT_FOUND:
        'The platform has no order or booking with this id, so there is nothing to pause or resume.',

    // ─── The refund queue (2026-10-05) ───────────────────────────────────────
    /*
      jovi-mall's own verdicts on `/refunds`. ⚠ Three more names —
      `REFUND_REQUEST_STATUS_CONFLICT`, `REFUND_SECOND_APPROVER_REQUIRED`,
      `REFUND_USE_REFUND_QUEUE` — are wi-admin registry codes too, with the same
      meaning; they carry `errors.codes` copy only, and arriving here they fall
      through to jovi-mall's own sentence.
    */
    REFUND_ALREADY_OPEN:
        'A refund request is already open for this. Open it from the refund queue instead of raising another.',
    REFUND_NO_DESTINATION:
        'There is no number to send this refund to. Type the customer’s number, with a picture of their message giving it.',
    REFUND_PAYOUT_UNAVAILABLE:
        'Automatic refund transfers are switched off right now. Settle it outside the platform, or try again later.',
    REFUND_INSUFFICIENT_GATEWAY_BALANCE:
        'The payout account is short of funds for this transfer. Nothing was sent — retry once it is topped up, or settle it outside the platform.',
    REFUND_DESTINATION_PROOF_REQUIRED:
        'The picture of the customer’s message is missing or no longer stored. Upload it again.',
    REFUND_EXTERNAL_PROOF_REQUIRED:
        'The proof of payment is missing or no longer stored. Upload it again.',
    REFUND_REQUEST_NOT_FOUND: 'This refund request no longer exists. Reload the queue.',
    REFUND_NOT_ELIGIBLE:
        'This cannot be refunded that way. A plan purchase or a credit top-up is refunded in full only.',
    EARNINGS_CLAWBACK_NOTHING_OWED: 'This owner owes nothing any more — later earnings repaid the debt.',
    // Delivery at fault and damage claims (2026-10-22).
    REFUND_DELIVERY_FAULT_INVALID:
        'One of the parcels named as delivered at fault is not on this order. Untick it and try again.',
    // A partial order's returned parcel (2026-11-01).
    REFUND_PARTIAL_RETURN_FAULT_REQUIRED:
        'Say whose fault this returned parcel is before approving or settling its refund.',
    REFUND_PARTIAL_RETURN_NOT_APPLICABLE:
        'This refund is not a returned parcel still waiting for approval. Reload it to see where it is now.',
    AGENCY_CLAIM_OUTSIDE_WINDOW:
        'The problem was raised after the agency’s damage-claim window closed, so it cannot be charged.',
    AGENCY_CLAIM_EXCEEDS_CAP:
        'That is more than the agency’s terms allow per damaged item. Lower the amount.',
    AGENCY_CLAIM_EXISTS: 'This parcel already has a damage claim. Only one is allowed per parcel.',
    AGENCY_CLAIM_NOT_ELIGIBLE:
        'This parcel cannot carry a damage claim — it was not delivered, has no agency, or the agency set no per-item limit.',
    AGENCY_CLAIM_NOT_FOUND: 'This damage claim no longer exists.',

    // ─── Service bookings (2026-10-27) ───────────────────────────────────────
    /*
      The seven booking writes, `bookings.md` § The writes. The dialogs close and
      re-read on the "it moved" ones (`BOOKING_STALE_REFUSALS`); this copy is
      what they and anything else show.
    */
    BOOKING_NOT_FOUND: 'The platform has no such booking any more. It was deleted while this was open.',
    BOOKING_ALREADY_CANCELLED: 'This booking is already cancelled. Reload to see who cancelled it.',
    BOOKING_TERMINAL_STATE:
        'This booking is completed, so it cannot be cancelled. Refund it through the refund queue, which also takes the shop’s earnings back.',
    BOOKING_SESSION_EMPTY: 'No other booking in this class is still on, so there is nothing to cancel.',
    BOOKING_ADMIN_COMPLETE_UNPAID:
        'This booking is not fully paid, so it cannot be completed. Record the cash payment first if one is due, or leave completion to the shop. A price difference is paid by the customer or recorded by the shop.',
    BOOKING_NOT_STARTED: 'The appointment has not started yet, so it cannot be completed.',
    BOOKING_INVALID_STATUS_TRANSITION:
        'The booking is no longer in a state that can be completed. Reload to see where it is now.',
    BOOKING_ALREADY_PAID: 'This booking is already paid. Nothing was recorded twice.',
    BOOKING_PAYMENT_NOT_REQUIRED: 'This booking does not require payment, so there is no cash to record.',
    BOOKING_INVALID_PAYMENT_METHOD:
        'This booking was paid another way, not in cash, so a cash payment cannot be recorded for it.',
    BOOKING_PAYMENT_NOT_PENDING:
        'The payment is not waiting on the provider any more, so there is nothing to re-check. Reload to see where it is.',
    BOOKING_PAYMENT_STATE_MISMATCH:
        'The provider says the payment succeeded but the booking still reads in progress. This needs an engineer — report it with the request ID.',
    BOOKING_PROPOSAL_NOT_FOUND:
        'There is no open proposal of a new time any more — it was answered, withdrawn or expired.',
    BOOKING_REMINDER_NOT_APPLICABLE:
        'A reminder is only sent for a confirmed booking that has not started yet.',

    // ─── The referral program (2026-11-02) ───────────────────────────────────
    /*
      The dialogs close and re-read on the first two; this copy is what anything else
      shows. jovi-mall's own sentences for the rest of its `REFERRAL_*` codes address
      the partner, and an administrator never receives them.
    */
    REFERRAL_PARTNER_STATUS_CONFLICT:
        'This partner’s status changed while this was open, so that decision no longer applies. Reload to see where they are now.',
    REFERRAL_BALANCE_NOT_FROZEN:
        'There is no frozen balance to release: the partner is active, or it was already released.',
    REFERRAL_PARTNER_NOT_FOUND: 'The platform has no such referral partner.',
    ACCOUNT_CLOSURE_REFERRAL_BALANCE:
        'This account’s referral wallet still holds or owes money, so the account cannot be closed yet.',

    // ─── Service listings (2026-11-07) ───────────────────────────────────────
    /*
      The dialogs close and re-read on the conflicts; this copy is what anything else
      shows. The customer-facing `LISTING_*` codes (unreachable, daily limit, …) are
      never answered to an administrator.
    */
    LISTING_NOT_FOUND: 'The platform has no such listing any more.',
    LISTING_STATUS_CONFLICT:
        'This listing changed while this was open — someone else may have decided first. Reload to see where it is now.',
    LISTING_REVEAL_NOT_FOUND: 'The platform has no such contact unlock.',
    LISTING_REVEAL_ALREADY_REFUNDED: 'This unlock was already refunded. A refund is made once per unlock.',
    LISTING_REVEAL_BLOCK_EXISTS: 'This customer is already blocked on this listing.',
    LISTING_REVEAL_BLOCK_NOT_FOUND: 'This customer is not blocked on this listing, so there is nothing to lift.',

    // ─── Team accounts (2026-11-30 upstream, built 2026-12-22) ───────────────
    /*
      `/team-members/:memberId/*`. The dialog re-reads the business on the status
      conflict; this is the sentence anything else shows. ⚠ On a reinstate the
      conflict usually means the suspension is the OWNER's or the PLAN's, which an
      administrator may not lift — so the copy names that as well as a race.
    */
    TEAM_MEMBER_STATUS_CONFLICT:
        'This staff member is no longer in a state this action applies to — someone changed them while this was open, or their suspension is the owner’s or the plan’s, which an administrator cannot lift.',
    TEAM_SEAT_LIMIT_REACHED:
        'The business is at its plan’s staff limit, so this person cannot come back until a seat frees up or the plan allows more.',
    TEAM_MEMBER_NOT_FOUND: 'The platform has no such staff member any more.',
};

export default platform;
