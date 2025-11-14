// This file is intentionally left blank.
// The primary Firebase initialization now happens in `client-provider.tsx` to ensure
// it only runs on the client-side, preventing server-side execution conflicts.
// The `FirebaseProvider` in that file wraps the application and provides the necessary
// Firebase services (app, auth, firestore) via context.

// For server-side operations (e.g., in Server Actions), a temporary, separate
// Firebase app instance is initialized directly within the action file to ensure
// thread-safety and avoid conflicts. See `src/app/actions.ts` for an example.
