# Quick Start Guide - ImageTools

Get your website running in 5 minutes!

## ⚡ Fast Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Server
```bash
npm start
```

### 3. Open Browser
```
http://localhost:3000
```

## 🔧 Before Deploying

### Must Update These Files:

1. **sitemap.xml** - Replace `https://yoursite.com` with your domain
2. **robots.txt** - Update sitemap URL
3. **All HTML files** - Replace `https://yoursite.com` in:
   - Meta tags (og:url, canonical)
   - Open Graph tags
   - Twitter cards

4. **JavaScript files** - Update API endpoints:
   - `public/jpg-to-png.html`
   - `public/png-to-jpg.html`
   - `public/image-compressor.html`
   - `public/image-resizer.html`
   - `public/jpg-to-webp.html`

   Change:
   ```javascript
   fetch('/api/jpg-to-png', {
   ```
   
   To:
   ```javascript
   fetch('https://your-backend.onrender.com/api/jpg-to-png', {
   ```

## 📋 Testing Checklist

- [ ] Homepage loads
- [ ] All 5 tools work (upload, convert, download)
- [ ] Mobile responsive
- [ ] File deletion works (wait 10 min or check server logs)
- [ ] Error messages show correctly
- [ ] Loading indicators work

## 🚀 Deploy

1. **Backend**: Follow `DEPLOYMENT.md` → Deploy to Render
2. **Frontend**: Follow `DEPLOYMENT.md` → Deploy to Vercel
3. **Update**: API endpoints in frontend files

## 📊 Next Steps

1. Set up Google Search Console
2. Set up Google Analytics
3. Follow `GROWTH_PLAN.md` for SEO
4. Apply for AdSense (after 100+ daily visitors)

## ❓ Need Help?

- **Setup**: See `README.md`
- **Deployment**: See `DEPLOYMENT.md`
- **SEO**: See `GROWTH_PLAN.md`
- **Scaling**: See `PROGRAMMATIC_SEO.md`
- **Monetization**: See `MONETIZATION.md`
- **Mistakes**: See `COMMON_MISTAKES.md`

---

**That's it! You're ready to launch!** 🎉

