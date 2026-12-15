
import { firebaseConfig } from "./config.js";

import { initializeApp, getApps, getApp } from
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth, onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  query,
  where,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const ADMIN_UID = "Q82VSoAMsKRtFFd3EHec1Ieokv23";

const app = getApps().find(item => item.name === "notifications")
  || initializeApp(firebaseConfig, "notifications");

const auth = getAuth(app);
const db = getFirestore(app);

let started = false;

function notify(title, message) {
  // Уведомление внутри сайта
  let container = document.getElementById("gmNotifications");

  if (!container) {
    container = document.createElement("div");
    container.id = "gmNotifications";
    container.style.cssText = `
      position:fixed;
      top:20px;
      right:20px;
      z-index:100000;
      display:flex;
      flex-direction:column;
      gap:10px;
      width:min(340px, calc(100vw - 40px));
    `;
    document.body.appendChild(container);
  }

  const item = document.createElement("div");
  item.style.cssText = `
    padding:17px;
    border:1px solid #d8b45d;
    border-radius:14px;
    background:#17251c;
    color:white;
    box-shadow:0 8px 30px #0007;
    font-family:Arial,sans-serif;
  `;

  const heading = document.createElement("strong");
  heading.style.color = "#f5d46b";
  heading.textContent = title;

  const text = document.createElement("div");
  text.style.marginTop = "7px";
  text.textContent = message;

  item.append(heading, text);
  container.prepend(item);

  setTimeout(() => item.remove(), 7000);

  // Системное уведомление
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body: message });
  }
}

function listen(collectionName, title, getMessage) {
  let firstLoad = true;

  onSnapshot(collection(db, collectionName), snapshot => {
    if (firstLoad) {
      firstLoad = false;
      return;
    }

    snapshot.docChanges().forEach(change => {
      if (change.type !== "added") return;

      notify(title, getMessage(change.doc.data()));
    });
  }, error => {
    console.error("Ошибка уведомлений:", error);
  });
}

function startNotifications() {
  if (started) return;
  started = true;

  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }

  listen(
    "orders",
    "🛒 Новый заказ!",
    data => `Поступил заказ от ${data.name || data.customerName || "клиента"}.`
  );

  listen(
    "reviews",
    "⭐ Новый отзыв!",
    data => `Новый отзыв от ${data.name || data.userName || "клиента"}.`
  );
}

onAuthStateChanged(auth, user => {
  if (user && user.uid === ADMIN_UID) {
    startNotifications();
  } else {
    started = false;
  }
});
