# WhatsApp Business Assistant

A chat assistant demo for a fictional Kano grocery store ("Kano Fresh Mart"), built as a portfolio piece by **Ahmad Nasir Sadiq** of [MercuReal Tech Solutions](https://mercurealtechsolutions.gt.tc).

Most small businesses in Nigeria already sell on WhatsApp — but someone has to answer every "how much?" message. This assistant does the answering, takes the order, and hands it to the owner ready to fulfil.

## Try it

Open the page and chat like a customer:

- Tap **See products** for the catalog with naira prices
- Type an order in plain words: `2 bags of rice`, `1 crate of eggs`
- Ask about **delivery** or **opening hours**
- Type **checkout**, then use **Send order on WhatsApp** — the full order opens in WhatsApp, pre-written to the shop's number

## What's inside

- WhatsApp-style chat UI with typing indicator, timestamps, and read ticks
- Quick-reply buttons for the questions customers ask most
- A small rule-based brain: greetings, catalog, delivery, hours, human handoff, and order parsing with quantities
- A live cart that totals in naira and builds the WhatsApp order message
- Responsive layout with a sales panel explaining the value to business owners

## From demo to production

This demo runs entirely in the browser. The production version connects the same conversation logic to the **WhatsApp Business API**, so the assistant answers on the shop's real number, with payment links, delivery tracking, and a dashboard for the owner. The intent-matching in `src/App.tsx` is where an LLM would slot in for open-ended questions, with the rule-based flows kept for prices and orders where accuracy matters most.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS 4

## Run it

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Contact

Want an assistant like this for your business? Email **sadiqahmadnasir7@gmail.com** or message on [WhatsApp](https://wa.me/2347083947529).
