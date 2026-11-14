# 📱 CodeByTushu Official Android Mobile Application

The official cross-platform mobile application for **CodeByTushu** (`com.codebytushu.app`), engineered with high-performance responsive web core and native Android Capacitor runtime.

---

## 🚀 Key Features Inside App

- **306+ LeetCode 2026 Daily Problem Solutions:** Complete multi-language solutions (Java, Python, C++, JavaScript), complexity breakdowns, and search engine.
- **Developer Academy Courses:** Structured curricula across Java, React, Full-Stack, and Python.
- **Engineering Blogs & Interactive Tools:** Visual Section Reading mode, Interactive Concept Quizzes, Study Notes, and official GitHub repository code links.
- **Official Mobile Apps Hub:** Direct APK downloads for IronTracker (Gym), HabitPulse (Routine), and QuickTask (Utility) with live coupon code verifier.
- **Developer Digital Store:** Merch, UI kits, templates with instant UPI checkout (`tushpendrakum@slc`).
- **Support & Consultation Desk:** Direct inquiry forms with automated SLA & contact routing.
- **Official Verifiable Credentials:** Live dynamic Certificate of Completion, Offer Letter, and Experience Letter.
- **Offline First Architecture:** PWA Service Worker caching + Capacitor native offline fallbacks.

---

## 🛠️ Project Structure

```text
CodeByTushu-App/
├── .github/
│   └── workflows/
│       └── android-build.yml       # Automated GitHub Actions CI/CD (Builds APK & AAB)
├── android/                        # Native Android Studio Project
│   ├── app/
│   │   ├── src/main/               # AndroidManifest.xml, icons, java code, web assets
│   │   └── build.gradle            # App-level build configuration (SDK 34)
│   ├── build.gradle                # Root project build script
│   └── gradlew                     # Gradle wrapper binary
├── www/                            # Production Web Application Assets (HTML/CSS/JS)
├── capacitor.config.json           # Capacitor configuration (appId: com.codebytushu.app)
├── package.json                    # Dependencies & build scripts
└── README.md
```

---

## 💻 Local Development Workflow

### 1. Requirements
- **Node.js:** v18+ or v20+
- **Android Studio:** Hedgehog (2023.1.1) / Iguana / Jellyfish / Ladybug or newer
- **Android SDK:** API Level 34 (Android 14)
- **Java:** JDK 17 (recommended for Gradle 8+)

### 2. Install Dependencies
```bash
npm install
```

### 3. Sync Web Assets to Android Project
Whenever you update code in `www/`:
```bash
npx cap sync android
```

### 4. Open in Android Studio
```bash
npx cap open android
```
*Or open Android Studio and choose `File > Open` -> select the `android` folder.*

---

## 🤖 GitHub Actions CI/CD Pipeline

Whenever you push to the `main` branch, the automated GitHub Actions pipeline:
1. Sets up JDK 17 & Android SDK 34.
2. Compiles a **Debug APK** (`app-debug.apk`) for instant testing.
3. Compiles a production **Release App Bundle (AAB)** (`app-release.aab`) ready for Google Play Store upload.
4. Uploads both binaries as downloadable GitHub Actions Artifacts under the run summary.

### Optional: Automatic Keystore Signing in CI/CD
To have GitHub Actions sign your release bundle automatically, add these repository secrets in GitHub (`Settings > Secrets and variables > Actions`):
- `KEYSTORE_BASE64`: Base64 encoded `.keystore` or `.jks` file.
- `KEY_ALIAS`: Keystore alias name.
- `KEYSTORE_PASSWORD`: Keystore master password.
- `KEY_PASSWORD`: Key password.

---

## 📜 License & Ownership
Copyright © 2025-2026 CodeByTushu. Developed and maintained by **Tushpendra Kumar**. All rights reserved.
