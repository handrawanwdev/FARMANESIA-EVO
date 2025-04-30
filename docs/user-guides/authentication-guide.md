# Authentication Guide

## Overview

This guide explains the authentication process for FARMANESIA-EVO, including login, logout, password reset, and understanding user roles and permissions.

## Login Process

### Step 1: Access the Login Page

1. Navigate to your FARMANESIA-EVO installation URL
2. If not already redirected, click "Login" in the top-right corner
3. The login page features our red-orange gradient header and secure form

![Login Page](./assets/screenshots/login-page.png)
*Screenshot: The login page showing email and password fields with the red-orange gradient header*

### Step 2: Enter Your Credentials

1. Enter your registered email address
2. Enter your password
3. Click the "Login" button (styled with our red-orange gradient)

![Entering Credentials](./assets/screenshots/login-credentials.png)
*Screenshot: Login form with filled credentials*

### Step 3: Two-Factor Authentication (If Enabled)

If your account has two-factor authentication enabled:

1. After entering your credentials, you'll be prompted for a verification code
2. Enter the code from your authentication app or from the SMS sent to your registered phone
3. Click "Verify" to complete the login process

![Two-Factor Authentication](./assets/screenshots/2fa-screen.png)
*Screenshot: Two-factor authentication screen with code entry field*

## Forgotten Password Recovery

### Step 1: Request Password Reset

1. On the login page, click "Forgot password?"
2. Enter your registered email address
3. Click the "Reset Password" button

![Password Reset Request](./assets/screenshots/forgot-password.png)
*Screenshot: Forgot password screen with email entry*

### Step 2: Check Your Email

1. Check your registered email account for a message from FARMANESIA-EVO
2. Open the email and click the "Reset Password" link

![Password Reset Email](./assets/screenshots/reset-email.png)
*Screenshot: Example of password reset email*

### Step 3: Create a New Password

1. Enter your new password (must be at least 8 characters with a mix of letters, numbers, and symbols)
2. Confirm your new password by typing it again
3. Click "Submit" to save your new password

![New Password Form](./assets/screenshots/new-password.png)
*Screenshot: New password creation form*

## User Roles and Access Levels

FARMANESIA-EVO uses a role-based access control system to determine what features and data each user can access.

### Main Roles

| Role | Access Level | Description |
|------|-------------|-------------|
| Admin | Full access | Can access all modules and settings, including user management |
| Pharmacist | High | Can access inventory, finance, and pharmacy operations |
| Cashier | Medium | Access to POS, basic inventory, and customer management |
| Inventory | Medium | Access to inventory management and stock operations |
| Manager | High | Access to reports, analytics, and staff management |

![Role Selection](./assets/screenshots/role-selection.png)
*Screenshot: User role selection in the admin panel*

### Permissions Within Roles

Each role has specific permissions that can be customized:

1. Read permissions: Allow viewing data without changing it
2. Write permissions: Allow creating and updating data
3. Delete permissions: Allow removing data
4. Admin permissions: Allow changing settings and configurations

![Permission Management](./assets/screenshots/permissions.png)
*Screenshot: Permission management screen in the admin panel*

## Security Best Practices

### Password Guidelines

- Use a strong, unique password of at least 12 characters
- Include uppercase letters, lowercase letters, numbers, and special characters
- Do not reuse passwords from other sites
- Change your password every 90 days

### Session Management

- Your session will automatically expire after 30 minutes of inactivity
- Always click "Logout" when you're done using the system
- Avoid using FARMANESIA-EVO on public or shared computers

![Session Timeout](./assets/screenshots/session-timeout.png)
*Screenshot: Session timeout warning notification*

### Two-Factor Authentication

We strongly recommend enabling two-factor authentication for all users:

1. Go to your profile settings
2. Select "Security"
3. Click "Enable Two-Factor Authentication"
4. Follow the prompts to set up with your authentication app

![Enabling 2FA](./assets/screenshots/enable-2fa.png)
*Screenshot: Two-factor authentication setup screen*

## Troubleshooting Login Issues

| Issue | Solution |
|-------|----------|
| Forgotten password | Use the "Forgot password?" link on the login page |
| Account locked | Contact your system administrator after 5 failed login attempts |
| Session expired | Log in again with your credentials |
| Browser issues | Clear your browser cache or try a different browser |

## Need Help?

If you encounter any issues with the authentication process, please contact:

- Technical support: support@farmanesia.com
- Phone support: +62-21-555-1234 (weekdays 8 AM - 5 PM WIB)
- In-app live chat: Click the chat icon in the bottom-right corner

---

*This guide is part of the FARMANESIA-EVO documentation. Last updated: April 30, 2025.*
