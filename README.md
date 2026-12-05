![Larder](public/og.png)

**A cheap UK meal planner that works from what is already in your cupboard.**

Live: [getlarder.co.uk](https://getlarder.co.uk)

Tick the tins, the cheddar and the mince you actually have. Larder ranks realistic budget meals you can cook now, then builds a week and a shopping list of only the missing bits, with a button to search them at Tesco, Sainsbury’s, Aldi and the other big chains.

![Meals on a phone](docs/meals.png)

## Features

- **Cupboard and fridge.** Starts empty. Tap UK staples (tinned tomatoes, courgette, spring onions, minced beef), search them, or add a typical set in one go.
- **Meal matcher.** Forty-odd breakfasts, lunches, dinners and batch cooks. Each one has a cost per portion in pounds, a time, and filters for vegetarian, vegan, dairy-free, under £1 and under 20 minutes. Cook now comes first, then meals missing one or two things.
- **Week plan.** Assign a meal to a day, change the servings, and see the week’s food cost and the cost of a portion.
- **Shopping list.** Only the ingredients you still need, with an estimated cost, ticks, and a copy button.
- **Supermarket search.** Pick a shop once. Each missing item opens that supermarket’s own search. Aldi is labelled as in-store prices, and Lidl as a thin website search.
- **Your links.** Tip jar, kitchen-essentials cards and a save-and-sync waitlist live in `src/config/monetization.ts`. They stay hidden until you add a URL.

![Cupboard on a phone](docs/cupboard.png)

![Shopping list on a phone](docs/shop.png)

## Tech

React, TypeScript, Vite and Tailwind CSS. No backend and no paid APIs. Plans stay in `localStorage`. Routes are real paths (`/`, `/cupboard`, `/plan`, `/shop`, `/how-it-works`), so a static host needs to serve `index.html` for unknown paths.

Built with [Grok Bot](https://x.com/grok) and Grok Build.

## Run it locally

```bash
npm install
npm run dev
```

The dev server is [http://127.0.0.1:4317](http://127.0.0.1:4317).

```bash
npm run build
npm run preview
npm run lint
```

## Privacy

Everything stays in the browser. There is no account, no analytics script, and no server reading your cupboard. Supermarket buttons only open that shop’s public search. The waitlist stores an email on the device and does not send it anywhere unless you set an endpoint.

## Deploy

`npm run build` writes `dist/`. On Cloudflare, publish that folder and send every non-file path (such as `/shop`) to `index.html`.

## Made by Sprout Studio

[github.com/songsproutuk](https://github.com/songsproutuk)
