import { firebaseConfig } from "./config.js";

import { initializeApp, getApps, getApp } from
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const SIMULATION_ADMIN_UID = "Q82VSoAMsKRtFFd3EHec1Ieokv23";

const ADMIN_UID = "Q82VSoAMsKRtFFd3EHec1Ieokv23";

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

const $ = (selector) => document.querySelector(selector);

let activeTab = "stats";

const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

function addAdminStyles() {
  if ($("#adminStyles")) return;

  const style = document.createElement("style");
  style.id = "adminStyles";

  style.textContent = `
    #adminOpen {
      position:fixed;
      right:20px;
      bottom:20px;
      z-index:9998;
      border:1px solid #d8b45d;
      border-radius:14px;
      padding:14px 20px;
      background:#17251c;
      color:#f5d46b;
      font-weight:800;
      cursor:pointer;
      box-shadow:0 8px 30px #0005;
    }

    #adminOverlay {
      position:fixed;
      inset:0;
      z-index:9999;
      display:none;
      background:#080d0ae8;
      padding:20px;
      overflow:auto;
      color:#f5f5f0;
      font-family:Arial,sans-serif;
    }

    #adminPanel {
      max-width:1200px;
      min-height:80vh;
      margin:20px auto;
      padding:24px;
      border:1px solid #405344;
      border-radius:22px;
      background:#142019;
      box-shadow:0 20px 70px #0008;
    }

    .admin-top {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:15px;
      flex-wrap:wrap;
      margin-bottom:22px;
    }

    .admin-top h2 {
      margin:0;
      color:#f5d46b;
      font-size:26px;
    }

    .admin-tabs {
      display:flex;
      flex-wrap:wrap;
      gap:8px;
      margin-bottom:22px;
    }

    .admin-tabs button,
    .admin-btn {
      border:1px solid #526b57;
      border-radius:10px;
      padding:10px 14px;
      background:#203528;
      color:white;
      cursor:pointer;
      font-weight:700;
    }

    .admin-tabs button.active,
    .admin-btn.primary {
      background:#b72d2d;
      border-color:#d94b43;
    }

    .admin-btn.danger {
      background:#642525;
      border-color:#a33;
    }

    .admin-content {
      overflow-x:auto;
    }

    .admin-table {
      width:100%;
      border-collapse:collapse;
      min-width:650px;
    }

    .admin-table th,
    .admin-table td {
      padding:13px 10px;
      border-bottom:1px solid #34463a;
      text-align:left;
      vertical-align:middle;
    }

    .admin-table th {
      color:#f5d46b;
    }

    .admin-table input,
    .admin-table select,
    .admin-field {
      width:100%;
      box-sizing:border-box;
      padding:11px;
      border:1px solid #526b57;
      border-radius:9px;
      background:#0e1711;
      color:white;
    }

    .admin-cards {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(170px,1fr));
      gap:14px;
    }

    .admin-card {
      padding:20px;
      border:1px solid #405344;
      border-radius:15px;
      background:#1d3024;
    }

    .admin-card strong {
      display:block;
      margin-top:10px;
      color:#f5d46b;
      font-size:30px;
    }

    .admin-empty {
      padding:30px;
      text-align:center;
      color:#b8c5ba;
    }

    .admin-actions {
      display:flex;
      flex-wrap:wrap;
      gap:7px;
    }

    .admin-status {
      min-width:130px;
      padding:8px;
      border:1px solid #526b57;
      border-radius:8px;
      background:#0e1711;
      color:white;
    }

    @media(max-width:600px) {
      #adminOverlay { padding:5px; }
      #adminPanel { padding:14px; margin:5px auto; }
      .admin-top h2 { font-size:21px; }
      #adminOpen { right:12px; bottom:12px; }
    }
  `;

  document.head.appendChild(style);
}

function createAdminInterface() {
  if ($("#adminOpen")) return;

  const button = document.createElement("button");
  button.id = "adminOpen";
  button.textContent = "⚙ Админ-панель";

  button.addEventListener("click", () => {
    $("#adminOverlay").style.display = "block";
    loadTab(activeTab);
  });

  document.body.appendChild(button);

  const overlay = document.createElement("div");
  overlay.id = "adminOverlay";

  overlay.innerHTML = `
    <div id="adminPanel">
      <div class="admin-top">
        <h2>⚙ Горное мясо — управление</h2>
        <button class="admin-btn danger" id="adminClose">Закрыть ✕</button>
      </div>

      <div class="admin-tabs">
        <button data-tab="stats">Статистика</button>
        <button data-tab="products">Товары</button>
        <button data-tab="orders">Заказы</button>
        <button data-tab="reviews">Отзывы</button>
        <button data-tab="users">Клиенты</button>
        <button data-tab="announcements">Объявления</button>
        <div class="admin-content" id="adminContent">
      </div>

      <div class="admin-content" id="adminContent">
        Загружаем панель...
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  $("#adminClose").addEventListener("click", () => {
    overlay.style.display = "none";
  });

  overlay.addEventListener("click", event => {
    if (event.target === overlay) {
      overlay.style.display = "none";
    }
  });

  overlay.querySelectorAll("[data-tab]").forEach(button => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      loadTab(activeTab);
    });
  });
}

function setContent(html) {
  $("#adminContent").innerHTML = html;
}

async function getCollection(name) {
  const snapshot = await getDocs(collection(db, name));

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

async function loadTab(tab) {
  activeTab = tab;

  document.querySelectorAll(".admin-tabs button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tab === tab
    );
  });

  setContent('<div class="admin-empty">Загружаем данные...</div>');

  try {
    if (tab === "stats") await renderStats();
    if (tab === "products") await renderProducts();
    if (tab === "orders") await renderOrders();
    if (tab === "reviews") await renderReviews();
    if (tab === "users") await renderUsers();
    if (tab === "announcements") await renderAnnouncements();
  } catch (error) {
    console.error("Admin error:", error);

    setContent(`
      <div class="admin-empty">
        Не удалось загрузить данные.<br>
        ${escapeHTML(error.message)}
      </div>
    `);
  }
}

/* СТАТИСТИКА */

async function renderStats() {
  const [products, orders, reviews, users] = await Promise.all([
    getCollection("products"),
    getCollection("orders"),
    getCollection("reviews"),
    getCollection("users")
  ]);

  const completed = orders.filter(order =>
    ["completed", "done", "Выполнен", "Завершён"].includes(order.status)
  ).length;

  setContent(`
    <div class="admin-cards">
      <div class="admin-card">Товаров<strong>${products.length}</strong></div>
      <div class="admin-card">Всего заказов<strong>${orders.length}</strong></div>
      <div class="admin-card">Выполнено заказов<strong>${completed}</strong></div>
      <div class="admin-card">Отзывов<strong>${reviews.length}</strong></div>
      <div class="admin-card">Клиентов<strong>${users.length}</strong></div>
    </div>
  `);
}

/* ТОВАРЫ */

async function renderProducts() {
  const products = await getCollection("products");

  setContent(`
    <button class="admin-btn primary" id="addProduct">
      + Добавить товар
    </button>

    <table class="admin-table">
      <thead>
        <tr>
          <th>Название</th>
          <th>Категория</th>
          <th>Цена</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(product => `
          <tr>
            <td>${escapeHTML(product.name || product.title || "Без названия")}</td>
            <td>${escapeHTML(product.category || "—")}</td>
            <td>${escapeHTML(product.price || "Цена по запросу")}</td>
            <td>
              <div class="admin-actions">
                <button class="admin-btn" data-edit-product="${escapeHTML(product.id)}">Изменить</button>
                <button class="admin-btn danger" data-delete-product="${escapeHTML(product.id)}">Удалить</button>
              </div>
            </td>
          </tr>
        `).join("") || `
          <tr><td colspan="4" class="admin-empty">Товаров пока нет в базе</td></tr>
        `}
      </tbody>
    </table>
  `);

  $("#addProduct").addEventListener("click", addProduct);

  document.querySelectorAll("[data-edit-product]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item =>
        item.id === button.dataset.editProduct
      );

      editProduct(product);
    });
  });

  document.querySelectorAll("[data-delete-product]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Удалить этот товар?")) return;

      await deleteDoc(doc(db, "products", button.dataset.deleteProduct));
      await renderProducts();
    });
  });
}

async function addProduct() {
  const name = prompt("Название товара:");
  if (!name?.trim()) return;

  const category = prompt("Категория товара:") || "Другое";
  const image = prompt("Ссылка на фотографию товара:") || "";
  const description = prompt("Описание товара:") || "";
  const unit = prompt("Единица измерения (кг, шт.):") || "шт.";

  await setDoc(doc(collection(db, "products")), {
    name: name.trim(),
    category,
    image,
    description,
    unit,
    price: "Цена по запросу",
    available: true,
    createdAt: serverTimestamp()
  });

  await renderProducts();
}

async function editProduct(product) {
  const name = prompt("Название товара:", product.name || product.title || "");
  if (!name?.trim()) return;

  const category = prompt("Категория:", product.category || "") ?? product.category;
  const image = prompt("Ссылка на фото:", product.image || product.imageUrl || "") ?? product.image;
  const description = prompt("Описание:", product.description || "") ?? product.description;
  const unit = prompt("Единица измерения:", product.unit || "шт.") ?? product.unit;

  await updateDoc(doc(db, "products", product.id), {
    name: name.trim(),
    category,
    image,
    description,
    unit,
    updatedAt: serverTimestamp()
  });

  await renderProducts();
}

/* ЗАКАЗЫ */

async function renderOrders() {
  const orders = await getCollection("orders");

  setContent(`
    <table class="admin-table">
      <thead>
        <tr>
          <th>Номер</th>
          <th>Клиент</th>
          <th>Телефон</th>
          <th>Сумма</th>
          <th>Статус</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(order => `
          <tr>
            <td>${escapeHTML(order.id.slice(0, 8))}</td>
            <td>${escapeHTML(order.name || order.customerName || "—")}</td>
            <td>${escapeHTML(order.phone || "—")}</td>
            <td>${escapeHTML(order.total ?? "—")}</td>
            <td>
              <select class="admin-status" data-order-status="${escapeHTML(order.id)}">
                ${[
                  "Новый",
                  "Принят",
                  "Готовится",
                  "Готов к выдаче",
                  "Выполнен",
                  "Отменён"
                ].map(status => `
                  <option value="${status}" ${
                    order.status === status ? "selected" : ""
                  }>${status}</option>
                `).join("")}
              </select>
            </td>
          </tr>
        `).join("") || `
          <tr><td colspan="5" class="admin-empty">Заказов пока нет</td></tr>
        `}
      </tbody>
    </table>
  `);

  document.querySelectorAll("[data-order-status]").forEach(select => {
    select.addEventListener("change", async () => {
      await updateDoc(
        doc(db, "orders", select.dataset.orderStatus),
        {
          status: select.value,
          updatedAt: serverTimestamp()
        }
      );
    });
  });
}

/* ОТЗЫВЫ */

async function renderReviews() {
  const reviews = await getCollection("reviews");

  setContent(`
    <table class="admin-table">
      <thead>
        <tr>
          <th>Автор</th>
          <th>Отзыв</th>
          <th>Статус</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        ${reviews.map(review => `
          <tr>
            <td>${escapeHTML(review.name || review.userName || "Клиент")}</td>
            <td>${escapeHTML(review.text || review.message || "")}</td>
            <td>${review.approved ? "Опубликован" : "Скрыт"}</td>
            <td>
              <div class="admin-actions">
                <button class="admin-btn" data-approve-review="${escapeHTML(review.id)}">
                  ${review.approved ? "Скрыть" : "Опубликовать"}
                </button>
                <button class="admin-btn" data-reply-review="${escapeHTML(review.id)}">Ответить</button>
                <button class="admin-btn danger" data-delete-review="${escapeHTML(review.id)}">Удалить</button>
              </div>
            </td>
          </tr>
        `).join("") || `
          <tr><td colspan="4" class="admin-empty">Отзывов пока нет</td></tr>
        `}
      </tbody>
    </table>
  `);

  document.querySelectorAll("[data-approve-review]").forEach(button => {
    button.addEventListener("click", async () => {
      const review = reviews.find(item => item.id === button.dataset.approveReview);

      await updateDoc(doc(db, "reviews", review.id), {
        approved: !review.approved,
        updatedAt: serverTimestamp()
      });

      await renderReviews();
    });
  });

  document.querySelectorAll("[data-reply-review]").forEach(button => {
    button.addEventListener("click", async () => {
      const reply = prompt("Напиши ответ магазина:");

      if (reply === null) return;

      await updateDoc(doc(db, "reviews", button.dataset.replyReview), {
        adminReply: reply,
        replyAt: serverTimestamp()
      });

      await renderReviews();
    });
  });

  document.querySelectorAll("[data-delete-review]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Удалить отзыв?")) return;

      await deleteDoc(doc(db, "reviews", button.dataset.deleteReview));
      await renderReviews();
    });
  });
}

/* КЛИЕНТЫ */

async function renderUsers() {
  const users = await getCollection("users");

  setContent(`
    <table class="admin-table">
      <thead>
        <tr>
          <th>Имя</th>
          <th>Телефон</th>
          <th>Почта</th>
          <th>ID</th>
        </tr>
      </thead>
      <tbody>
        ${users.map(user => `
          <tr>
            <td>${escapeHTML(user.name || user.displayName || "—")}</td>
            <td>${escapeHTML(user.phone || "—")}</td>
            <td>${escapeHTML(user.email || "—")}</td>
            <td>${escapeHTML(user.id)}</td>
          </tr>
        `).join("") || `
          <tr><td colspan="4" class="admin-empty">Клиентов пока нет</td></tr>
        `}
      </tbody>
    </table>
  `);
}

/* ОБЪЯВЛЕНИЯ */

async function renderAnnouncements() {
  const announcements = await getCollection("announcements");

  setContent(`
    <button class="admin-btn primary" id="addAnnouncement">
      + Новое объявление
    </button>

    <table class="admin-table">
      <thead>
        <tr>
          <th>Заголовок</th>
          <th>Текст</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        ${announcements.map(item => `
          <tr>
            <td>${escapeHTML(item.title || "")}</td>
            <td>${escapeHTML(item.text || "")}</td>
            <td>
              <button class="admin-btn danger" data-delete-announcement="${escapeHTML(item.id)}">
                Удалить
              </button>
            </td>
          </tr>
        `).join("") || `
          <tr><td colspan="3" class="admin-empty">Объявлений пока нет</td></tr>
        `}
      </tbody>
    </table>
  `);

  $("#addAnnouncement").addEventListener("click", async () => {
    const title = prompt("Заголовок объявления:");
    if (!title?.trim()) return;

    const text = prompt("Текст объявления:");
    if (!text?.trim()) return;

    await setDoc(doc(collection(db, "announcements")), {
      title: title.trim(),
      text: text.trim(),
      createdAt: serverTimestamp(),
      active: true
    });

    await renderAnnouncements();
  });

  document.querySelectorAll("[data-delete-announcement]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Удалить объявление?")) return;

      await deleteDoc(
        doc(db, "announcements", button.dataset.deleteAnnouncement)
      );

      await renderAnnouncements();
    });
  });
}

/* ПРОВЕРКА АДМИНИСТРАТОРА */

addAdminStyles();

onAuthStateChanged(auth, user => {
  const oldButton = $("#adminOpen");
  const oldOverlay = $("#adminOverlay");

  if (oldButton) oldButton.remove();
  if (oldOverlay) oldOverlay.remove();

  if (!user || user.uid !== ADMIN_UID) return;

  createAdminInterface();
});

async function setSimulationState(active) {
  const user = auth.currentUser;

  if (!user || user.uid !== SIMULATION_ADMIN_UID) {
    alert("Нет доступа");
    return;
  }

  try {
    await setDoc(doc(db, "siteEffects", "global"), {
      active,
      startedAt: serverTimestamp(),
      startedBy: user.uid
    });

    alert(active
      ? "Демонстрация запущена"
      : "Демонстрация отменена");
  } catch (error) {
    console.error(error);
    alert("Ошибка: " + error.message);
  }
}

document.addEventListener("click", event => {
  if (event.target.id === "startSimulation") {
    setSimulationState(true);
  }

  if (event.target.id === "stopSimulation") {
    setSimulationState(false);
  }
});
document.addEventListener("keydown", event => {
  if (
    event.ctrlKey &&
    event.shiftKey &&
    event.code === "KeyM"
  ) {
    event.preventDefault();

    if (auth.currentUser?.uid === SIMULATION_ADMIN_UID) {
      setSimulationState(true);
    }
  }
});
