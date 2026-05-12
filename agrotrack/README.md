# 🌱 AgroTrack — Fertilizer Store Management System

A mobile-friendly web app to manage multiple fertilizer stores, track inventory, sales, deposits, expenses, and get AI-powered insights.

---

## 🚀 Deploy to Vercel (Recommended — Free)

### Step 1: Install Git
Download and install Git from https://git-scm.com/downloads

### Step 2: Create a GitHub Account
Go to https://github.com and sign up for a free account.

### Step 3: Upload this project to GitHub
1. Open a terminal / command prompt in this folder
2. Run these commands one by one:

```bash
git init
git add .
git commit -m "Initial AgroTrack deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/agrotrack.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.
> You'll need to create a new repository on GitHub first at https://github.com/new — name it `agrotrack`.

### Step 4: Deploy on Vercel
1. Go to https://vercel.com and sign up (use "Continue with GitHub")
2. Click **"Add New Project"**
3. Select your `agrotrack` repository
4. Vercel auto-detects it as a React app — click **"Deploy"**
5. ✅ Done! Your app is live at `https://agrotrack.vercel.app` (or similar)

---

## 🌐 Deploy to Netlify (Alternative — Free)

1. Go to https://netlify.com and sign up
2. Run `npm run build` in this folder first
3. Drag and drop the **`build/`** folder onto the Netlify dashboard
4. ✅ Done! Your app is live instantly.

---

## 💻 Run Locally (Development)

Make sure you have **Node.js** installed (https://nodejs.org — download LTS version).

```bash
# 1. Install dependencies
npm install

# 2. Start the app
npm start
```

Your app opens at http://localhost:3000

---

## 📦 Build for Production

```bash
npm run build
```

This creates a `build/` folder with the final optimised files ready to deploy anywhere.

---

## 🔐 Login Credentials

| Role  | PIN  |
|-------|------|
| Staff | 1234 |
| Admin | 0000 |

---

## ✨ Features

- 📊 Dashboard with KPI cards & sales charts
- 🏪 5 store branches (Dasima, Sombo, Nadowli, Sankana, Wa)
- 📦 Inventory management per product per store
- 💰 Deposits, expenses & income tracking
- 📈 Analytics with 5 interactive charts
- 🔍 Global search across all records
- 🔔 Smart notifications & low-stock alerts
- 📥 CSV export (inventory, deposits, expenses, summary, price history)
- 🤖 AI Assistant powered by Claude
- ⚙️ Admin panel: add/edit/delete stores & products
- 💲 Price management with bulk adjust & price history
- 🔐 Staff & Admin PIN login

---

## 🛠 Tech Stack

- React 18
- Recharts (charts)
- Anthropic Claude API (AI assistant)
- Create React App

---

## 📱 Mobile Friendly

Designed as a mobile-first app. Works on any phone browser.
For the best experience, add it to your home screen:
- **iPhone**: Safari → Share → "Add to Home Screen"
- **Android**: Chrome → Menu → "Add to Home Screen"

---

Built with ❤️ using AgroTrack
