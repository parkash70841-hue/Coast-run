# Coast Run Android project

This is an Android Studio project wrapping the supplied Coast Run HTML game in a landscape, immersive Android WebView.

## Build an APK using GitHub Actions
1. Create a GitHub repository and upload the **contents** of this folder to its root.
2. Open the repository's **Actions** tab.
3. Select **Build Coast Run APK** and press **Run workflow** (or push to `main`).
4. When the workflow completes, open its run and download the `Coast-Run-debug-APK` artifact.
5. Extract the ZIP and install `app-debug.apk` on Android. Allow installation from that source if Android asks.

## Important notes
- Package ID: `com.om.coastrun`.
- The HTML game is bundled in the APK, but the current game HTML references Three.js and Google Fonts from CDNs. Those resources need an internet connection unless they have already been cached by the WebView. Therefore fully offline 3D play is **not guaranteed** in this build.
- Friend play in the HTML remains limited to the features implemented by the game; this wrapper does not create live multiplayer servers or cloud accounts.
- This is a debug APK workflow. A signed release APK/AAB requires a signing key and secure signing configuration.
