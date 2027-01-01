# IDพร้อม Android

The Google Play closed-test release opens the photo editor inside the Android app. Android provides the photo picker. If the editor cannot load, the user can retry or open it in their browser.

Use JDK 17, Gradle 8.13, Android SDK Platform 36, and Android Build Tools 36.0.0. From the repository root:

```sh
gradle --project-dir android :app:assembleDebug
```

The Android preview workflow builds and verifies the APK. The signed preview uses `com.idpromth.app.preview` and opens the full storefront in the browser. The preview runs the live site's checkout, so use an existing entitlement when testing downloads without another payment.

The Google Play closed-test release uses `com.idpromth.app` and opens `/android-alpha/` for testing the photo workflow. For a store release that sells photos or generation credits, the in-app purchase path needs Google Play Billing and server-side purchase verification. The debug APK is for device testing.
