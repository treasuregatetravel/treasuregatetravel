# Treasure Gate Travel — GitHub & Cloudflare Pages Deployment Guide

## GitHub Pages Deployment
The repository's GitHub Actions workflow deploys the site automatically after pushes to `main`.
The published URL is `https://treasuregatetravel.github.io/treasuregatetravel/`.
In repository **Settings → Pages**, keep the build and deployment source set to **GitHub Actions**.

## 1. Cloudflare Pages Configuration
1. Log in to the **Cloudflare Dashboard** and go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository (`treasuregatetravel`) and branch (`main`).
3. Use these build settings for a static HTML5 / CSS3 / ES6+ site:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (root)
4. Click **Save and Deploy** to get your `*.pages.dev` preview/production URL, then attach your custom domain under **Custom domains**.

## 2. Supabase Auth & CORS Allowlist
Once your GitHub Pages, Cloudflare Pages, or custom domain URL is live:
1. Open **Supabase Dashboard** → **Authentication** → **URL Configuration**.
2. Set **Site URL** to your live site and add the account page URL to **Redirect URLs** so sign-up confirmation and password reset links return to the correct site path. For GitHub Pages, use `https://treasuregatetravel.github.io/treasuregatetravel/` as the Site URL and allow `https://treasuregatetravel.github.io/treasuregatetravel/pages/account.html`.

## 3. Ongoing Updates from Windows 11
1. Edit and test locally in VS Code using Live Server.
2. Run in PowerShell:
   ```powershell
   git status
   git add .
   git commit -m "Describe your update"
   git push origin main