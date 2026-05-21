# localStorage for document persistence

Documents (PDF file + annotation JSON) are persisted entirely in the browser via localStorage, with no server-side storage. The app is a pure static SPA. A 5MB browser limit applies — users are warned if their PDF exceeds it. This was chosen deliberately over a backend because all other requirements (anonymous sessions, single document at a time, no auth) pointed to a fully client-side tool. Adding a backend would buy persistence reliability at the cost of a server, a database, auth, and deployment complexity — none of which serve the current scope.

## Consequences

- Documents are lost if the user clears their browser storage
- PDFs larger than ~5MB cannot be saved
- The app deploys as a static bundle to any CDN with zero infrastructure
