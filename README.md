# BookManagementFirebase

Simple Book Management Web App using Firebase Firestore.

## Features
- Add books (title, author, price, cover image URL)
- Realtime sync with Firestore (onSnapshot)
- Update author via modal
- Delete book
- Seed demo books
- Clear all books (Firestore)

## How to use
1. Clone or download repository.
2. Open project in VS Code.
3. Replace the `firebaseConfig` object in `app.js` with your Firebase project's config.
   - Go to Firebase Console → Project Settings → Your apps → SDK config
4. Open `index.html` using Live Server or your browser.
5. Use **Seed Demo Books** to add sample entries, or add books using the form.

## Deploy / Submit
- Push to GitHub and submit your repository link (example):
  `https://github.com/poonamgupta0270-cmyk/BookManagementFirebase`

## Notes
- This project uses Firestore in test mode for ease of development. For production, secure your Firestore rules.
