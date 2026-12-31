# Doomed Combat Android release (base ae9544e)

Pinned game source: exact approved `ae9544e` game files, checked by SHA-256 manifest. Overlay only integrates native ads + privacy controls and strips dev progression mocks; other game logic/CSS/model assets remain unchanged.

Requirements: Android SDK 36/build-tools 36, JDK 21, Node/npm. The Gradle wrapper downloads 8.14.3; Capacitor 8.6.3 and GMA (legacy) 25.6.0, UMP 4.0.0 are pinned.

From this directory:
1. `npm ci`
2. `python3 sync_web.py --web-root ..` (the approved repo root; do not regenerate from other game revisions).
3. Set JAVA_HOME, ANDROID_HOME. Run `cd android && ./gradlew :app:assembleDebug :app:bundleRelease`.

Debug APK uses Google's sample app/banner/interstitial/reward IDs, debug signing, no real ad traffic. Release AAB uses Bojo's actual IDs. UMP status is checked each launch; no ads until consent permits. Banner is a separate native 320x50dp footer limited to menu routes and removed before fights; interstitial only after two distinct completed matches, >=two since last ad and >=60 seconds since last presentation; rewarded only from actual earned callback. The privacy link and UMP-required choices are accessible in Controls.

For release signing, use a private JSON credentials file *outside this source directory*, with keys `keystore` (absolute path), `alias`, `store_password`, `key_password`. `python3 sign_bundle.py --credentials /private/path/credentials.json --output /path/to/final.aab`. Never commit signing keys or passwords. If Play has a registered upload key, that key must be used.
