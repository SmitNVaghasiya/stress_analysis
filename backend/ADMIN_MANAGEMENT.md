# Admin Account Management

This document describes how to securely manage admin accounts for the Stress Analysis AI System.

## Security Improvements

The previous version of this application automatically created a default admin account with a hardcoded password (`123456`). This approach has been removed for security reasons and replaced with a more secure process.

## Creating Admin Accounts

To create a new admin account, use the secure CLI script:

```bash
cd backend
python scripts/create_admin.py --email admin@yourcompany.com [--permission-level full-access]
```

### Parameters

- `--email` (required): The email address for the admin account
- `--permission-level` (optional): Either `read-only` or `full-access` (default: `full-access`)

### Password Requirements

The script will prompt you to enter a password that must meet the following requirements:
- At least 8 characters long
- Contains at least one uppercase letter
- Contains at least one lowercase letter
- Contains at least one digit
- Contains at least one special character

### Security Features

1. **No Default Accounts**: No accounts are created automatically
2. **Secure Password Storage**: Passwords are hashed using bcrypt
3. **Password Complexity**: Enforced during creation
4. **First Login Password Reset**: New accounts are required to change their password on first login
5. **Secure CLI**: Passwords are entered securely without being displayed on screen

## Password Management

### Changing Passwords

Admins can change their passwords from the dashboard:
1. Log in to the admin dashboard
2. Click on "Change Password" in the sidebar
3. Enter current password and new password
4. Confirm new password

### Forgot Password

If an admin forgets their password:
1. Go to the admin login page
2. Click "Forgot Password?"
3. Enter the email address associated with the account
4. Follow the password reset process

### Password Reset Requirements

When an admin account is created or when a password reset is requested:
- The user will be required to change their password on first login
- Password complexity requirements are enforced
- No passwords are sent in plain text

## Permission Levels

There are two permission levels for admin accounts:

1. **full-access**: Can create new admins, view all data, and manage the system
2. **read-only**: Can view data but cannot make changes or create new admins

## Best Practices

1. **Use Strong Passwords**: Always use complex, unique passwords for admin accounts
2. **Limit Full-Access Accounts**: Only create full-access accounts when necessary
3. **Regular Password Updates**: Change passwords periodically
4. **Secure Environment Variables**: Keep JWT_SECRET and database credentials secure
5. **Monitor Access Logs**: Regularly check authentication logs for suspicious activity

## Troubleshooting

### Admin Account Creation Issues

If you encounter issues creating admin accounts:

1. Verify MongoDB connection settings in `.env`
2. Ensure you're running the script from the `backend` directory
3. Check that all required dependencies are installed
4. Verify the email address format is valid

### Login Issues

If admins cannot log in:

1. Verify the account exists in the database
2. Check that the password meets complexity requirements
3. Ensure the JWT_SECRET is properly configured
4. Check backend logs for authentication errors

### Password Reset Issues

If password reset is not working:

1. Verify the email address exists in the system
2. Check that the new password meets requirements
3. Ensure the account is not locked or disabled