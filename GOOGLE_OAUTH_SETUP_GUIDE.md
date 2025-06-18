# 🚀 Google OAuth Setup Guide for Novus Academy AI

## The Problem
The error "tberlaovjgcjaxrlgztg.supabase.co refused to connect" means Google OAuth is not properly configured yet.

## ✅ Quick Solution: Use Email Authentication
**Your app works perfectly with email/password authentication right now!** Users can:
- Sign up with email/password
- Login with email/password  
- Access all features immediately

## 🔧 To Fix Google OAuth (Optional - 10 minutes)

### Step 1: Google Cloud Console Setup

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Create a new project or select existing one

2. **Enable Required APIs**
   - Go to "APIs & Services" → "Library"
   - Search for and enable:
     - **Google Identity API**
     - **Google+ API** (legacy but sometimes required)

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: **Web application**
   - Name: "Novus Academy AI"

4. **Configure Authorized Redirect URIs**
   Add these EXACT URLs (copy/paste carefully):
   ```
   https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```

5. **Copy Your Credentials**
   - **Client ID** (starts with numbers, ends with .googleusercontent.com)
   - **Client Secret** (random string)

### Step 2: Supabase Configuration

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard/project/tberlaovjgcjaxrlgztg

2. **Enable Google Provider**
   - Navigate: Authentication → Providers
   - Find "Google" and toggle to **Enabled**
   - Paste your **Client ID**
   - Paste your **Client Secret**
   - Click **Save**

### Step 3: OAuth Consent Screen

1. **Configure Consent Screen**
   - In Google Cloud Console: "APIs & Services" → "OAuth consent screen"
   - User Type: **External**
   - App name: "Novus Academy AI"
   - User support email: your email
   - Developer contact: your email

2. **Add Test Users (if in testing mode)**
   - Add your email address as a test user
   - This allows you to test while the app is not published

## 🧪 Test Your Setup

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Test Google Sign-in**
   - Go to login page
   - Click "Continue with Google"
   - Complete OAuth flow
   - Should redirect to dashboard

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

## 🎯 What's Working Right Now

✅ **Email/Password Sign Up** - Create accounts instantly  
✅ **Email/Password Login** - Secure authentication  
✅ **Password Reset** - Via email  
✅ **Full Dashboard Access** - All AI features  
✅ **Progress Tracking** - Saves automatically  
✅ **Responsive Design** - Works on all devices  

## 💡 Recommendation

**For immediate use**: Stick with email authentication - it's secure, fast, and fully functional.

**For later**: Set up Google OAuth when you have 10 minutes to spare.

Your learning platform is ready to use right now! 🎉

## 🌐 Production Setup

For Vercel deployment, add production redirect URI:
```
https://your-app-name.vercel.app/auth/callback
```

## 🆘 Need Help?

If you continue having issues:
1. Use email authentication (works perfectly)
2. Check browser console for detailed error messages
3. Try in incognito mode
4. Verify all URLs match exactly

Your app is fully functional without Google OAuth! 🚀