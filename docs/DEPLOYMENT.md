# Deployment

Two paths are documented: **(1) free demo hosting** for showing the site, and **(2) a dedicated server** for the real deployment. Both deploy the same code — there is no separate "demo" build.

> Suggested GitHub repo name: **`brightpath-academy-v2`** (this v2 redesign — the v0.3.0 project is the separate `brightpath-academy` repo). (The name is a placeholder until the real academy name is decided; renaming the repo later is possible but breaks old links, so pick the final name before sharing links widely.)

## Before you deploy (either path)

1. The project must run locally first:
   ```bash
   npm install
   npm install --prefix client
   npm run build
   npm start
   curl http://localhost:3000/api/health   # must print {"ok":true,"service":"brightpath-academy"}
   ```
2. Push the code to GitHub (do **not** push `data/academy.db`, `node_modules/`, `client/dist/` or `.env` — all are gitignored; check with `git status` before committing). Note `client/dist/` is rebuilt on the host by the build command below — it is never committed.
3. Know your env vars: `PORT` (the host usually sets `PORT` itself — see below) and `ADMIN_PASSWORD` (admin panel password — **change the default `admin123` before any real deployment**; see "Admin panel" below). Add new env vars to `.env.example` and to this file in the same change.

## 1. Free demo — GitHub + Render (free tier)

Render's free tier is the recommended demo host: it runs Node.js, sets `PORT` automatically, and deploys on every `git push`. Alternatives that work the same way: Railway, Fly.io (both have free tiers / free allowances — check their current pricing before choosing).

### Step-by-step (Render)

1. **Create the GitHub repo.**
   - On GitHub, create a new repository named `brightpath-academy-v2` (public or private — Render works with both).
   - Push this project to it:
     ```bash
     git init
     git add .
     git commit -m "BrightPath Academy v2 — single-page app"
     git branch -M main
     git remote add origin https://github.com/<your-username>/brightpath-academy-v2.git
     git push -u origin main
     ```
     Replace `<your-username>` with your GitHub username.
2. **Create the Render service.**
   - Go to [render.com](https://render.com) → sign up / log in → **New + → Web Service**.
   - Connect your GitHub account and select the `brightpath-academy-v2` repo.
   - Settings:
     - **Name:** `brightpath-academy-v2`
     - **Region:** pick the closest to your students (e.g. Frankfurt for Europe/Pakistan).
     - **Branch:** `main`
     - **Runtime:** Node
     - **Build Command:** `npm install && npm install --prefix client && npm run build`
     - **Start Command:** `npm start`
     - **Instance Type:** Free
   - Env vars: set `ADMIN_PASSWORD` to a strong password (the default `admin123` is for local demo only — do not deploy with it). Render sets `PORT` automatically and the app reads it.
3. **Deploy.** Click **Create Web Service**. The first deploy takes a few minutes. Render gives you a URL like `https://brightpath-academy-v2.onrender.com`.
4. **Verify the live site.**
   ```bash
   curl https://brightpath-academy-v2.onrender.com/api/health
   # {"ok":true,"service":"brightpath-academy"}
   ```
   Open the URL in a browser, submit the contact form once, and check the testimonial carousel moves.
5. **Update the live site:** just `git push` to `main` — Render redeploys automatically.

### Free-tier notes (Render)

- The free instance **sleeps after inactivity** and takes ~30–60 seconds to wake on the first visit. That is normal on the free tier and fine for a demo.
- **The SQLite file does not persist reliably on free/ephemeral hosting.** The database file lives on the server's disk, which Render can wipe on redeploy/restart. Consequences: contact-form messages, testimonials and admin-added subjects/papers may be lost when the service restarts. For a demo that is acceptable (testimonials and the grades catalogue re-seed automatically; admin-added content does NOT re-seed). For production, move to a dedicated database — see [DATABASE.md](DATABASE.md) "Migrating to a dedicated database later" — or use a host with persistent disk (Render paid, or the dedicated server below).
- **Uploaded files do not persist on free/ephemeral hosting either.** Files in `uploads/` are wiped on redeploy/restart, and the `uploads` table rows in the database point at files that no longer exist. For a demo that is acceptable; for production, use the dedicated server below (disk persists) or a file store (e.g. S3) — a future change, not in this version.
- Keep the site light (it already is) so the free tier stays fast.

## 2. Dedicated server — Ubuntu + Node + PM2 + Nginx + HTTPS

For the real deployment: a VPS (e.g. Hetzner, DigitalOcean, Linode — smallest size is enough for this site) running Ubuntu 22.04 or 24.04. You need a domain name pointing at the server's IP (an `A` record) before the HTTPS step.

### Step 1 — Prepare the server

```bash
ssh root@<your-server-ip>

apt update && apt upgrade -y
apt install -y git nginx certbot python3-certbot-nginx

# Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
node --version   # should be v20.x or newer

# PM2 — keeps the app running and restarts it if it crashes
npm install -g pm2
```

### Step 2 — Get the code

```bash
# Run the app as a non-root user (safer). Create one if needed:
adduser academy   # answer the prompts
su - academy

git clone https://github.com/<your-username>/brightpath-academy-v2.git
cd brightpath-academy
npm install
npm install --prefix client
npm run build
npm start
curl http://localhost:3000/api/health   # must print {"ok":true,...}
# Stop it with Ctrl+C — PM2 will run it from the next step.
```

### Step 3 — Run it with PM2

```bash
cd ~/brightpath-academy-v2
pm2 start server/index.js --name brightpath-academy-v2
pm2 save
pm2 startup   # run the command it prints, so the app restarts on reboot
pm2 status    # should show brightpath-academy as "online"
pm2 logs brightpath-academy-v2   # check for errors
```

The app listens on port 3000 on localhost only — Nginx (next step) faces the internet.

### Step 4 — Nginx reverse proxy

Create `/etc/nginx/sites-available/brightpath-academy-v2` (as root):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then enable it:

```bash
ln -s /etc/nginx/sites-available/brightpath-academy-v2 /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

### Step 5 — HTTPS with Certbot

```bash
certbot --nginx -d yourdomain.com -d www.yourdomain.com
# Follow the prompts (email for renewal notices, agree to terms).
# Certbot edits the Nginx config and sets up auto-renewal.
curl https://yourdomain.com/api/health
```

### Step 6 — Updating the live site

```bash
su - academy
cd ~/brightpath-academy-v2
git pull
npm install               # only needed if root package.json changed
npm install --prefix client   # only needed if client/package.json changed
npm run build             # rebuild the React frontend into client/dist
pm2 restart brightpath-academy
curl http://localhost:3000/api/health
```

### Admin panel

The admin panel lives at `/admin` on the deployed site (e.g. `https://brightpath-academy-v2.onrender.com/admin`).

- **Set the password first:** in Render, go to the service → Environment → add `ADMIN_PASSWORD` with a strong password. On the dedicated server, put it in the project's `.env` file (see Step 2 above) and restart PM2. The default `admin123` is for local demo only — **never deploy with it**.
- **Demo-grade auth:** the login is a single shared password with an in-memory token (see README "Admin panel"). It is fine for a demo and for the academy owner adding content. It is NOT production auth — replace it with proper accounts before a real launch.
- **Uploads on Render free tier do not persist** (see the note above). On the dedicated server they persist on disk — back up `uploads/` along with `data/academy.db` (see below).

### Dedicated-server notes

- **Back up the database and uploads.** `data/academy.db` holds contact messages and the grades/subjects catalogue; `uploads/` holds admin-uploaded files. Back both up regularly, e.g. a daily cron job copying them off the server:
  ```bash
  # Example (run as the academy user, adjust the destination):
  0 2 * * * cp ~/brightpath-academy-v2/data/academy.db ~/backups/academy-$(date +\%F).db
  ```
  Keep backups somewhere other than the server itself.
- **Firewall:** allow only SSH (22), HTTP (80) and HTTPS (443), e.g. `ufw allow 22,80,443/tcp && ufw enable`.
- **Do not run the app as root.** The `academy` user above is the app user.
- **Env vars:** if you add any (see `.env.example`), put them in a `.env` file in the project folder on the server, or set them in the PM2 ecosystem config — never commit `.env` to GitHub.
