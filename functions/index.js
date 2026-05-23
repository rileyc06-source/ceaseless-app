const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

/**
 * Test scheduled function
 * Runs every 1 minute in Firebase Cloud
 */
exports.checkReminders = functions.pubsub
  .schedule("every 1 minutes")
  .onRun(async (context) => {
    console.log("🔥 checkReminders running...");

    // We are not sending notifications yet.
    // This is just proving scheduling works.

    return null;
  });

