# Security Policy

## Reporting a Vulnerability

Please report security issues privately by opening a GitHub security advisory
for this repository, or by contacting the repository owner directly if advisories
are not enabled.

Include:

- A clear description of the issue and affected tool.
- Steps to reproduce.
- The browser and deployment environment you tested.
- Whether user data, browser storage, or exported files are affected.

Please do not publish exploit details until there is a fix or a reasonable
coordination window has passed.

## Data Handling

UtilSmash is designed to run locally in the browser. Tools may read files you
select and may store drafts, histories, snippets, collections, and environments
in localStorage or IndexedDB for the current browser profile. This storage is
not a vault: avoid entering production secrets, private keys, customer data, or
2FA seeds unless you are comfortable keeping that data in the browser profile.

API Workbench pre-scripts use a constrained parser instead of arbitrary
JavaScript evaluation. Imported collections and HAR files can still contain
auth headers, cookies, request bodies, or sample data, so review them before
running or sharing them.
