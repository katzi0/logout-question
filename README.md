# Marketly: bug tickets

> **Interviewer branch: all five bugs are fixed here.** See [`SOLUTION.md`](SOLUTION.md). Candidates use the `debug` branch.

Marketly is a small online store (Angular 21 + a mock API). Support has sent us five tickets.

**Your task:** for each ticket, **reproduce it, find the root cause with the browser DevTools, and explain it** before you change any code. Then fix as many as you can. Please think out loud: how you look for the cause matters more to us than how many you fix.

## Tickets

1. **"I typed `lamp` in the search box and got headphones and power banks."**
2. **"I clicked Add to cart once and the cart counter jumped to 2."**
3. **"Saving my delivery address always says 'Please check the fields', but every field is filled in."**
4. **"Every product says 'No reviews yet', even products with thousands of ratings."**
5. **"The newsletter box flickers and nothing happens. My email shows up in the address bar."**

## Before you start

- **Open the app in its own browser tab** (the "Open in new tab" button above the preview), then open the DevTools there (F12 or Cmd+Option+I).
- The API is documented in [`server/API.md`](server/API.md). It is behaving as documented.
- Type in the search box at a normal speed.
- You can use any tool you like: Network tab, Sources and breakpoints, the Console, Google.

## Project

- `npm start` runs the API (port 3000) and the Angular dev server (port 4200, proxies `/api`).
- App code: `src/app/`. You shouldn't need to touch `server/` or `src/app/dev/` (the interviewer's panel).
