# makefun-black-friday

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/arkhindi12/makefun-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/arkhindi12/makefun-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealDrop — a real Black Friday deal finder: 24 verified deals from Amazon, Best Buy, Target and Walmart, each with its store link, sale price, usual price, a real-deal signal with evidence, and the time the price was checked.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests: the site is plain HTML, CSS and JavaScript under `app/`, and the deals live in `app/data/deals.js`.

## How prices were checked

Every deal was read at its store's product page or a deals source naming the store, 23–28 Nov 2026 (WIB), and re-checked on 28 Nov before this build. Each card shows the price, the usual price, the check time and the source. Best Buy "usual" prices are Best Buy comparable values, labelled as such — never presented as yesterday's selling price. One Scout recommendation (a Macy's coat) was dropped because no direct product link could be obtained; the Roborock Q10 S5+ price was updated after it fell to $229.99.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
