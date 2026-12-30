# IDพร้อม Android

The preview opens the existing mobile site in a Trusted Web Activity. It uses IDพร้อม's existing authentication, photo workflow, and JPG/PDF delivery.

Use JDK 17, Gradle 8.13, Android SDK Platform 36, and Android Build Tools 36.0.0. From the repository root:

```sh
gradle --project-dir android :app:assembleDebug
```

The Android preview workflow also builds and verifies the APK. The signed preview uses `com.idpromth.app.preview` for device testing. Chrome shows its address bar until a signing certificate is associated with the web origin. The preview runs the live site's checkout, so use an existing entitlement when testing downloads without another payment.

The Google Play release uses the intended application ID `com.idpromth.app`. Play App Signing's SHA-256 certificate fingerprint is needed for the site's Digital Asset Links association. For a store release that sells photos or generation credits, the in-app purchase path needs Google Play Billing and server-side purchase verification. Account deletion, Data Safety, and the store testing requirements need to be completed before the public submission. The debug APK is for device testing and is not a store release.
