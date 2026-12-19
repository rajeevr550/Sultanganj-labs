# Sultanganj Labs

Official website and Android app for **Sultanganj Labs** — Blood Sample Home Collection & Complete Diagnostics (Sultanganj, Bhagalpur, Bihar · Pin 813213).

## Direct Android APK Download

- **Download Latest APK (Direct Link):**  
  [Download sultanganj-labs.apk](https://github.com/rajeevr550/Sultanganj-labs/releases/latest/download/sultanganj-labs.apk)

- **Package ID:** `com.aistudio.sultanganjlab.krtmvx`
- **Updates Existing App:** Yes — the package name and signing keystore stay identical, and `versionCode` is bumped (`v1.6`, `versionCode 7`), so installing this APK updates your already-installed app directly without uninstalling.

## Live Website

- **Customer Booking Website:** https://sultanganjlab.online

## Enabling Firebase & Google Sign-In in GitHub Builds

If you want online Google Sign-In, Firestore bookings, and in-place updates active inside the GitHub-built APK:
1. Open your GitHub repository → **Settings → Secrets and variables → Actions**
2. Add two repository secrets:
   - **`GOOGLE_SERVICES_JSON`**: paste the contents of `app/google-services.json`
   - **`DEBUG_KEYSTORE_BASE64`**: paste the contents of `debug.keystore.base64` (keeps the same signing SHA-1 for Google Sign-In and direct updates)
3. Re-run the **Build Sultanganj Labs APK** workflow from the **Actions** tab.
