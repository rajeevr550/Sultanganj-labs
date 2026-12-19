# Sultanganj Labs

Official website and Android app for **Sultanganj Labs** — Blood Sample Home Collection & Complete Diagnostics (Sultanganj, Bhagalpur, Bihar · Pin 813213).

## Direct Android APK Download

- **Download Latest APK (Direct Link):**  
  [Download sultanganj-labs.apk](https://github.com/rajeevr550/Sultanganj-labs/releases/latest/download/sultanganj-labs.apk)

- **Package ID:** `com.aistudio.sultanganjlab.krtmvx`
- **Updates Existing App:** Yes — the package name and signing keystore stay identical, and `versionCode` is bumped (`v1.2`, `versionCode 3`), so installing this APK updates your already-installed app directly without uninstalling.

## Live Website

- **Customer Booking Website:** https://sultanganjlab.online

## Enabling Firebase & Google Sign-In in GitHub Builds

If you want online Google Sign-In and Firestore bookings active inside the GitHub-built APK:
1. Open your GitHub repository → **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Name: `GOOGLE_SERVICES_JSON`
4. Value: paste the contents of `app/google-services.json`
5. Re-run the **Build Sultanganj Labs APK** workflow from the **Actions** tab.
