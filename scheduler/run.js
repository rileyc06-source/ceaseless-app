import admin from "firebase-admin";
import fs from "fs";

// 🔐 Firebase setup
const sa = JSON.parse(
  fs.readFileSync("./scheduler/serviceAccountKey.json")
);

admin.initializeApp({
  credential: admin.credential.cert(sa),
});

const db = admin.firestore();

// ⏰ Check if reminder is due
function isDue(time) {
  const t = new Date(time).getTime();
  return t <= Date.now();
}

async function run() {
  const snap = await db.collection("UserReminder").get();

  const due = [];

  snap.forEach((doc) => {
    const data = doc.data();

    console.log("Checking:", data);

    if (data.scheduled_time && isDue(data.scheduled_time)) {
      due.push({ id: doc.id, ...data });
    }
  });

  console.log(`Found ${due.length} due reminders`);

  for (const r of due) {
    const response = await fetch(
      "https://api.onesignal.com/notifications",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Key shjocvjfse3rnoq5emlzywpgu"
        },
        body: JSON.stringify({
          app_id: "f5b81814-0457-4014-a2bb-4a710c6edabf",
          target_channel: "push",
          included_segments: ["Subscribed Users"],
          headings: {
            en: "Ceaseless Reminder 🔔"
          },
          contents: {
            en: r.label || "Time for your reminder"
          }
        })
      }
    );

    const result = await response.json();

    console.log("🔔 Sent:", r.label);
    console.log(result);
  }
}

run();