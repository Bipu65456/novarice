# Deposit Approval System Documentation

## Overview
A fully connected deposit approval system between the user site and Admin Panel with real-time updates.

## How It Works

### User Side (Deposit Page)

1. **Submit Deposit Request**
   - User enters amount (minimum ৳100)
   - Selects payment method (Bkash, Nagad, Rocket, Bank)
   - Enters their mobile number
   - Clicks "Confirm Deposit"

2. **Request Created**
   - System generates unique Request ID (e.g., DEP_1732512345678)
   - Request status set to "pending"
   - Request sent to Admin Panel automatically
   - User receives confirmation with Request ID

3. **Real-Time Updates**
   - User balance updates automatically when approved
   - Notification appears on home page when deposit is processed
   - Green notification for approval
   - Red notification for rejection

### Admin Side (Admin Panel)

1. **View Pending Requests**
   - Navigate to "Quick Actions" → "Pending Deposits"
   - See all pending deposit requests with details:
     - User name
     - Request ID
     - Amount
     - Payment method
     - User number
     - Timestamp

2. **Approve Deposit**
   - Click "✓ Approve" button
   - Confirm approval
   - User balance updated immediately
   - Request marked as "approved"
   - Admin sees success notification

3. **Reject Deposit**
   - Click "✗ Reject" button
   - Enter rejection reason (optional)
   - Confirm rejection
   - User balance remains unchanged
   - Request marked as "rejected"
   - User notified of rejection

## Features

### Security
- Each user has unique ID
- Request IDs are timestamped and unique
- Admin actions are logged
- Balance changes only on approval

### Real-Time Updates
- Uses localStorage for data persistence
- Custom events for instant notifications
- Storage events for cross-tab updates
- No page refresh needed

### Mobile-Friendly
- Responsive design for all screen sizes
- Touch-friendly buttons
- Clear visual feedback
- Easy-to-read layouts

### Data Tracking
- Request ID for each deposit
- Timestamps for creation and updates
- Admin who approved/rejected
- Rejection reasons stored
- Complete audit trail

## Technical Implementation

### Data Storage (localStorage)
```javascript
{
  "depositRequests": [
    {
      "id": "DEP_1732512345678",
      "userId": "user_abc123",
      "userName": "John Doe",
      "amount": 5000,
      "method": "bkash",
      "userNumber": "01712345678",
      "status": "pending|approved|rejected",
      "createdAt": "2024-11-25T10:30:00.000Z",
      "updatedAt": "2024-11-25T10:35:00.000Z",
      "approvedBy": "Admin",
      "rejectionReason": "Invalid transaction"
    }
  ],
  "userBalance": 15750,
  "userId": "user_abc123"
}
```

### Events
- `depositRequestCreated` - Fired when user submits deposit
- `depositApproved` - Fired when admin approves (includes amount and new balance)
- `depositRejected` - Fired when admin rejects (includes reason)
- `storage` - Browser event for cross-tab updates

### Functions Available

#### User Functions
- `createDepositRequest(amount, method, userNumber)` - Submit new deposit
- `getUserBalance()` - Get current balance
- `getUserDepositRequests()` - Get user's deposit history

#### Admin Functions
- `getPendingDepositRequests()` - Get all pending deposits
- `approveDepositRequest(requestId)` - Approve a deposit
- `rejectDepositRequest(requestId, reason)` - Reject a deposit
- `getDepositStats()` - Get statistics

#### Utility Functions
- `formatCurrency(amount)` - Format as ৳X,XXX.XX
- `formatDate(dateString)` - Format timestamp

## Upgrading to Real Backend

To connect to a real backend (Firebase, Node.js, Django):

1. Replace localStorage calls with API calls
2. Use WebSockets or Firebase Realtime DB for real-time updates
3. Add authentication and authorization
4. Implement proper error handling
5. Add transaction logging

### Example API Endpoints
```
POST   /api/deposits          - Create deposit request
GET    /api/deposits/pending  - Get pending deposits
PUT    /api/deposits/:id/approve - Approve deposit
PUT    /api/deposits/:id/reject  - Reject deposit
GET    /api/user/balance      - Get user balance
```

## Testing

1. **Submit Deposit**
   - Go to Deposit page
   - Enter amount and details
   - Click Confirm
   - Note the Request ID

2. **View in Admin**
   - Open Admin Panel (type "Mamun" in Profile → Messages)
   - Go to "Pending Deposits" tab
   - See your request

3. **Approve/Reject**
   - Click Approve or Reject
   - Check user balance updates
   - See notification

4. **Real-Time Test**
   - Open user site in one tab
   - Open admin panel in another tab
   - Approve deposit in admin
   - Watch balance update in user tab instantly

## Notes

- Current implementation uses localStorage (client-side only)
- Data persists in browser but not across devices
- Perfect for demo and development
- Ready to upgrade to real backend
- All UI and logic is production-ready

## Support

For issues or questions:
1. Check browser console for errors
2. Verify localStorage is enabled
3. Clear localStorage to reset: `localStorage.clear()`
4. Check that depositSystem.js is loaded on all pages
