# Deployment Guide - ImageTools Website

This guide covers deploying your ImageTools website to production using Vercel (frontend) and Render (backend).

## 🎯 Deployment Strategy

- **Frontend (Static Files)**: Vercel (Free tier, fast CDN)
- **Backend (Node.js Server)**: Render (Free tier, easy setup)

## 📋 Pre-Deployment Checklist

1. ✅ Replace all `https://yoursite.com` with your actual domain
2. ✅ Update sitemap.xml with your domain
3. ✅ Update robots.txt with your domain
4. ✅ Test all tools locally
5. ✅ Ensure all dependencies are in package.json

## 🚀 Part 1: Deploy Backend to Render

### Step 1: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up for a free account (GitHub login recommended)

### Step 2: Create New Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub repository (or use manual deploy)

### Step 3: Configure Service

**Settings:**
- **Name**: `imagetools-backend` (or your choice)
- **Environment**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Plan**: Free (or paid for better performance)

**Environment Variables** (Add these):
```
NODE_ENV=production
PORT=10000
```

### Step 4: Deploy

1. Click "Create Web Service"
2. Wait for build to complete (2-5 minutes)
3. Copy your service URL (e.g., `https://imagetools-backend.onrender.com`)

### Step 5: Update CORS (if needed)

If you get CORS errors, update `server.js`:

```javascript
app.use(cors({
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com']
}));
```

## 🌐 Part 2: Deploy Frontend to Vercel

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub (recommended)

### Step 2: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

### Step 3: Deploy via Dashboard

1. Click "Add New Project"
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: Other
   - **Root Directory**: `./public`
   - **Build Command**: (leave empty)
   - **Output Directory**: `./public`

### Step 4: Update API Endpoints

Before deploying, update all API calls in JavaScript files:

**In all tool HTML files**, find:
```javascript
fetch('/api/jpg-to-png', {
```

Replace with your Render backend URL:
```javascript
fetch('https://your-backend.onrender.com/api/jpg-to-png', {
```

**Files to update:**
- `public/jpg-to-png.html`
- `public/png-to-jpg.html`
- `public/image-compressor.html`
- `public/image-resizer.html`
- `public/jpg-to-webp.html`

### Step 5: Deploy

1. Click "Deploy"
2. Wait for deployment (1-2 minutes)
3. Your site will be live at `https://your-project.vercel.app`

## 🔧 Part 3: Custom Domain Setup

### Vercel Domain

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS instructions
4. Update all URLs in HTML files to use your domain

### Render Domain (Optional)

1. Go to Render Dashboard → Your Service → Settings
2. Add Custom Domain
3. Configure DNS as instructed

## 🔄 Part 4: Update All URLs

After deployment, update these files with your actual domain:

1. **sitemap.xml**: Replace `https://yoursite.com`
2. **robots.txt**: Update sitemap URL
3. **All HTML files**: Update Open Graph URLs and canonical URLs
4. **JavaScript files**: Update API endpoints

## 🧪 Testing After Deployment

1. ✅ Test homepage loads
2. ✅ Test each tool (upload, convert, download)
3. ✅ Test on mobile devices
4. ✅ Check sitemap.xml is accessible
5. ✅ Verify robots.txt
6. ✅ Test file deletion (wait 10 minutes)

## 🐛 Troubleshooting

### Backend Issues

**Problem**: Server crashes or times out
- **Solution**: Render free tier spins down after 15 min inactivity. Upgrade to paid or use a keep-alive service

**Problem**: CORS errors
- **Solution**: Update CORS settings in server.js

**Problem**: File upload fails
- **Solution**: Check file size limits and ensure directories exist

### Frontend Issues

**Problem**: API calls fail
- **Solution**: Verify API endpoints point to correct Render URL

**Problem**: Styles not loading
- **Solution**: Check Tailwind CDN is accessible, verify CSS file paths

**Problem**: 404 errors
- **Solution**: Check Vercel routing configuration

## 📊 Monitoring

### Render Monitoring

- View logs in Render dashboard
- Set up email alerts for crashes
- Monitor response times

### Vercel Analytics

- Enable Vercel Analytics in dashboard
- Monitor page views and performance
- Check Core Web Vitals

## 🔐 Security Checklist

- [ ] HTTPS enabled (automatic on Vercel/Render)
- [ ] CORS properly configured
- [ ] File size limits enforced
- [ ] File type validation working
- [ ] Auto-deletion functioning
- [ ] No sensitive data in code

## 💡 Performance Optimization

1. **Enable Vercel Edge Functions** (if needed for API)
2. **Use CDN** for static assets (automatic on Vercel)
3. **Optimize images** before uploading
4. **Enable compression** on Render
5. **Monitor and optimize** database queries (if added later)

## 🔄 Continuous Deployment

Both Vercel and Render support automatic deployments:
- Push to `main` branch → Auto-deploy
- Preview deployments for pull requests

## 📈 Next Steps

1. Set up Google Analytics
2. Submit sitemap to Google Search Console
3. Set up error monitoring (Sentry, etc.)
4. Configure backup strategy
5. Set up monitoring alerts

---

**Important**: Remember to update all placeholder URLs (`https://yoursite.com`) with your actual domain before going live!

