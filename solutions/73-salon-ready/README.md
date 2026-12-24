# Salon Lena

A small website for a hair salon: prices, opening times and the hours that are still free, in English and Slovenian.

```bash
npx serve .
```

## What is Salon Lena?

Salon Lena is a website for one hair salon in Ljubljana. It is for customers who want to see a price or a free hour without a phone call. It replaces a paper book next to the phone.

## Key features

- **Prices** on the first screen, so nobody has to ask.
- **Free hours** worked out by one small function.
- **Two languages**, English and Slovenian.

## Prerequisites

- Node.js 26 or newer. Check it with `node --version`.

## Installation

```bash
git clone https://github.com/your-name/salon-lena.git
cd salon-lena
npx serve .
```

Open http://localhost:3000. You see the name of the salon and a list of hours.

## Usage

```bash
node --check booking.mjs
```

It prints nothing when the file has no mistakes. To change the opening times, edit the list `HOURS` in `booking.mjs`.

## Configuration

| Name | Default | What it changes |
| --- | --- | --- |
| `HOURS` in `booking.mjs` | 09:00 to 16:00 | The hours that can be booked |

## Troubleshooting

- **The list of hours is empty.** You opened the file directly. A browser loads `booking.mjs` only from a server, so run `npx serve .`.
- **`npx: command not found`.** Install Node.js.
- **Port 3000 is in use.** Run `npx serve . -l 3001`.

## Contributing

Change one thing, run `node --check booking.mjs`, and open a pull request.

## License

MIT
