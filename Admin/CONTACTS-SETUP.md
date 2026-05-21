# 📧 Contact Form Admin Panel - Setup Guide

## ✅ What's Been Set Up

Your contact form submissions are now integrated with the admin panel!

### Files in Place:
- ✅ `Admin/contacts.html` - Admin page to view contact submissions
- ✅ `server/contact/save-contact.php` - API to save contacts
- ✅ `server/contact/get-contacts.php` - API to retrieve contacts
- ✅ `server/config/contacts-table.sql` - Database schema
- ✅ `Home/home.js` - Form sends data to database

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Create Database Table

Open this URL in your browser:
```
http://your-domain.com/server/config/setup-contacts.html
```
Or for local development:
```
http://localhost/VF_Zonixtec/server/config/setup-contacts.html
```

Click the "Create Contacts Table" button.

### Step 2: Test Contact Form

1. Go to your home page
2. Scroll to "Get In Touch" section
3. Fill out and submit the form
4. You should see a success popup

### Step 3: View in Admin Panel

1. Login to admin: `http://your-domain.com/Admin/login.html`
2. Click "Contact Submissions" in the sidebar
3. View all contact form submissions!

---

## 📊 Admin Panel Features

### Contact Submissions Page (`Admin/contacts.html`)

**Statistics Dashboard:**
- Total Submissions
- New (unread)
- Read
- Responded

**Filter Options:**
- All contacts
- New only
- Read only
- Responded
- Archived

**Actions:**
- View full contact details
- See submission date/time
- View IP address
- Email/phone are clickable links

**Table Columns:**
- Date submitted
- Name
- Email (clickable mailto link)
- Phone (clickable tel link)
- Subject
- Status badge
- View button

---

## 🔗 Navigation

The admin sidebar now includes:
- 🏠 Dashboard
- ✉️ **Contact Submissions** (NEW!)
- 💼 Job Application
- 📅 Bookings
- 💬 Chatbot Conversations

---

## 📡 How It Works

### When a visitor submits the contact form:

1. **Frontend (home.js):**
   - Validates all fields
   - Sends data to `server/contact/save-contact.php`
   - Shows success modal on success
   - Also saves to localStorage as backup

2. **Backend (save-contact.php):**
   - Validates data again (server-side)
   - Saves to MySQL database
   - Returns JSON response

3. **Admin Panel (contacts.html):**
   - Fetches data from `server/contact/get-contacts.php`
   - Displays in sortable table
   - Updates statistics
   - Allows filtering by status

---

## 🗄️ Database Schema

```sql
contacts
├── id (PRIMARY KEY, AUTO_INCREMENT)
├── name (VARCHAR 100)
├── email (VARCHAR 100)
├── phone (VARCHAR 20)
├── subject (VARCHAR 200)
├── message (TEXT)
├── ip_address (VARCHAR 45)
├── status (ENUM: new, read, responded, archived)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

---

## 🔐 Security Features

✅ Server-side validation
✅ SQL injection prevention (PDO prepared statements)
✅ CORS headers configured
✅ IP address logging
✅ Required fields validation
✅ Email format validation
✅ Phone number validation (10 digits)

---

## 🧪 Testing

### Test the API directly:

**Save Contact:**
```bash
curl -X POST https://your-domain.com/server/contact/save-contact.php \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "subject": "Test Subject",
    "message": "This is a test message"
  }'
```

**Get Contacts:**
```bash
curl https://your-domain.com/server/contact/get-contacts.php
```

---

## 🎨 Admin Panel Styling

The contacts page uses the same styling as other admin pages:
- Responsive design (mobile-friendly)
- Bootstrap 5 for modals
- Font Awesome icons
- Sidebar navigation
- Status badges with colors
- Clickable email/phone links

---

## 📱 Mobile Support

✅ Responsive table
✅ Sidebar toggle for mobile
✅ Touch-friendly buttons
✅ Optimized for small screens

---

## 🔄 Future Enhancements (Optional)

Consider adding:
- Mark as read/responded functionality
- Reply to contact from admin panel
- Export contacts to CSV
- Search/filter by name or email
- Email notifications for new submissions
- Bulk actions (delete multiple)
- Notes/comments on each contact

---

## 📞 Support

If you need help:
1. Check browser console (F12) for errors
2. Verify database connection in `server/config/db.php`
3. Ensure the contacts table exists
4. Check PHP error logs

---

## ✨ You're All Set!

Your contact form is now fully integrated with the admin panel. 

**To view contact submissions:**
1. Login to admin
2. Click "Contact Submissions" 
3. View, filter, and manage all inquiries!

**Form URL:** Home page → "Get In Touch" section
**Admin URL:** `Admin/contacts.html`

🎉 Everything is working and ready to use!
