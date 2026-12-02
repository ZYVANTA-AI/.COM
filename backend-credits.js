// ===================================
// CREO Backend — Shared credit & login helpers
// Used by chat.js, image.js, voice.js and me.js
// ===================================

const DAILY_CREDITS = 50;
const SIGNUP_BONUS_CREDITS = 150;

// Checks a Google ID token is real and gets the signed-in user's email.
// Returns null if the token is missing or invalid.
export async function verifyGoogleToken(idToken) {
  if (!idToken) return null;

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
  );
  if (!res.ok) return null;

  const data = await res.json();
  if (!data.email) return null;

  return data; // contains data.email, data.name, data.picture
}

// Gets the user's row from the database.
// - New user → gets 150 signup-bonus credits.
// - Returning user whose last reset was NOT today → gets 50 fresh credits.
// - Returning user already reset today → keeps whatever credits are left.
export async function getOrCreateUser(db, email) {
  const today = new Date().toISOString().slice(0, 10); // e.g. "2026-12-02"

  let user = await db
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first();

  if (!user) {
    await db
      .prepare(
        "INSERT INTO users (email, credits, last_reset_date) VALUES (?, ?, ?)"
      )
      .bind(email, SIGNUP_BONUS_CREDITS, today)
      .run();

    user = await db
      .prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first();
  } else if (user.last_reset_date !== today) {
    await db
      .prepare(
        "UPDATE users SET credits = ?, last_reset_date = ? WHERE email = ?"
      )
      .bind(DAILY_CREDITS, today, email)
      .run();

    user = await db
      .prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first();
  }

  return user;
}

// Removes credits after a tool is successfully used.
export async function deductCredit(db, email, amount = 1) {
  await db
    .prepare("UPDATE users SET credits = credits - ? WHERE email = ?")
    .bind(amount, email)
    .run();
}
