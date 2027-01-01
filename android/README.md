# IDพร้อม Android

IDพร้อม opens the existing mobile site in the user's browser through Android Custom Tabs. A browser without Custom Tabs can still open the site. The app shows a retry screen when Android cannot open a browser.

Use JDK 17, Gradle 8.13, Android SDK Platform 36, and Android Build Tools 36.0.0. From the repository root:

```sh
gradle --project-dir android :app:assembleDebug
```

The Android preview workflow also builds and verifies the APK. The signed preview uses `com.idpromth.app.preview` for device testing. The preview runs the live site's checkout, so use an existing entitlement when testing downloads without another payment.

The Google Play closed-test release uses `com.idpromth.app` and opens `/android-alpha/` for testing the photo workflow. For a store release that sells photos or generation credits, the in-app purchase path needs Google Play Billing and server-side purchase verification. The debug APK is for device testing.
