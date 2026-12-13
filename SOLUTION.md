# Solution: Marketly debug exercise (React)

Every fix is marked `// FIX (ticket N)` in the code. Diff against the candidate version: `git diff debug-react debug-react-solution -- src`.

| # | Ticket | Root cause | Network tab | Debugger | Fix |
|---|---|---|---|---|---|
| 1 | Search for `lamp` shows headphones | **Race.** The effect in `CatalogPage.tsx` fetches on every query change and always calls `setProducts`. The API is slower for short queries (`l` 2.4 s … `lamp` 0.6 s), so `l` arrives last. | Filter `products`: 4–5 requests; the waterfall shows `q=l` finishing last. Its response says `"query": "l"`. | Breakpoint in the `.then` in `CatalogPage.tsx`: it runs 4–5 times; on the last call `query` (from the closure) is `'l'` while the input shows `lamp`. | `AbortController` in the effect cleanup (or an `ignore` flag). Earlier requests show as `(canceled)`. |
| 2 | One click, cart shows 2 | **Listener added twice.** `CartProvider` adds a `cart:add` listener in `useEffect` with no cleanup. StrictMode (dev) runs effects mount → unmount → mount, so there are two listeners. | Two `POST /api/cart/items` per click. The **Initiator** stacks both go through `dispatchEvent` → `onAdd`. | Breakpoint in `onAdd` is hit **twice** per click. In the Console, `getEventListeners(window)['cart:add'].length` is `2`. | `return () => window.removeEventListener('cart:add', onAdd)`. Even better: drop the global event and use context. |
| 3 | Address: "check the fields" | **Body sent as text/plain.** `fetch` with a string body and no `Content-Type` sends `text/plain;charset=UTF-8`. Express only parses `application/json`, so the body is empty → 400. | `PUT /api/address` → **400** `"street, city and zip are required"`. The **Payload** looks correct. The clue is in **Request Headers**: `Content-Type: text/plain`. Compare with `POST /api/cart/items`, which sets the header. | Breakpoint in `save()`: `address` is fine. The catch-all shows the same message for every failure. | Add `headers: { 'Content-Type': 'application/json' }`. |
| 4 | "No reviews yet" everywhere | **Token missing on one request.** `apiFetch` only adds the token if `url.startsWith('/api/')`. Reviews use a full URL (`http://…/api/…`), so they go out without a token → 401, and the `catch` in `getReviews` turns that into "No reviews". | `GET …/reviews` → **401** `"Missing or invalid access token"`. Request Headers: **no `Authorization`**, while other API calls have it. | Breakpoint in `apiFetch`: for the reviews call the `if` is false. `url` is absolute. | Resolve the URL and compare origin + path (`new URL(url, location.origin)`). Also acceptable: a relative URL in `reviews-api.ts`, but then `apiFetch` stays fragile. |
| 5 | Newsletter flickers, email in URL | **Native form submit.** `onSubmit={() => subscribe()}` never calls `preventDefault()`. The browser does `GET /?email=…`, reloads the page, and cancels our POST. (`AddressForm` works because it calls `preventDefault()`.) | Without **Preserve log** the tab is wiped by the reload. With it: `POST /api/newsletter (canceled)` and a new document request `/?email=…`. | Event Listener Breakpoints → Control → **submit**, or a breakpoint in `subscribe()`: it runs, then the page reloads. | `event.preventDefault()` in the submit handler. |

## Expected noise (not bugs)
- On first load you'll see **two** `GET /api/products?q=`, `/api/cart` and `/api/address`. That's StrictMode running effects twice in dev. It is harmless here because those effects only read, but it's the same mechanism behind ticket 2. A good candidate connects the two; a great one explains why it only happens in dev and why the cleanup fixes both.

## Wrong or partial fixes to watch for
- **Ticket 1 with only a debounce:** fewer requests, but the race is still there. Type with pauses of about 400 ms and it shows again.
- **Ticket 2 by removing `<StrictMode>`:** the symptom goes away in dev, but the effect is still unsafe (it would add another listener whenever `toast` changed, or on remount). Ask "what is StrictMode telling you?"
- **Ticket 2 with a module-level "already added" flag:** works, but hides the missing cleanup.
- **Ticket 3 by changing the server** to accept text/plain: works, but the API is documented as JSON. Ask "who should change?"
- **Ticket 4 by removing the `catch`:** the error shows, but reviews still fail. Or adding the header by hand in `reviews-api.ts`: fixes one call, not the rule.
- **Ticket 5 by changing the button to `type="button"`:** then Enter no longer submits.

## Notes
- The server saves the newsletter email even in the buggy version (the request usually reaches it before the reload). The interviewer tools show it.
- Every bug repeats the same way each time: delays are fixed on the server, nothing is random.
