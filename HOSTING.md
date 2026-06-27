# Hosting on GitHub Pages — Step by Step

This gets your Control Deck live at a free URL like `https://yourusername.github.io/gate2027/`. Takes about 5 minutes.

## Prerequisites

- A free [GitHub](https://github.com) account.
- [Git](https://git-scm.com/downloads) installed, **or** you can do this entirely through the GitHub website without installing anything (see Option B below).

---

## Option A — Using Git (command line)

### 1. Create a new repository on GitHub

1. Go to [github.com/new](https://github.com/new).
2. Name it `gate2027` (or anything you like — the URL will use this name).
3. Set it to **Public** (GitHub Pages on free accounts requires a public repo, or a private one if you have GitHub Pro).
4. Don't initialize with a README — you already have one. Click **Create repository**.

### 2. Push your files

Open a terminal in the folder containing `index.html`, `style.css`, `app.js`, etc., and run:

```bash
git init
git add .
git commit -m "Initial commit: Mission GATE-2027 control deck"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/gate2027.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username.

### 3. Turn on GitHub Pages

1. On your repo page, go to **Settings** → **Pages** (left sidebar, under "Code and automation").
2. Under **Build and deployment** → **Source**, choose **Deploy from a branch**.
3. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
4. Wait 1–2 minutes. Refresh the page — you'll see a green banner with your live URL:
   `https://YOUR-USERNAME.github.io/gate2027/`

That's it. Any time you `git push` new changes, the site updates automatically within a minute or two.

---

## Option B — No Git, all through the browser

1. Go to [github.com/new](https://github.com/new), create a repo named `gate2027`, set it **Public**, click **Create repository**.
2. On the new (empty) repo page, click **uploading an existing file**.
3. Drag in `index.html`, `style.css`, `app.js`, `README.md`, and `HOSTING.md`.
4. Scroll down, click **Commit changes**.
5. Go to **Settings** → **Pages**, set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`, click **Save**.
6. Wait 1–2 minutes, then visit `https://YOUR-USERNAME.github.io/gate2027/`.

---

## Updating the site later

- **Option A:** edit files locally, then `git add . && git commit -m "update" && git push`.
- **Option B:** on the repo page, click into a file, click the pencil (✎) icon to edit, or use **Add file → Upload files** to replace files, then commit.

## A note on your data

GitHub Pages hosts static files only — it does not store your study data. Your progress lives in **your browser's localStorage**, tied to whichever browser/device you use the site on. This is true whether you're testing locally or using the live GitHub Pages URL. If you study from multiple devices, use the **export** button on the site to download a JSON backup and keep it somewhere safe — there's no automatic sync between devices.

## Custom domain (optional)

If you own a domain and want something like `gate.yourname.com` instead of the `github.io` URL:

1. In **Settings → Pages**, enter your custom domain under **Custom domain**.
2. At your domain registrar, add a `CNAME` record pointing to `YOUR-USERNAME.github.io`.
3. Wait for DNS to propagate (can take a few hours), then GitHub will auto-provision HTTPS for it.

This step is entirely optional — the free `github.io` URL works perfectly well on its own.
