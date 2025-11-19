# XVI Artifact App

A direct-to-fan music artifact prototype built with React, TypeScript, and Tailwind CSS.

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or newer recommended)

### Installation
1. Open a terminal in this folder.
2. Install dependencies:
   ```bash
   npm install
   ```

### Development
To run the app locally with hot-reloading:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) (or the port shown in terminal) to view it.

### Production Build
To create a production-ready build:
```bash
npm run build
```
This creates a `dist` folder containing the compiled files.

### Preview Production Build
To test the production build locally:
```bash
npm run preview
```

## Sharing the App
- **Source Code**: Share this entire folder (excluding `node_modules` and `dist`). The recipient can run `npm install` and `npm run dev`.
- **Deployed App**: Upload the contents of the `dist` folder to a static host like Vercel, Netlify, or GitHub Pages.
