# Solution: Marketly debug exercise (Angular)

Every fix is marked `// FIX (ticket N)` in the code. Diff against the candidate version: `git diff debug debug-solution -- src`.

| # | Ticket | Root cause | Network tab | Debugger | Fix |
|---|---|---|---|---|---|
| 1 | Search for `lamp` shows headphones | **Race.** Each keystroke sends a request and every response overwrites `results`. The API is slower for short queries (`l` 2.4 s … `lamp` 0.6 s), so `l` arrives last. | Filter `products`: 4–5 requests; the waterfall shows `q=l` finishing last. Its response says `"query": "l"`. | Breakpoint in the `subscribe` callback in `search.service.ts`: it runs 4–5 times; the last call has `response.query === 'l'` while `this.query()` is `'lamp'`. | `Subject` + `switchMap` (cancels the old request). Earlier requests show as `(canceled)`. |
| 2 | One click, cart shows 2 | **Cold observable subscribed twice.** `addToCart()` calls `subscribe` twice on the same `HttpClient` observable, and each subscribe sends the POST. | Two `POST /api/cart/items` per click. The **Initiator** column / tab shows two stacks, both from `catalog.page.ts`. | Breakpoint in `addToCart` is hit **once** but two POSTs go out. Step over each `subscribe` line and watch the Network tab. | One `subscribe` that updates the badge and shows the toast (or `share()`). |
| 3 | Address: "check the fields" | **Body sent as text/plain.** `JSON.stringify(address)` gives `HttpClient` a string, so it sets `Content-Type: text/plain`. Express only parses `application/json`, so the body is empty → 400. | `PUT /api/address` → **400** `"street, city and zip are required"`. The **Payload** looks correct. The clue is in **Request Headers**: `Content-Type: text/plain`. Compare with `POST /api/cart/items` (application/json). | Breakpoint in `save()`: the address object is fine. The catch-all error handler shows the same message for every failure. | Pass the object: `http.put(url, address)`. |
| 4 | "No reviews yet" everywhere | **Token missing on one request.** The interceptor only adds the token if `req.url.startsWith('/api/')`. Reviews use a full URL (`http://…/api/…`), so they go out without a token → 401, and `catchError(() => of([]))` turns that into "No reviews". | `GET …/reviews` → **401** `"Missing or invalid access token"`. Request Headers: **no `Authorization`**, while other API calls have it. | Breakpoint in `auth.interceptor.ts`: for the reviews request the `if` takes the early-return branch. `req.url` is absolute. | Resolve the URL and compare origin + path (`new URL(req.url, location.origin)`). Also acceptable: use a relative URL in the reviews service, but then the interceptor stays fragile. |
| 5 | Newsletter flickers, email in URL | **Native form submit.** The newsletter component doesn't use `FormsModule`, so `(submit)` doesn't prevent the default. The browser does `GET /?email=…`, reloads the page, and cancels our POST. (The address form works because `ngSubmit` prevents the default.) | Without **Preserve log** the tab is wiped by the reload. With it: `POST /api/newsletter (canceled)` and a new document request `/?email=…`. | Event Listener Breakpoints → Control → **submit**, or a breakpoint in `subscribe()`: it runs, then the page reloads. | `event.preventDefault()` (or `FormsModule` + `ngSubmit`). |

## Wrong or partial fixes to watch for
- **Ticket 1 with only `debounceTime`:** fewer requests, but the race is still there. Type with pauses of about 400 ms and it shows again.
- **Ticket 1 with `mergeMap` / `concatMap`:** `concatMap` gives the right final result but waits for every old request; `mergeMap` changes nothing.
- **Ticket 2 by disabling the button while saving** or adding `take(1)`: changes nothing, because one click still subscribes twice. Good probe: "why does subscribing send a request?" (cold vs. hot observables).
- **Ticket 3 by changing the server** to accept text/plain: works, but the API is documented as JSON. Ask "who should change?"
- **Ticket 4 by removing `catchError`:** the error shows, but reviews still fail. Or adding the header by hand in the reviews service: fixes one call, not the rule.
- **Ticket 5 by changing the button to `type="button"`:** then Enter no longer submits.

## Notes
- The server saves the newsletter email even in the buggy version (the request usually reaches it before the reload). The interviewer tools show it.
- Every bug repeats the same way each time: delays are fixed on the server, nothing is random.
