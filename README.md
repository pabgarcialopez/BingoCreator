# BingoCreator

Generate as many **distinct Spanish 90-ball bingo cartons** as you want, ready to print. Each carton is a 3×9 grid with 15 numbers (5 per row), and the empty cells are filled with a picture.

I made it to play bingo with my family, where every empty cell shows a family member's face.

## Requirements

- [Node.js](https://nodejs.org) 20 or newer (includes `npm`)

## Installation

```bash
git clone https://github.com/pabgarcialopez/BingoCreator.git
cd BingoCreator
npm install
```

## Usage

1. **Add your pictures** to the `assets/` folder (see below).
2. **Choose how many cartons** to generate by editing the `main({ numUniqueBingos: 10 })` call at the bottom of `bingo.ts`.
3. **Run the generator:**

   ```bash
   npx tsx bingo.ts
   ```

   This creates `bingos.html`.
4. **Open `bingos.html` in your browser** and print it (or *Save as PDF*). Turn on **"Background graphics"** in the print dialog, otherwise the blue cells won't show up.

> The font ([Saira Condensed](https://fonts.google.com/specimen/Saira+Condensed)) is loaded from Google Fonts, so you need an internet connection when opening the file.

## The `assets/` folder

Every empty cell of a carton gets a picture from `assets/`, picked at random and never repeated within the same carton.

- Put any image files you like in this folder (for example, photos of friends and family).
- `assets/default.svg` is a default bingo-cage icon, included so the project works out of the box. Replace it with your own icon if you prefer.

## Project structure

| File | Purpose |
|---|---|
| `bingo.ts` | Carton generation and HTML output |
| `bingoCartonStyle.css` | Look and layout of the cartons |
| `assets/` | Pictures used in the empty cells |
| `bingos.html` | Generated output (not tracked by git) |