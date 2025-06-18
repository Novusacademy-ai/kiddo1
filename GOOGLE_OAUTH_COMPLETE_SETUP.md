# Complete Google OAuth Setup for Novus Academy AI

## 🚀 Quick Setup Guide

Your Supabase callback URL is: `https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback`

### Step 1: Google Cloud Console Setup (5 minutes)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Create a new project or select existing one

2. **Enable APIs**
   - Go to "APIs & Services" → "Library"
   - Enable: "Google Identity API" and "Google+ API"

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Name: "Novus Academy AI"

4. **Configure Authorized Redirect URIs**
   Add these exact URLs:
   ```
   https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```

5. **Copy Your Credentials**
   - Client ID (starts with numbers, ends with .googleusercontent.com)
   - Client Secret (random string)

### Step 2: Supabase Configuration (2 minutes)

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard/project/tberlaovjgcjaxrlgztg

2. **Enable Google Provider**
   - Navigate: Authentication → Providers
   - Find "Google" and toggle to "Enabled"
   - Paste your Client ID
   - Paste your Client Secret
   - Click "Save"

### Step 3: OAuth Consent Screen

1. **Configure Consent Screen**
   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" user type
   - Fill required fields:
     - App name: "Novus Academy AI"
     - User support email: your email
     - Developer contact: your email

2. **Add Scopes** (Optional but recommended)
   - Add: `../auth/userinfo.email`
   - Add: `../auth/userinfo.profile`

### Step 4: Test Your Setup

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Test Google Sign-in**
   - Go to login page
   - Click "Continue with Google"
   - Complete OAuth flow
   - Should redirect to dashboard

## 🔧 Environment Variables (Already Configured)

Your `.env` file should have:
```env
VITE_SUPABASE_URL=https://tberlaovjgcjaxrlgztg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiZXJsYW92amdjamF4cmxnenRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAwNjYwMDksImV4cCI6MjA2NTY0MjAwOX0.wBBFwTxLGuYoVCHoyodvYVaFJDRc9zeVherzYIHWU1A
```

## 🚨 Troubleshooting

### Common Errors:

**"redirect_uri_mismatch"**
- Ensure exact match: `https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback`
- No trailing slashes or extra characters

**"OAuth client not found"**
- Verify Client ID/Secret in Supabase
- Check Google provider is enabled

**"Access blocked"**
- Complete OAuth consent screen setup
- Add your email as test user if in testing mode

### Verification Checklist:

- [ ] Google Cloud project created
- [ ] OAuth 2.0 credentials created with correct redirect URI
- [ ] APIs enabled (Google Identity API)
- [ ] OAuth consent screen configured
- [ ] Supabase Google provider enabled
- [ ] Client ID and Secret added to Supabase
- [ ] Environment variables set

## 🌐 Production Setup

For Vercel deployment, add production redirect URI:
```
https://your-app-name.vercel.app/auth/callback
```

## 🎉 What You Get

Once setup is complete:
- ✨ One-click Google Sign-in
- 🔐 Secure OAuth flow
- 👤 Automatic user profile creation
- 🎯 Seamless redirect to dashboard
- 📱 Mobile-optimized experience

Your modern authentication system will be ready to handle thousands of users!