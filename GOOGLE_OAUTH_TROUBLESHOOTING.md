# Google OAuth Troubleshooting Guide

## The "refused to connect" Error

This error typically occurs when there's a mismatch in your Google OAuth configuration. Here's how to fix it:

### Step 1: Verify Your Google Cloud Console Setup

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select your project

2. **Check OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Find your OAuth 2.0 Client ID
   - Click the edit (pencil) icon

3. **Verify Authorized Redirect URIs**
   Make sure you have EXACTLY these URIs (case-sensitive):
   ```
   https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```

### Step 2: Check Supabase Configuration

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard/project/tberlaovjgcjaxrlgztg

2. **Verify Google Provider Settings**
   - Navigate: Authentication → Providers
   - Ensure Google is "Enabled"
   - Check that Client ID and Client Secret are correctly entered
   - Click "Save" after any changes

### Step 3: OAuth Consent Screen

1. **Configure Consent Screen**
   - In Google Cloud Console: "APIs & Services" → "OAuth consent screen"
   - User Type: "External"
   - App name: "Novus Academy AI"
   - Add your email as support contact

2. **Add Test Users (if in testing mode)**
   - Add your email address as a test user
   - This allows you to test while the app is not published

### Step 4: Enable Required APIs

Make sure these APIs are enabled in Google Cloud Console:
- Google Identity API
- Google+ API (legacy but sometimes required)

### Step 5: Alternative Solutions

If Google OAuth continues to fail, you can:

1. **Use Email/Password Authentication**
   - Your app already supports this
   - Users can create accounts with email/password
   - This bypasses Google OAuth entirely

2. **Check Browser Settings**
   - Disable popup blockers for your site
   - Clear browser cache and cookies
   - Try in incognito/private mode

3. **Test with Different Browsers**
   - Chrome, Firefox, Safari, Edge
   - Some browsers handle OAuth differently

### Step 6: Debug Information

Check the browser console for detailed error messages:
1. Open Developer Tools (F12)
2. Go to Console tab
3. Try Google sign-in again
4. Look for specific error messages

### Common Error Messages and Solutions:

**"popup_closed_by_user"**
- User closed the popup before completing OAuth
- Solution: Try again, don't close the popup

**"access_denied"**
- User denied permission or app not approved
- Solution: Complete OAuth consent screen setup

**"redirect_uri_mismatch"**
- Redirect URI doesn't match Google Cloud Console settings
- Solution: Double-check the exact URI in both places

**"invalid_client"**
- Client ID or Secret is incorrect
- Solution: Re-copy credentials from Google Cloud Console

### Testing Steps:

1. ✅ Try email/password login first (should work)
2. ✅ Check browser console for errors
3. ✅ Verify all URLs match exactly
4. ✅ Test in incognito mode
5. ✅ Try different browser

### Quick Fix: Use Email Authentication

If Google OAuth is still problematic, users can:
1. Click "Sign up here" instead
2. Create account with email/password
3. This provides full access to all features

The app is fully functional without Google OAuth!