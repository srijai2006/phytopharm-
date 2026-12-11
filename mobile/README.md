# PhytoPharm Bridge — React Native + Expo Android App

Native React Native (Expo SDK 58) Android application synced with your Supabase database (`profiles`, `prescriptions`, `consultations`) and PhytoPharm Bridge data.

## Option 1: Scan QR Code for Standalone Android APK (Recommended)
1. Open the hosted QR & Download page from your phone or PC:
   https://srijai2006.github.io/phytopharm-/mobile-app/
2. Scan the QR code with your Android camera / Google Lens, or tap **Download Android APK (`phytopharm-bridge.apk`)**.
3. Allow installation from your browser when prompted and open **PhytoPharm Bridge**.

## Option 2: Live Developer Preview with Expo Go QR Code
1. Install **Expo Go** from the Google Play Store on your Android device.
2. Create `mobile/.env.local` (copied from `mobile/.env.example`) with your Supabase URL & Anon Key.
3. Run:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
   *(If your phone and PC are on different Wi-Fi networks, run `npx expo start --tunnel`.)*
4. Scan the QR code printed in your terminal using **Expo Go** on Android.
