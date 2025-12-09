# Authentication System - Demo Credentials

## Overview
The Water Monitoring System now includes role-based authentication with three user types:

## Demo User Accounts

### 1. Admin (Full Access)
- **Username:** `admin@cwc.gov.in`
- **Password:** `Admin@123`
- **Name:** Admin
- **Email:** admin@cwc.gov.in
- **Permissions:**
  - ✅ View dashboard
  - ✅ View all submissions
  - ✅ Manage users
  - ✅ Full administration access
  - ❌ View reports (reports are for analysts only)
  - ❌ Submit field data (admins manage, not submit)

### 2. Supervisor
- **Username:** `supervisor@cwc.gov.in`
- **Password:** `Super@123`
- **Name:** Supervisor
- **Email:** supervisor@cwc.gov.in
- **Permissions:**
  - ✅ Submit field data
  - ✅ View own submissions
  - ✅ View dashboard
  - ✅ View reports
  - ✅ View all submissions
  - ❌ Manage users

### 3. Analyst
- **Username:** `analyst@cwc.gov.in`
- **Password:** `Analyst@123`
- **Name:** Analyst
- **Email:** analyst@cwc.gov.in
- **Permissions:**
  - ✅ View dashboard
  - ✅ View reports
  - ✅ View all submissions (read-only)
  - ✅ Data visualization
  - ✅ Report generation
  - ❌ Submit field data
  - ❌ Submissions page access
  - ❌ Manage users (No Administration access)

## Features

### Login Page
- Clean, professional design with government branding
- Centered login card with demo credentials below the sign-in button
- Click any credential card to auto-fill the login form
- Real-time validation and error messages

### Security
- Session persistence using localStorage
- Protected routes with automatic redirect to login
- Permission-based access control
- Logout functionality

### User Interface
- User info displayed in header with name and role
- Dynamic sidebar menu based on user permissions
- Role-specific navigation items
- Logout button in user dropdown menu

## Usage

1. Navigate to `/login` or the app will redirect you automatically
2. Click on any demo credential card to auto-fill
3. Click "Sign In" to authenticate
4. You'll be redirected to the appropriate dashboard based on your role
5. Menu items will show/hide based on your permissions

## Database Structure

The mock database is located in `src/lib/auth.ts` and includes:
- User profiles with credentials
- Role definitions
- Permission mappings

For production, replace the mock authentication with a real backend API.
