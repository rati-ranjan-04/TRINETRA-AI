# OAuth Configuration Guide for TRINETRA AI

## Issue: "OAuth params not found"

This error occurs when the required OAuth environment variables are not properly configured.

## Required Environment Variables

The following environment variables MUST be set for OAuth to work:

### Frontend (Client-side)
- `VITE_OAUTH_PORTAL_URL` - The Manus OAuth portal URL (e.g., `https://auth.manus.im`)
- `VITE_APP_ID` - Your application ID from Manus

### Backend (Server-side)
- `OAUTH_SERVER_URL` - The Manus OAuth server URL (e.g., `https://api.manus.im`)
- `VITE_APP_ID` - Your application ID (same as frontend)
- `JWT_SECRET` - Secret key for JWT token signing

## Setup Instructions

### 1. In Manus Management UI

1. Go to **Settings → Secrets**
2. Add or verify these environment variables:
   - `VITE_OAUTH_PORTAL_URL`: Set to your Manus OAuth portal URL
   - `VITE_APP_ID`: Set to your application ID
   - `OAUTH_SERVER_URL`: Set to your Manus OAuth server URL
   - `JWT_SECRET`: Set to a secure random string

### 2. Verify Configuration

Check that all variables are properly set:

```bash
# Backend check
echo $OAUTH_SERVER_URL
echo $VITE_APP_ID
echo $JWT_SECRET

# Frontend check (in browser console)
console.log(import.meta.env.VITE_OAUTH_PORTAL_URL)
console.log(import.meta.env.VITE_APP_ID)
```

### 3. Restart Dev Server

After updating environment variables:

```bash
# Stop the current dev server
# Restart it to pick up new environment variables
pnpm dev
```

## Troubleshooting

### Error: "VITE_OAUTH_PORTAL_URL not found"

**Solution:** Add `VITE_OAUTH_PORTAL_URL` to your environment variables in the Manus Management UI.

### Error: "VITE_APP_ID not found"

**Solution:** Add `VITE_APP_ID` to your environment variables. This should match your Manus application ID.

### Error: "OAuth callback failed"

**Solution:** Ensure `OAUTH_SERVER_URL` and `JWT_SECRET` are properly configured on the backend.

### Login redirects to blank page

**Solution:** Check browser console for errors. Verify that:
1. All OAuth URLs are correct
2. The redirect URI matches your application configuration
3. CORS is properly configured

## Default Manus Configuration

If you're using Manus's built-in OAuth:

- `VITE_OAUTH_PORTAL_URL`: `https://auth.manus.im`
- `OAUTH_SERVER_URL`: `https://api.manus.im`
- `VITE_APP_ID`: Your Manus project ID

These are automatically configured by the Manus platform, so you typically don't need to set them manually.

## Testing OAuth Flow

1. Click "Get Started" or "Login" button
2. You should be redirected to the Manus login portal
3. After authentication, you'll be redirected back to `/api/oauth/callback`
4. If successful, you'll be logged in and redirected to the dashboard

## Security Notes

- `JWT_SECRET` should be a strong, random string (minimum 32 characters)
- Never commit OAuth secrets to version control
- Use environment variables for all sensitive configuration
- Rotate `JWT_SECRET` periodically
- Ensure HTTPS is used for all OAuth URLs in production

## Additional Resources

- [Manus OAuth Documentation](https://docs.manus.im/oauth)
- [TRINETRA AI GitHub Repository](https://github.com/rati-ranjan-04/TRINETRA-AI)
- [tRPC Authentication Guide](https://trpc.io/docs/server/middleware)
