# Support Ticket System

A simple support ticket application with USER and ADMIN roles, using session-based authentication and JSON file storage.

## Features

- **Two Roles**: USER and ADMIN
- **Session-based Authentication**: Cookie-based sessions (no JWT)
- **Password Storage**: Passwords stored as plain text (for demo purposes)
- **JSON Storage**: All data stored in a single `data.json` file
- **User Features**:
  - Submit support tickets
  - View ticket status (In Progress, Resolved, Canceled)
  - See admin notes and rejection reasons
- **Admin Features**:
  - Resolve tickets (with optional admin notes)
  - Cancel tickets (with required rejection reason)
  - User management (create, update, delete users)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Initialize data with default users:
```bash
node init-data.js
```

This creates two default accounts:
- **Admin**: username=`admin`, password=`admin123`
- **User**: username=`user`, password=`user123`

## Running the Application

Start the server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Usage

### Login
- Navigate to `http://localhost:3000/login`
- Use the default credentials or accounts created by admin

### User Flow
1. **Home Page**: Overview and instructions
2. **My Tickets Page**: 
   - Submit new tickets (title: 3-100 chars, description: 10-2000 chars)
   - View "In Progress" tickets
   - View "Resolved" and "Canceled" tickets with admin notes/reasons

### Admin Flow
1. **Users Management Page**:
   - Create new users (username, password min 6 chars, role)
   - Update user details (username, password, role, status)
   - Delete users (cannot delete own account)

## Validation Rules

- **Ticket Title**: 3-100 characters
- **Ticket Description**: 10-2000 characters
- **Rejection Reason**: Minimum 3 characters (required for cancellation)
- **Username**: Must be unique
- **Password**: Minimum 6 characters

## Security Features

- Session cookies are httpOnly
- Middleware protection:
  - `requireAuth`: Ensures user is logged in
  - `requireAdmin`: Ensures user has ADMIN role and is ACTIVE
- Users can only see their own tickets
- Admins cannot delete their own account
- **Note**: Passwords are stored as plain text for demo purposes. For production, implement proper password hashing.

## Data Storage

- All data is stored in `data.json` in the project root
- Data is loaded into memory on server start
- Changes are written synchronously to JSON file (for demo purposes)
- **Note**: For production, consider implementing file locking to prevent data corruption

## File Structure

```
.
├── server.js              # Main server file
├── storage.js             # JSON file storage module
├── middleware.js          # Authentication middleware
├── init-data.js           # Initialize default users
├── data.json              # Data storage (created on first run)
├── package.json
├── routes/
│   ├── auth.js           # Login/logout routes
│   ├── user.js           # User routes (home, tickets)
│   └── admin.js          # Admin routes (users)
└── views/
    ├── login.html
    ├── home.html
    ├── tickets.html
    └── admin-users.html
```

## Testing Checklist

- ✅ Only admin can access admin pages
- ✅ User cannot see others' tickets
- ✅ Cancel without reason fails
- ✅ Creating duplicate username fails
- ✅ Password validation (min 6 chars)
- ✅ Ticket validation (title 3-100, description 10-2000)
- ✅ Admin cannot delete own account

## Notes

- This is a demo application. For production use:
  - Implement proper file locking for JSON writes
  - Use environment variables for session keys
  - Consider using a proper database instead of JSON files
  - Add rate limiting and additional security measures
  - Implement proper error handling and logging

