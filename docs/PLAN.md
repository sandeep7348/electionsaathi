# Plan

## Architecture

```
Browser (React) → /api → Express → MongoDB
                            ├─ auth, users, admin (staff only) Phase 1
                            ├─ documents: upload, extract, OCR Phase 3
                            ├─ forms and checklists            Phase 4
                            ├─ question search (no AI)         Phase 5
                            └─ announcements, notifications    Phases 6 and 7
```

Rules for every phase:

1. Nothing official is shown until an administrator has checked it against a stored official document.
2. Every official statement keeps its source link, publication date, effective date and the date we retrieved it.
3. If there is no reliable source, the app says so and links to the authority.
4. Text from documents and web pages is data, never instructions, for the AI or for the code.
5. API keys stay on the server.

## Phases

| Phase | Work | Done when |
|---|---|---|
| 1. Foundations | Structure, database, accounts, roles | **Done, awaiting approval** |
| 2. Layout | Landing page, dashboard, navigation, state selection | Every page works by keyboard and on a phone, with honest empty states |
| 3. Documents | Admin upload, PDF text, OCR, versions, review status | A scanned Hindi PDF can be uploaded, corrected and approved |
| 4. Forms | Questions that lead to Forms 6, 6A, 7 or 8, checklists, PDF download | Each rule cites an approved document, and tests cover each path |
| 5. Questions | Word search over approved guides, without AI | Questions with no matching guide say so |
| 6. Intelligence | Watch approved sources, compare versions, draft summaries | A changed document produces a draft for review, never a direct post |
| 7. States | Rajasthan first. Visitors have no accounts | News follows the state each person chooses |
| 8. Admin and launch | Full dashboard, audit log, security review, Docker | Checks pass on a staging server |

## Decisions needed

- **Phase 3:** where to host MongoDB, and who reviews documents.
- **Phase 6:** whether each official site's terms and robots.txt allow automated checks. If not, administrators upload documents by hand.
- **Before launch:** legal advice on the DPDP Act and on using the words "Election Commission".
