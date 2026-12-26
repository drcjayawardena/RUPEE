# RUPEE mobile review

## Local mode and iPhone
Back up in User Settings before changing devices. Safari and a Home Screen installation may keep separate data. Share sends only the public app address.

Open User Settings → iPhone Shortcuts. Use a known bank sender and one relevant template per alert. The generated Find, Replace and Match fields are for Apple Shortcuts. Open only the output of Match Text. If it has no result, show a notification to check Messages. Never open the original message as a URL. Disable old URL Encode flows. The fragment may expose transaction details in browser history even though RUPEE removes it on receipt. An alert can be missed if the sender changes, the phone is locked, another alert interrupts review or the message does not match. Compare Activity with the statement and use Add transaction → Paste bank SMS for omissions. No automatic inbox access or background posting.

| Family | Recognition | Review |
| --- | --- | --- |
| Sampath and HNB | credited to, debited from | Confirm transfers separately |
| HNB ATM | Withdrawal, Txn Fee | Cash transfer plus fee |
| Central Finance | authorized | Choose direction and type |
| NSB | Credited to, Debited from | Confirm sender and amount |
| Seylan | was credited, was debited, card debit Txn | Account and card templates |
| BOC | ATM Cash Deposit, POS/ATM Transaction, CEFT Transfer Debit | Amount only. Enter date and type. Use the full paste for stronger duplicate checks |
| Other LKR or Rs | credited, received, deposited, debited, paid, spent, purchase | Beta. Requires date, time and explicit bank choice |

Public references include [CBSL](https://www.cbsl.gov.lk/en/node/2931), [Apple triggers](https://support.apple.com/guide/shortcuts/communication-triggers-apdd711f9dff/ios), [CashGuard examples](https://github.com/premathunga/CashGuard/blob/HEAD/app/src/test/java/com/cashguard/app/notification/BankMessageParserTest.kt) and [illustrative Salli patterns](https://github.com/prabhavalabs/salli-sms-classifier/blob/HEAD/assets/parser/bank_templates.json). Fixtures are synthetic. No bank certification. Icons bundled from Sampath Vishwa, HNB, CF, DFCC, NDB, NSB, People's Bank and Seylan websites. No bank lookup at runtime.

## Cloud rollout (disabled)
Use a dedicated Supabase project and a dedicated HTTPS origin before production. GitHub project pages under one hostname share storage. Run supabase/rupee.sql once. Enable email signups, rate limits and email OTP. Include {{ .Token }} in both signup confirmation and magic link email templates. Configure SMTP and allowed site URL. Set cloudURL and publishableKey in index.html only after validating access with two test users. Never commit admin keys. Verify anonymous reads and cross-user reads/writes fail, same-user writes succeed and concurrent writes reject stale revisions. Use a staging origin and sample data first. No production project is linked.

Sign in first on the device holding the ledger and approve initial upload. An existing account opens its own cloud ledger in memory. Changes save online with revision checks. Sign in again to refresh or after expiry. Local data remains independent and sign-out returns to it. No background merge or offline queue. Cloud data is accessible to the database operator. Review privacy, deletion, backups and retention before onboarding users.

## Checks
Run npm install --no-save jsdom in a disposable checkout with Node 24, then node tests/review.cjs. Cloud checks mock API responses. Validate Shortcuts separately on iOS.
