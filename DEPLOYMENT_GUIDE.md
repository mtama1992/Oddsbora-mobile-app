# Deployment Guide for oddsbora.co.tz

## ✅ Build Complete!

Your production build is ready in the `dist` folder. Here's how to deploy it to http://oddsbora.co.tz/

---

## 📦 What Was Built

- **Location**: `dist/` folder
- **Size**: ~628 KB total (optimized and minified)
- **Assets**: All CSS, JavaScript, and images are bundled and optimized
- **Ready for deployment**: No server management needed!

---

## 🚀 FREE Deployment Options (No Server Required!)

These platforms offer free hosting with automatic HTTPS, CDN, and custom domain support:

---

### ⭐ Option 1: Netlify (RECOMMENDED - Easiest)

**Why Netlify?** Free, automatic HTTPS, drag-and-drop deployment, custom domain support

#### Method A: Drag & Drop (Fastest - 2 minutes)

1. **Go to Netlify**
   - Visit https://app.netlify.com/drop
   - No account required for testing!

2. **Drag & Drop**
   - Drag your entire `dist` folder to the upload area
   - Wait for deployment (usually 30 seconds)
   - You'll get a URL like: `https://random-name.netlify.app`

3. **Add Custom Domain**
   - Create a free Netlify account
   - Go to Site Settings → Domain Management
   - Click "Add custom domain" → Enter `oddsbora.co.tz`
   - Update your domain's DNS records (Netlify provides instructions)

#### Method B: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy your site
netlify deploy --prod --dir=dist
```

---

### ⭐ Option 2: Vercel (Great for React Apps)

**Why Vercel?** Built for React/Vite, instant deployment, free SSL

1. **Install Vercel CLI**

   ```bash
   npm install -g vercel
   ```

2. **Deploy**

   ```bash
   # Login to Vercel
   vercel login

   # Deploy (answer prompts)
   vercel --prod
   ```

3. **Add Custom Domain**
   - Go to https://vercel.com/dashboard
   - Select your project → Settings → Domains
   - Add `oddsbora.co.tz`
   - Update DNS records as instructed

**Or use Vercel's Web Interface:**

- Go to https://vercel.com
- Sign up/Login
- Click "Add New" → "Project"
- Import from Git or drag & drop

---

### ⭐ Option 3: GitHub Pages (Free with GitHub)

**Why GitHub Pages?** Completely free, works with your existing GitHub repo

1. **Create GitHub Repository**

   ```bash
   # Initialize git (if not already)
   git init
   git add .
   git commit -m "Initial commit"

   # Create repo on GitHub and push
   git remote add origin https://github.com/yourusername/oddsbora.git
   git push -u origin main
   ```

2. **Install gh-pages**

   ```bash
   npm install -D gh-pages
   ```

3. **Add Deploy Script to package.json**

   ```json
   "scripts": {
     "deploy": "gh-pages -d dist"
   }
   ```

4. **Deploy**

   ```bash
   npm run deploy
   ```

5. **Configure Custom Domain**
   - Go to repo Settings → Pages
   - Under "Custom domain", enter `oddsbora.co.tz`
   - Update DNS records at your domain registrar

---

### ⭐ Option 4: Cloudflare Pages

**Why Cloudflare?** Fast global CDN, free SSL, excellent performance

1. **Go to Cloudflare Pages**
   - Visit https://pages.cloudflare.com
   - Sign up/Login

2. **Create New Project**
   - Click "Create a project"
   - Connect your GitHub repo OR use Direct Upload

3. **Upload Directly**
   - Choose "Direct Upload"
   - Drag & drop your `dist` folder
   - Wait for deployment

4. **Add Custom Domain**
   - If you use Cloudflare for DNS (recommended), it's automatic
   - Otherwise, update DNS records as instructed

---

### Option 5: Firebase Hosting

**Why Firebase?** Google's infrastructure, free SSL, great for apps with backend

1. **Install Firebase CLI**

   ```bash
   npm install -g firebase-tools
   ```

2. **Login & Initialize**

   ```bash
   firebase login
   firebase init hosting
   ```

3. **Configure** (when prompted):
   - Public directory: `dist`
   - Single-page app: `Yes`
   - GitHub deploys: `No` (for now)

4. **Deploy**

   ```bash
   firebase deploy
   ```

5. **Add Custom Domain**
   - Go to Firebase Console → Hosting
   - Click "Add custom domain"
   - Follow DNS instructions

---

## 🚀 Traditional Server Hosting Options

### Option 1: cPanel File Manager (Recommended for Beginners)

1. **Access cPanel**
   - Go to your hosting provider's cPanel (usually at http://oddsbora.co.tz:2083 or similar)
   - Login with your hosting credentials

2. **Navigate to File Manager**
   - Click "File Manager" in cPanel
   - Go to `public_html` folder (or `www` or `htdocs` depending on your host)

3. **Upload Files**
   - Delete any existing files in `public_html` (backup first!)
   - Upload ALL files from the `dist` folder to `public_html`
   - Make sure to include:
     - `index.html`
     - `assets/` folder
     - `.htaccess` file (from root directory)

4. **Set Permissions**
   - Right-click `.htaccess` → Set permissions to 644
   - Ensure all files are readable (644 for files, 755 for folders)

---

### Option 2: FTP/SFTP Upload

1. **Get FTP Credentials** from your hosting provider
   - Host: usually `ftp.oddsbora.co.tz` or your server IP
   - Username: your FTP username
   - Password: your FTP password
   - Port: 21 (FTP) or 22 (SFTP)

2. **Use an FTP Client** (like FileZilla, WinSCP, or Cyberduck)

   ```
   # Install FileZilla if needed
   Download from: https://filezilla-project.org/
   ```

3. **Connect and Upload**
   - Connect to your server using FTP client
   - Navigate to `public_html` (or equivalent)
   - Upload contents of `dist` folder
   - Upload `.htaccess` from project root

---

### Option 3: Command Line (SSH/SFTP)

If you have SSH access to your server:

```bash
# Connect to your server
ssh username@oddsbora.co.tz

# Navigate to web root
cd /path/to/public_html

# On your local machine, upload via SFTP
sftp username@oddsbora.co.tz
put -r dist/* /path/to/public_html/
put .htaccess /path/to/public_html/
```

---

### Option 4: Git Deployment (Advanced)

If your host supports Git:

```bash
# On your server
cd /path/to/public_html
git clone <your-repo-url> temp
cp -r temp/dist/* .
cp temp/.htaccess .
rm -rf temp
```

---

## 🌐 DNS Configuration for oddsbora.co.tz

After deploying to any platform, you need to point your domain to it:

### For Netlify/Vercel/Cloudflare/Firebase:

1. **Login to your domain registrar** (where you bought oddsbora.co.tz)
2. **Find DNS settings** (might be called DNS Management, Name Servers, or DNS Records)
3. **Add these records** (exact values provided by your hosting platform):

**Example for Netlify:**

```
Type: A Record
Name: @ (or oddsbora.co.tz)
Value: 75.2.60.5 (Netlify's IP - they'll give you the current one)

Type: CNAME Record
Name: www
Value: your-site.netlify.app
```

**The platform will give you exact DNS records to use!**

---

## 🔧 Post-Deployment Checklist

### 1. Verify File Structure

Your `public_html` should look like:

```
public_html/
├── index.html
├── .htaccess
├── assets/
│   ├── index-[hash].css
│   ├── index-[hash].js
│   ├── vendor-[hash].js
│   └── supabase-[hash].js
```

### 2. Configure Environment Variables

Make sure your `.env` file settings are configured for production:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_TWILIO_ACCOUNT_SID=your_twilio_sid
VITE_TWILIO_AUTH_TOKEN=your_twilio_token
VITE_PAYGATE_ID=your_paygate_id
```

**Important**: These should be set as environment variables on your server, not uploaded as a file!

### 3. Update Supabase Settings

In your Supabase dashboard:

- Go to Authentication → URL Configuration
- Add `http://oddsbora.co.tz` to "Site URL"
- Add `http://oddsbora.co.tz/*` to "Redirect URLs"

### 4. Test Your Deployment

Visit http://oddsbora.co.tz and verify:

- [ ] Homepage loads correctly
- [ ] Navigation works (no 404 errors)
- [ ] Authentication works
- [ ] API calls to Supabase work
- [ ] Payment integration works
- [ ] Mobile responsive design works

---

## 🔒 SSL Certificate (HTTPS)

For production, you should enable HTTPS:

### Option A: Let's Encrypt (Free)

Most cPanel hosts support "Let's Encrypt SSL" in the SSL/TLS section:

1. Go to cPanel → SSL/TLS Status
2. Select your domain → Click "Run AutoSSL"

### Option B: Manual SSL

1. Purchase SSL certificate from your provider
2. Install via cPanel → SSL/TLS → Manage SSL Sites

After SSL is enabled, your site will be accessible at: https://oddsbora.co.tz

---

## 🛠️ Rebuilding for Updates

When you make changes to your app:

```bash
# 1. Make your changes to the source code
# 2. Rebuild the production bundle
npm run build

# 3. Upload the new dist folder contents to your server
# (using any of the methods above)
```

---

## 🔍 Troubleshooting

### Issue: "404 Not Found" on routes

**Solution**: Ensure `.htaccess` file is in place and `mod_rewrite` is enabled on your server.

### Issue: "Page Not Found" after refresh

**Solution**: The `.htaccess` file redirects all routes to `index.html`. Check file permissions.

### Issue: Assets not loading

**Solution**: Check that the `base` in `vite.config.ts` is set to `'/'` and all files are uploaded.

### Issue: Environment variables not working

**Solution**: Build a new version with the correct env vars, or set them on the server.

### Issue: CORS errors

**Solution**: Configure your Supabase and API services to allow requests from `oddsbora.co.tz`.

---

## 📞 Support

If you encounter issues:

1. Check browser console for errors (F12)
2. Check server error logs in cPanel
3. Verify all files were uploaded correctly
4. Ensure file permissions are correct

---

## 🎉 Success!

Once deployed, your app will be live at:
**http://oddsbora.co.tz**

Consider setting up:

- ✅ SSL certificate (HTTPS)
- ✅ CDN (like Cloudflare) for better performance
- ✅ Automated backups
- ✅ Monitoring and analytics
