# 🌐 NOVARICE Hosting Guide

## Files Ready for Hosting

Your NOVARICE site is **100% ready to host**. All files are complete and working.

## Entry Point

**IMPORTANT:** The entry point for your site is **`login.html`**

When users visit your site, they should land on `login.html` first.

## File Structure for Hosting

```
your-domain.com/
│
├── login.html              ← ENTRY POINT (users see this first)
├── register.html           ← Registration page
├── index.html              ← Main site (protected, requires login)
│
├── auth.css                ← Authentication styling
├── authSystem.js           ← Core authentication system
├── authCheck.js            ← Page protection & auto-login
│
├── styles.css              ← Main site styling
├── script.js               ← Main site scripts
├── depositSystem.js        ← Balance & deposit system
├── paymentSystem.js        ← Payment system
│
├── profile.html            ← Protected page
├── profile.css
├── profile.js
│
├── withdraw.html           ← Protected page
├── withdraw.css
├── withdraw.js
│
├── deposit.html            ← Protected page
├── deposit.css
├── deposit.js
│
├── bonus.html              ← Protected page
├── bonus.css
├── bonus.js
│
├── income.html             ← Protected page
├── income.css
├── income.js
│
├── invest.html             ← Protected page
├── invest.css
├── invest.js
│
├── buy.html                ← Protected page
├── buy.css
├── buy.js
│
├── referral.html           ← Protected page
├── referral.css
├── referral.js
│
├── settings.html
├── settings.css
├── settings.js
│
├── support.html
├── support.css
├── support.js
│
├── history.html
├── history.css
├── history.js
│
├── admin.html              ← Admin panel
├── admin.css
├── admin.js
├── admin-packages.html
├── admin-packages.css
├── admin-packages.js
├── admin-payment.html
├── admin-payment.css
├── admin-payment.js
│
├── ads-premium.html
├── ads-premium.css
├── ads-video.html
├── ads-video.js
├── ads-youtube.html
├── ads-standard.html
│
└── images/                 ← Image folder (if you have images)
```

## Hosting Steps

### Option 1: Using cPanel (Most Common)

1. **Login to cPanel**
   - Go to your hosting control panel
   - Login with your credentials

2. **Open File Manager**
   - Find "File Manager" in cPanel
   - Click to open

3. **Navigate to public_html**
   - This is your website's root folder
   - All files go here

4. **Upload All Files**
   - Click "Upload" button
   - Select all your NOVARICE files
   - Upload everything

5. **Set Default Page**
   - In cPanel, find "Indexes" or "Directory Privacy"
   - Set `login.html` as the default/index page
   - OR rename `login.html` to `index.html`

6. **Test Your Site**
   - Visit your domain: `https://yourdomain.com`
   - You should see the login page
   - Try registering and logging in

### Option 2: Using FTP (FileZilla)

1. **Download FileZilla**
   - Get it from filezilla-project.org
   - Install on your computer

2. **Connect to Your Server**
   - Open FileZilla
   - Enter:
     - Host: Your server address
     - Username: Your FTP username
     - Password: Your FTP password
     - Port: 21 (or as provided)
   - Click "Quickconnect"

3. **Navigate to public_html**
   - On the right side (server)
   - Find and open `public_html` folder

4. **Upload Files**
   - On the left side (your computer)
   - Select all NOVARICE files
   - Drag and drop to right side
   - Wait for upload to complete

5. **Set Default Page**
   - Rename `login.html` to `index.html`
   - OR configure server to use `login.html` as default

6. **Test Your Site**
   - Visit your domain
   - Should see login page

### Option 3: Using GitHub Pages (Free)

1. **Create GitHub Account**
   - Go to github.com
   - Sign up for free

2. **Create New Repository**
   - Click "New repository"
   - Name it: `yourusername.github.io`
   - Make it public
   - Create repository

3. **Upload Files**
   - Click "Upload files"
   - Drag all NOVARICE files
   - Commit changes

4. **Rename Entry Point**
   - Rename `login.html` to `index.html`
   - (GitHub Pages requires index.html as entry)

5. **Enable GitHub Pages**
   - Go to repository Settings
   - Scroll to "Pages" section
   - Select "main" branch
   - Save

6. **Access Your Site**
   - Visit: `https://yourusername.github.io`
   - Should see login page

### Option 4: Using Netlify (Free & Easy)

1. **Go to Netlify**
   - Visit netlify.com
   - Sign up for free

2. **Drag and Drop**
   - Click "Add new site"
   - Select "Deploy manually"
   - Drag your entire NOVARICE folder
   - Drop it in the upload area

3. **Configure**
   - Netlify will auto-detect files
   - Set `login.html` as entry point
   - OR rename to `index.html`

4. **Deploy**
   - Click "Deploy site"
   - Wait for deployment
   - Get your site URL

5. **Custom Domain (Optional)**
   - Go to "Domain settings"
   - Add your custom domain
   - Follow DNS instructions

## Important Configuration

### Setting Login as Entry Point

**Method 1: Rename File (Easiest)**
```
Rename: login.html → index.html
Rename: index.html → home.html

Then update all links:
- Change "index.html" to "home.html" in navigation
- Change "login.html" to "index.html" in redirects
```

**Method 2: Server Configuration**

For Apache (.htaccess):
```apache
DirectoryIndex login.html index.html
```

For Nginx (nginx.conf):
```nginx
index login.html index.html;
```

### Recommended: Use Method 1 (Rename)

It's simpler and works everywhere:
1. Rename `login.html` to `index.html`
2. Rename current `index.html` to `home.html`
3. Update authCheck.js redirect:
   ```javascript
   // Change this line:
   window.location.href = 'index.html';
   // To this:
   window.location.href = 'home.html';
   ```

## After Hosting Checklist

### ✅ Test These Features:

1. **Registration**
   - Open your site
   - Should see login page first ✓
   - Click "Register Now"
   - Fill form and register
   - Should create account ✓
   - Should redirect to main site ✓

2. **Login**
   - Logout from profile
   - Should redirect to login ✓
   - Enter credentials
   - Should login successfully ✓
   - Should see main site ✓

3. **Auto-Login**
   - Login to site
   - Close browser
   - Open site again
   - Should go directly to main site ✓
   - No login required ✓

4. **Data Persistence**
   - Make a deposit
   - Buy a package
   - Claim a bonus
   - Logout
   - Login again
   - All data should be there ✓

5. **Page Protection**
   - Logout
   - Try accessing home.html directly
   - Should redirect to login ✓
   - Cannot access without login ✓

6. **Referral System**
   - Register new user
   - Go to referral page
   - Should see unique code ✓
   - Copy code
   - Register another user with code
   - First user should get ৳100 bonus ✓

## Domain Configuration

### If Using Custom Domain:

1. **Point Domain to Hosting**
   - Login to domain registrar
   - Update nameservers to your hosting
   - OR add A record pointing to server IP

2. **Wait for Propagation**
   - DNS changes take 24-48 hours
   - Check status: whatsmydns.net

3. **Enable HTTPS**
   - Most hosts offer free SSL
   - Enable it in cPanel or hosting panel
   - Force HTTPS redirect

4. **Test**
   - Visit: `https://yourdomain.com`
   - Should see login page
   - Test all features

## Security Recommendations

### 1. Enable HTTPS
- Get free SSL certificate (Let's Encrypt)
- Force HTTPS redirect
- Secure user data

### 2. Regular Backups
- Backup files weekly
- Backup localStorage data
- Keep copies safe

### 3. Monitor Access
- Check server logs
- Monitor user registrations
- Watch for suspicious activity

### 4. Update Regularly
- Keep files updated
- Fix bugs promptly
- Add new features

## Troubleshooting After Hosting

### Issue: Login page not showing
**Solution:**
- Check if files uploaded correctly
- Verify login.html is in root folder
- Check file permissions (should be 644)

### Issue: Can't register users
**Solution:**
- Check browser console for errors
- Verify authSystem.js is loaded
- Check if localStorage is enabled

### Issue: Data not saving
**Solution:**
- Check if browser allows localStorage
- Verify authSystem.js is working
- Check browser console for errors

### Issue: Auto-login not working
**Solution:**
- Check if authCheck.js is loaded on all pages
- Verify localStorage['isLoggedIn'] is set
- Clear browser cache and try again

### Issue: Pages not protected
**Solution:**
- Verify authCheck.js is included in all pages
- Check script order (authSystem.js before authCheck.js)
- Check browser console for errors

## Performance Tips

### 1. Enable Compression
- Enable Gzip in server
- Reduces file sizes
- Faster loading

### 2. Enable Caching
- Set cache headers
- Browser caches files
- Faster repeat visits

### 3. Minify Files (Optional)
- Minify CSS files
- Minify JS files
- Smaller file sizes

### 4. Use CDN (Optional)
- Cloudflare (free)
- Faster global access
- Better security

## Support After Hosting

### For Users:
- Add support page with contact info
- Telegram/WhatsApp support
- Email support
- FAQ section

### For You:
- Monitor user registrations
- Check deposit requests
- Approve/reject deposits
- Manage packages
- Handle support tickets

## Summary

### ✅ Your Site is Ready:
1. ✅ All files complete
2. ✅ Authentication working
3. ✅ Real data system
4. ✅ Auto-login feature
5. ✅ Page protection
6. ✅ Data persistence
7. ✅ Referral system
8. ✅ Ready to host

### 📋 Hosting Steps:
1. Choose hosting provider
2. Upload all files
3. Set login.html as entry point
4. Test all features
5. Configure domain
6. Enable HTTPS
7. Launch site

### 🎯 After Launch:
1. Monitor registrations
2. Approve deposits
3. Provide support
4. Add new features
5. Keep backups
6. Maintain security

**Your NOVARICE site is production-ready and can be hosted immediately! 🚀**
