<img width="1672" height="941" alt="YumCrave on a laptop, a monitor, a tablet and a phone" src="docs/banner.webp" />


## 🍔 YumCrave – Modern Restaurant Landing Page

**YumCrave** is a responsive restaurant landing page built with **HTML, CSS and JavaScript**, for a restaurant with branches in Colombo, Kandy and Galle. Dishes build themselves on the plate as you scroll, from burgers to cold drinks.

Visitors can explore the menu, search for a dish, fill a cart, choose a branch and place a demo order. There is no framework and no build step. 🍕

## ✨ Key Features

### 🎬 Scroll-Driven Food Story
- Watch a burger, pizza, pasta, dessert and drink come together while scrolling.
- Scroll back up to play each clip in reverse.
- Follow the progress on a bar with one step per dish.

### 🍽️ Menu & Search
- Browse dishes with pictures, prices and ratings.
- Filter by burgers, pizzas, pastas, desserts and drinks.
- See matching dishes while typing in the search bar.

### 🛒 Animated Cart
- Watch dishes fly into the cart when they are added.
- Change amounts or remove dishes.
- Find the cart as you left it on the next visit.

### 📦 Demo Ordering
- Choose the Colombo, Kandy or Galle branch.
- Pick delivery or pickup, with the charge added to the total.
- Get an order slip with the waiting time and the total.

### 🛵 Delivery, Reviews & Branches
- Check delivery times and charges for each area, with an animated rider.
- Read reviews that slide by themselves and can be paused.
- Find the phone number of each branch.

### 📱 Responsive & Accessible
- Fits phones, tablets and large desktops.
- Shows a still version of the food story to people who prefer reduced motion.

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling, animations and responsive layouts |
| JavaScript | Scroll-driven clips, search, cart and demo orders |
| Local Storage | Remembers the cart between visits |
| Ionicons | Interface icons |
| Google Fonts | Rubik and Roboto typefaces |

## 📋 Prerequisites

- A modern web browser.
- Node.js or the Live Server extension for VS Code, to serve the files locally.

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/thisari-hettiarachchi/YumCrave.git
cd YumCrave
```

### 2. Run the Website

```bash
npx serve
```

Open the address shown in the terminal.

**Using VS Code:** right-click `index.html` and select **Open with Live Server**.

## 📁 Project Structure

```text
YumCrave/
│
├── assets/
│   ├── css/
│   │   ├── style.css         # Base styles, header and footer
│   │   ├── story.css         # Scroll-driven food story
│   │   ├── menu.css          # Menu cards
│   │   ├── cart.css          # Cart and order slip
│   │   └── sections.css      # Other page sections
│   │
│   ├── js/                   # One small script per feature
│   └── media/                # Clips, dish pictures and logo
│
├── docs/                     # README banner
├── index.html                # Landing page
├── privacy.html              # Privacy policy (draft)
├── terms.html                # Terms of use (draft)
├── favicon.ico
└── README.md
```

## ⚙️ Development Notes

- 🧾 Orders are a demo. Nothing is sent to a branch and no payment is taken.
- 🏷️ Prices, ratings, reviews and delivery times are sample content.
- 📧 The newsletter form saves nothing until `data-endpoint` is set on the form in `index.html`.

## 🔮 Future Enhancements

- 📦 Send real orders to the branches.
- 💳 Online payments.
- 👤 Customer accounts with order history.
- 📍 Live order tracking.
- 📧 Working newsletter sign-up.

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

⭐ If you find YumCrave interesting, consider giving the repository a star!

<div align="center">

### 🍔 Scroll. Crave. Order.

**Cravings made delicious!** 🧡

Built with ❤️ using HTML, CSS and JavaScript.

</div>
