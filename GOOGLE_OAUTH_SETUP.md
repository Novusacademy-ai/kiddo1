# Google OAuth Setup Guide for Novus Academy AI

## Step 1: Create Google OAuth Credentials

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Create a new project or select an existing one

2. **Enable Required APIs**
   - Go to "APIs & Services" → "Library"
   - Search for and enable:
     - Google+ API
     - Google Identity API

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Set the name: "Novus Academy AI"

4. **Configure Authorized Redirect URIs**
   Add these URLs to "Authorized redirect URIs":
   ```
   https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```

5. **Save and Copy Credentials**
   - Copy the **Client ID** 
   - Copy the **Client Secret**

## Step 2: Configure Supabase

1. **Go to your Supabase Dashboard**
   - Visit: https://supabase.com/dashboard/project/tberlaovjgcjaxrlgztg

2. **Navigate to Authentication**
   - Click "Authentication" in the sidebar
   - Go to "Providers" tab

3. **Enable Google Provider**
   - Find "Google" in the list
   - Toggle it to "Enabled"
   - Paste your **Client ID** from Google Cloud Console
   - Paste your **Client Secret** from Google Cloud Console
   - Click "Save"

## Step 3: Update Environment Variables

Add these to your `.env` file (already configured in your project):
```env
VITE_SUPABASE_URL=https://tberlaovjgcjaxrlgztg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiZXJsYW92amdjamF4cmxnenRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAwNjYwMDksImV4cCI6MjA2NTY0MjAwOX0.wBBFwTxLGuYoVCHoyodvYVaFJDRc9zeVherzYIHWU1A
```

## Step 4: Test the Integration

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Test Google Sign-in**:
   - Go to the login page
   - Click "Continue with Google"
   - Complete the OAuth flow
   - You should be redirected back to your app

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**
   - Make sure the redirect URI in Google Cloud Console exactly matches:
   - `https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback`

2. **"OAuth client not found" error**
   - Double-check that you've saved the Client ID and Secret in Supabase
   - Ensure the Google provider is enabled in Supabase

3. **"Access blocked" error**
   - Make sure your Google Cloud project has the required APIs enabled
   - Check that your OAuth consent screen is configured

### Verification Steps:

1. ✅ Google Cloud project created
2. ✅ OAuth 2.0 credentials created
3. ✅ Redirect URIs configured
4. ✅ Supabase Google provider enabled
5. ✅ Client ID and Secret added to Supabase
6. ✅ Environment variables set

## Production Deployment

For production (Vercel), add your production domain to:

1. **Google Cloud Console** redirect URIs:
   ```
   https://your-app-name.vercel.app/auth/callback
   ```

2. **Supabase** site URL (in Settings → General):
   ```
   https://your-app-name.vercel.app
   ```

## Security Notes

- Never commit your Client Secret to version control
- Use environment variables for all sensitive data
- Regularly rotate your OAuth credentials
- Monitor OAuth usage in Google Cloud Console