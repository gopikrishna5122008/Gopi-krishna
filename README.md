# Gopi krishna Anandan — Freelance CapCut Video Editor Portfolio

A modern, dark-themed portfolio and business enquiry website built with **React**, **TypeScript**, **Tailwind CSS v4**, and **Vite**.

---

## 1. Quick Content Updates (Logo, Profile Photo & Sample Videos)

Everything is centralized so you can update your personal branding without touching layout code:

### Update Your Logo & Profile Photo
Open `src/data/siteConfig.ts`:
1. Create a `public/images/` folder in the project root.
2. Add your files:
   - `public/images/logo.png` (or `.svg`)
   - `public/images/profile.jpg`
3. Update `src/data/siteConfig.ts`:
   ```ts
   logoUrl: '/images/logo.png',
   profilePhotoUrl: '/images/profile.jpg',
   ```

### Upload Your Sample Edited Videos
Open `src/data/portfolio.ts`:
- **Option A — Local MP4 Files (best for short 15–60s Reels/Shorts under ~25MB):**
  1. Put your `.mp4` files inside `public/videos/` (e.g., `public/videos/reel-1.mp4`).
  2. Set `videoUrl: '/videos/reel-1.mp4'` on the matching item in `src/data/portfolio.ts`.
- **Option B — YouTube / Vimeo / Google Drive Embeds (best for larger videos):**
  1. Set `videoUrl: 'https://www.youtube.com/embed/YOUR_VIDEO_ID'` (or Google Drive `/preview` embed URL).
- You can also swap `thumbnailUrl` to your own cover image (`'/images/reel-1-cover.jpg'`).

---

## 2. Running Locally

Prerequisites: [Node.js](https://nodejs.org/) (v18 or newer).

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (runs at http://localhost:3000)
npm run dev

# 3. Create a production build
npm run build
```

---

## 3. Publishing Online (Beginner-Friendly)

### Option A: Vercel (Recommended)
1. Push your project folder to a free **GitHub** repository.
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
3. Click **Add New → Project** and import your repository.
4. Vercel automatically detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy** — your site goes live on a free `.vercel.app` domain (and you can attach a custom domain anytime).

### Option B: Netlify
1. Push your project folder to **GitHub** (or run `npm run build` locally and drag-and-drop the `dist/` folder in Netlify Drop).
2. Go to [netlify.com](https://www.netlify.com) → **Add new site → Import an existing project**.
3. Use:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
4. Click **Deploy site**.
