# Admin Panel Access Guide

## How to Access Admin Panel

### Method 1: Direct Access
Navigate directly to `admin.html` in your browser.

### Method 2: Secret Keyword Trigger (Secure)
1. Go to **Profile** page
2. Click on **Messages** button
3. Type the keyword: **Mamun**
4. Press Send or hit Enter
5. Admin Panel will automatically open

## Security Features
- Only the specific keyword "Mamun" triggers admin access
- Case-insensitive (mamun, MAMUN, Mamun all work)
- Visual confirmation with green notification
- 2-second delay before redirect
- System message confirms access granted

## Features
- Mobile-friendly message interface
- Real-time message display
- Smooth animations
- Secure keyword detection
- Automatic redirect to admin panel

## Customization
To change the admin keyword, edit `profile.js`:
```javascript
if (messageText.toLowerCase() === 'mamun') {
    triggerAdminPanel();
}
```

Replace 'mamun' with your desired keyword.

## Notes
- The keyword is hidden from regular users
- Only authorized personnel should know the keyword
- Messages are displayed in a clean, modern interface
- All functionality is fully responsive
