# YumCrave

A landing page for a restaurant with branches in Colombo, Kandy and Galle. Scrolling builds each dish on its plate, from burgers to cold drinks. Made with plain HTML, CSS and JavaScript, with no framework and no build step.

![The opening screen: the headline "Cravings Made Delicious." beside a large burger](docs/hero.webp)

## Features

- **Scroll-driven food story.** Five short clips (burger, pizza, pasta, dessert, drink) play forwards and backwards with the scroll.
- **Menu with filters.** Dish cards with prices, sorted by category.
- **Live search.** Matching dishes appear while you type.
- **Cart.** Dishes fly into the cart, and it is remembered on the next visit.
- **Demo ordering.** Choose a branch, then delivery or pickup, and get an order slip with the total and the waiting time.
- **Delivery, reviews, branches and newsletter sections**, each with its own small animation.
- **Works for everyone.** Fits phones to large desktops, and shows a still version of the food story to people who prefer reduced motion.

| Menu | Cart |
| --- | --- |
| ![Menu cards with prices and Add to Cart buttons](docs/menu.webp) | ![The cart with a branch chosen and the total](docs/cart.webp) |

![The Order and Delivery section with a rider on a scooter](docs/delivery.webp)

## Run it locally

```bash
git clone https://github.com/thisari-hettiarachchi/YumCrave.git
cd YumCrave
npx serve
```

Then open the address it prints. The Live Server extension for VS Code works too.

## Project structure

```text
index.html       the landing page
privacy.html     privacy policy (draft)
terms.html       terms of use (draft)
assets/css/      styles: base, food story, menu, cart, other sections
assets/js/       one small script per feature
assets/media/    clips, dish pictures and the logo
docs/            screenshots for this README
```

## Good to know

This is a demo site:

- Orders are not sent to a branch and no payment is taken.
- Prices, reviews, ratings and delivery times are sample content.
- The newsletter form saves nothing until `data-endpoint` is set on the form in `index.html`.

## Built with

HTML, CSS and JavaScript, with [Ionicons](https://ionic.io/ionicons) for the icons and Rubik and Roboto from [Google Fonts](https://fonts.google.com).
