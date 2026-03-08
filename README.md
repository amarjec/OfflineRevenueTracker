# Offline Revenue Tracker (Expo + React Native)

100% offline-first daily ledger app for sales and expenses with SQLite storage and minimalist large-type UI.

## Stack
- Expo managed workflow
- React Native UI
- SQLite: `expo-sqlite`
- Background jobs: `expo-task-manager` + `expo-background-fetch`
- Local storage markers: `@react-native-async-storage/async-storage`

## Features
- No login/logout/authentication
- App opens directly to Home
- Offline schema:
  - `transactions`
  - `transaction_items`
  - `expenses`
- Home screen:
  - summary card -> modal
  - chronological today list of sales + expenses
  - visual-only trend graph (no numbers, no axis labels, no points)
  - tap sale to add/edit optional profit later
- Add Sale:
  - dynamic item rows
  - payment mode (`Cash`, `Udhar`, `Online`)
  - free-text beneficiary name field shown only for `Online`
  - optional total profit input
- Add Expense:
  - description + amount
- Email reports via Brevo REST API (`fetch` POST to `https://api.brevo.com/v3/smtp/email`)
  - Daily at/after 10 PM
  - Monthly on last day at/after 10 PM with exactly 31 rows (days 1-31)
  - Yearly on March 31 at/after 10 PM for Apr-Mar FY with exactly 12 rows

## Project Structure

```
OfflineRevenueTracker/
  App.js
  app.json
  package.json
  babel.config.js
  src/
    App.js
    constants/theme.js
    components/
      FieldInput.js
      PrimaryButton.js
      ScreenContainer.js
      SummaryModal.js
      TrendGraph.js
    db/
      database.js
      repositories.js
    navigation/
      AppNavigator.js
    screens/
      HomeScreen.js
      AddSaleScreen.js
      AddExpenseScreen.js
    services/
      config.js
      brevo.js
      reportTemplates.js
      reportScheduler.js
      background.js
    utils/
      date.js
```

## Brevo Configuration
Edit `src/services/config.js`:
- `BREVO_API_KEY`
- `REPORT_FROM_EMAIL`, `REPORT_FROM_NAME`
- `REPORT_TO_EMAIL`, `REPORT_TO_NAME`

## Install & Run (Expo)
```bash
cd /Users/mac/Developer/OfflineRevenueTracker
rm -rf node_modules package-lock.json
npm install
npx expo start
```

For native builds:
```bash
npx expo run:android
npx expo run:ios
```

## Background Task Note
- Background execution timing is controlled by iOS/Android.
- Scheduler also runs on app launch and app foreground to avoid missed sends.
- Duplicate emails are prevented with local `AsyncStorage` marker keys.
- For reliable background fetch behavior, use a development build or production build (not Expo Go).
