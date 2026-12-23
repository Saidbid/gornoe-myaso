
import {
  firebaseConfig,
  USE_FIREBASE,
  WHATSAPP_NUMBER
} from "./config.js";

/* =========================================
   ГОРНОЕ МЯСО — APP.JS
========================================= */

const $ = selector => document.querySelector(selector);

const productsGrid = $("#productsGrid");
const searchInput = $("#searchInput");
const categoriesElement = $("#categories");

const authModal = $("#authModal");
const cartModal = $("#cartModal");
const authForm = $("#authForm");

const authName = $("#authName");
const authPhone = $("#authPhone");
const authEmail = $("#authEmail");
const authPassword = $("#authPassword");
const authTitle = $("#authTitle");
const authMessage = $("#authMessage");
const switchAuth = $("#switchAuth");

const cartItemsElement = $("#cartItems");
const cartTotalElement = $("#cartTotal");
const orderForm = $("#orderForm");

const customerName = $("#customerName");
const customerPhone = $("#customerPhone");
const customerComment = $("#customerComment");

const reviewForm = $("#reviewForm");
const reviewName = $("#reviewName");
const reviewText = $("#reviewText");
const reviewsList = $("#reviewsList");

let db = null;
let auth = null;
let firebaseReady = false;
let currentUser = null;
let isLoginMode = false;
let selectedCategory = "Все";
let cart = [];
let userProfile = {};
let activeSlides = {};
let slideLoadTokens = {};
let galleryTouch = null;
let activeCartSlides = {};
let cartGalleryTouch = null;

try {
  cart = JSON.parse(localStorage.getItem("gornoeMeatCart") || "[]");
  if (!Array.isArray(cart)) cart = [];
} catch {
  cart = [];
}

/* =========================================
   ТОВАРЫ
========================================= */

const photo = id =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

const localPhoto = path => new URL(path, import.meta.url).href;

const products = [
  {
   id: "beef",
name: "Говядина",
category: "Мясо",
description: "Свежая говядина",
unit: "кг",
images: [
  localPhoto("../images/beef/beef-1.webp"),
  localPhoto("../images/beef/beef-2.webp"),
  localPhoto("../images/beef/beef-3.webp"),
  localPhoto("../images/beef/beef-4.webp")
]
  },
  {
    id: "lamb",
    name: "Баранина",
    category: "Мясо",
    description: "Свежая баранина",
    unit: "кг",
    images: [
      localPhoto("../images/lamb/lamb-1.webp"),
      localPhoto("../images/lamb/lamb-2.webp"),
      localPhoto("../images/lamb/lamb-3.webp"),
      localPhoto("../images/lamb/lamb-4.jpg"),
      localPhoto("../images/lamb/lamb-5.webp"),
      localPhoto("../images/lamb/lamb-6.webp")
    ]
  },
  {
    id: "tenderloin",
    name: "Вырезка (Говядина)",
    category: "Мясо",
    description: "Мясная вырезка",
    unit: "кг",
    images: [
      localPhoto("../images/images/vyrezka/vyrezka-1.webp"),
      localPhoto("../images/images/vyrezka/vyrezka-2.avif"),
      localPhoto("../images/images/vyrezka/vyrezka-3.webp")
    ]
  },
  {
    id: "minced",
    name: "Домашний фарш",
    category: "Мясо",
    description: "Свежий фарш",
    unit: "кг",
    images: [
     localPhoto("../images/farsh/farsh-1.webp"),
      localPhoto("../images/farsh/farsh-2.webp")
    ]
  },
  {
    id: "liver",
    name: "Печень",
    category: "Мясо",
    description: "Свежая печень",
    unit: "кг",
    images: [
      localPhoto("../images/pecen/pecen-1.webp"),
       localPhoto("../images/pecen/pecen-2.webp"),
       localPhoto("../images/pecen/pecen-3.webp"),
       localPhoto("../images/pecen/pecen-4.webp")
    ]
  },
  {
    id: "net-liver",
    name: "Печень в сетке",
    category: "Мясо",
    description: "Печень в жировой сетке",
    unit: "кг",
    images: [
      localPhoto("../images/pecensetke/pecensetke-1.jpg"),
      localPhoto("../images/pecensetke/pecensetke-2.webp"),
      localPhoto("../images/pecensetke/pecensetke-3.jpg")
    ]
  },
  {
    id: "chicken",
    name: "Курица",
    category: "Птица",
    description: "Свежая курица",
    unit: "кг",
    images: [
     localPhoto("../images/kur/kur-1.webp"),
      localPhoto("../images/kur/kur-2.webp"),
      localPhoto("../images/kur/kur-3.webp"),
      localPhoto("../images/kur/kur-4.webp")
    ]
  },
  {
    id: "marinated-beef",
    name: "Маринованная говядина",
    category: "Маринованное",
    description: "Говядина в маринаде",
    unit: "кг",
    images: [
     localPhoto("../images/maryngov/maryngov-1.webp"),
      localPhoto("../images/maryngov/maryngov-2.webp"),
      localPhoto("../images/maryngov/maryngov-3.webp")
    ]
  },
  {
    id: "marinated-lamb",
    name: "Маринованная баранина",
    category: "Маринованное",
    description: "Баранина в маринаде",
    unit: "кг",
    images: [
      localPhoto("../images/baranmaryn/baranmaryn-1.jpg"),
      localPhoto("../images/baranmaryn/baranmaryn-2.jpg"),
      localPhoto("../images/baranmaryn/baranmaryn-3.jpg"),
      localPhoto("../images/baranmaryn/baranmaryn-4.jpg"),
      localPhoto("../images/baranmaryn/baranmaryn-5.webp"),
    ]
  },
  {
    id: "marinated-chicken",
    name: "Маринованная курица",
    category: "Маринованное",
    description: "Курица в маринаде",
    unit: "кг",
    images: [
      localPhoto("../images/marynkur/marynkur-1.webp"),
       localPhoto("../images/marynkur/marynkur-2.webp"),
       localPhoto("../images/marynkur/marynkur-3.webp"),
       localPhoto("../images/marynkur/marynkur-4.webp")
    ]
  },
  {
    id: "lula",
    name: "Люля-кебаб",
    category: "Полуфабрикаты",
    description: "Подготовленный люля-кебаб",
    unit: "кг",
    images: [
      localPhoto("../images/lulya/lulya-1.webp"),
       localPhoto("../images/lulya/lulya-2.webp"),
      localPhoto("../images/lulya/lulya-3.webp"),
      localPhoto("../images/lulya/lulya-4.webp")
    ]
  },
  {
    id: "shashlik",
    name: "Мясо для шашлыка",
    category: "Маринованное",
    description: "Подготовленное мясо",
    unit: "кг",
    images: [
     localPhoto("../images/gotovoemyaso/gotovoemyaso-1.webp"),
      localPhoto("../images/gotovoemyaso/gotovoemyaso-2.webp"),
      localPhoto("../images/gotovoemyaso/gotovoemyaso-3.webp"),
      localPhoto("../images/gotovoemyaso/gotovoemyaso-4.webp"),
      localPhoto("../images/gotovoemyaso/gotovoemyaso-5.webp"),
      localPhoto("../images/gotovoemyaso/gotovoemyaso-6.webp"),
    ]
  },
  {
    id: "trout",
    name: "Форель",
    category: "Рыба",
    description: "Свежая форель",
    unit: "кг",
    images: [
      photo("photo-1519708227418-c8fd9a32b7a2"),
      photo("photo-1535399831218-d5bd36d1a6b3")
    ]
  },
  {
    id: "trout-steak",
    name: "Стейки форели",
    category: "Рыба",
    description: "Стейки из форели",
    unit: "кг",
    images: [
      photo("photo-1519708227418-c8fd9a32b7a2"),
      photo("photo-1535399831218-d5bd36d1a6b3")
    ]
  },
  {
    id: "salmon",
    name: "Стейки сёмги",
    category: "Рыба",
    description: "Стейки из сёмги",
    unit: "кг",
    images: [
      photo("photo-1519708227418-c8fd9a32b7a2"),
      photo("photo-1535399831218-d5bd36d1a6b3")
    ]
  },
  {
    id: "dairy",
    name: "Молочная продукция",
    category: "Молочное",
    description: "Молочная продукция и домашние заготовки",
    unit: "шт.",
    images: [
      photo("photo-1488477181946-6428a0291777"),
      photo("photo-1550583724-b2692b85b150")
    ]
  },
  {
    id: "sauce",
    name: "Домашний соус",
    category: "Соусы и специи",
    description: "Домашний соус к мясу",
    unit: "шт.",
    images: [
      photo("photo-1472476443507-c7a5948772fc"),
      photo("photo-1498837167922-ddd27525d352")
    ]
  },
  {
    id: "adjika",
    name: "Абхазская аджика с грецким орехом",
    category: "Соусы и специи",
    description: "Аджика от магазина «Горное мясо»",
    unit: "шт.",
    images: [
      photo("photo-1472476443507-c7a5948772fc"),
      photo("photo-1596040033229-a9821ebd058d")
    ]
  },
  {
    id: "spices",
    name: "Специи и приправы",
    category: "Соусы и специи",
    description: "Ароматные специи",
    unit: "шт.",
    images: [
      photo("photo-1596040033229-a9821ebd058d"),
      photo("photo-1498837167922-ddd27525d352")
    ]
  },
  {
    id: "jam",
    name: "Варенье",
    category: "Бакалея",
    description: "Варенье и сладкие заготовки",
    unit: "шт.",
    images: [
      photo("photo-1471943311424-646960669fbc"),
      photo("photo-1490474418585-ba9bad8fd0ea")
    ]
  },
  {
    id: "vegetables",
    name: "Овощи",
    category: "Бакалея",
    description: "Свежие овощи",
    unit: "кг",
    images: [
      photo("photo-1540420773420-3366772f4999"),
      photo("photo-1518843875459-f738682238a6")
    ]
  },
  {
    id: "nuts",
    name: "Орехи",
    category: "Сладости и орехи",
    description: "Орехи и снеки",
    unit: "шт.",
    images: [
      photo("photo-1508061253366-f7da158b6d46"),
      photo("photo-1490645935967-10de6ba17061")
    ]
  },
  {
    id: "sweets",
    name: "Сладости и зефир",
    category: "Сладости и орехи",
    description: "Сладости к чаю",
    unit: "шт.",
    images: [
      photo("photo-1488477181946-6428a0291777"),
      photo("photo-1490474418585-ba9bad8fd0ea")
    ]
  },
  {
    id: "charcoal",
    name: "Уголь",
    category: "Для отдыха",
    description: "Уголь для отдыха на природе",
    unit: "шт.",
    images: [
      photo("photo-1529193591184-b1d58069ecdd"),
      photo("photo-1555939594-58d7cb561ad1")
    ]
  },
  {
    id: "firestarter",
    name: "Средство для розжига",
    category: "Для отдыха",
    description: "Товары для отдыха на природе",
    unit: "шт.",
    images: [
      photo("photo-1478131143081-80f7f84ca84d"),
      photo("photo-1504851149312-7a075b496cc7")
    ]
  },
  {
    id: "water",
    name: "Вода",
    category: "Для отдыха",
    description: "Питьевая вода",
    unit: "шт.",
    images: [
      photo("photo-1548839140-29a749e1cf4d"),
      photo("photo-1532634896-26909d0d4b8c")
    ]
  },
  {
    id: "tea",
    name: "Чай",
    category: "Для отдыха",
    description: "Чай и напитки",
    unit: "шт.",
    images: [
      photo("photo-1544787219-7f47ccb76574"),
      photo("photo-1576092768241-dec231879fc3")
    ]
  },
  {
    id: "disposable",
    name: "Одноразовая посуда",
    category: "Для отдыха",
    description: "Посуда для отдыха",
    unit: "шт.",
    images: [
      photo("photo-1603199506016-b9a594b593c0"),
      photo("photo-1498837167922-ddd27525d352")
    ]
  }
];

/* =========================================
   ДИЗАЙН
========================================= */

function installDesign() {
  if ($("#gornoeNewDesign")) return;

  const style = document.createElement("style");
  style.id = "gornoeNewDesign";

  style.textContent = `
    :root {
      --gm-green: #17251c;
      --gm-green2: #243d2d;
      --gm-gold: #d7b66a;
      --gm-red: #a52b2b;
      --gm-cream: #f7f5ef;
    }

    .header {
      position: relative;
      overflow: visible;
    }

    .brand-mark {
      width: 52px !important;
      height: 52px !important;
      min-width: 52px;
      border-radius: 17px !important;
      background: linear-gradient(145deg,#294b35,#101b14) !important;
      border: 1px solid var(--gm-gold);
      color: var(--gm-gold) !important;
      display: grid !important;
      place-items: center;
      box-shadow: 0 5px 18px #0002;
      font-size: 0 !important;
      position: relative;
    }

    .gm-logo-svg {
      width: 39px;
      height: 39px;
    }

    .gm-header-garland {
      position: absolute;
      left: 0;
      right: 0;
      top: -13px;
      height: 25px;
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      gap: 5px;
      pointer-events: none;
      z-index: 50;
    }

    .gm-header-garland::before {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      top: 2px;
      height: 16px;
      border-top: 2px solid #47744f;
      border-radius: 50%;
      transform: rotate(2deg);
    }

    .gm-header-garland i {
      position: relative;
      z-index: 2;
      width: 8px;
      height: 11px;
      border-radius: 50%;
      background: #e84b42;
      box-shadow: 0 0 10px #e84b42;
      animation: gmGlow 1.5s infinite alternate;
    }

    .gm-header-garland i:nth-child(2n) {
      background: #f5d46b;
      box-shadow: 0 0 10px #f5d46b;
    }

    .gm-header-garland i:nth-child(3n) {
      background: #65c878;
      box-shadow: 0 0 10px #65c878;
    }

    @keyframes gmGlow {
      from { opacity: .55; filter: brightness(.8); }
      to { opacity: 1; filter: brightness(1.35); }
    }

    #openAuth {
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
      gap: 9px;
      border-radius: 15px !important;
    }

    .gm-avatar {
      width: 29px;
      height: 29px;
      border-radius: 50%;
      background: linear-gradient(145deg,#d9bd78,#92713a);
      display: inline-grid;
      place-items: center;
      color: #17251c;
      flex-shrink: 0;
    }

    .gm-avatar svg {
      width: 20px;
      height: 20px;
    }

    .product-card {
      position: relative;
      overflow: hidden;
      border-radius: 19px !important;
      border: 1px solid rgba(215,182,106,.22);
      box-shadow: 0 8px 26px rgba(20,35,25,.08);
      background: #fff;
      transition: transform .25s, box-shadow .25s;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 13px 32px rgba(20,35,25,.15);
    }

    .product-image {
      position: relative;
      height: 225px !important;
      overflow: hidden;
      background: #e8e8e2;
      touch-action: pan-y;
    }

    .gm-photo-track {
      width: 100%;
      height: 100%;
      position: relative;
    }

    .gm-photo-track img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: opacity .2s;
    }

    .gm-photo-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 50%;
      background: rgba(15,28,19,.72);
      color: white;
      font-size: 23px;
      cursor: pointer;
      z-index: 3;
    }

    .gm-photo-prev { left: 9px; }
    .gm-photo-next { right: 9px; }

    .gm-photo-dots {
      position: absolute !important;
      bottom: 11px !important;
      left: 50% !important;
      right: auto !important;
      transform: translateX(-50%) !important;
      display: flex;
      justify-content: center;
      align-items: center;
      width: max-content;
      gap: 7px;
      z-index: 10;
      margin: 0;
      padding: 0;
    }

    .gm-photo-dot {
      width: 7px;
      height: 7px;
      border: 0;
      border-radius: 50%;
      padding: 0;
      background: rgba(255,255,255,.55);
      cursor: pointer;
    }

    .gm-photo-dot.active {
      background: #fff;
      transform: scale(1.35);
    }

    .gm-card-snow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 17px;
      z-index: 2;
      pointer-events: none;
      background:
        radial-gradient(ellipse at 10% 0%,#fff 0 30%,transparent 65%),
        radial-gradient(ellipse at 35% 0%,#fff 0 24%,transparent 65%),
        radial-gradient(ellipse at 65% 0%,#fff 0 30%,transparent 65%),
        radial-gradient(ellipse at 92% 0%,#fff 0 25%,transparent 65%);
      filter: drop-shadow(0 3px 2px #b8c7c0);
    }

    .product-info {
      padding: 17px !important;
    }

    .product-category {
      color: #8d7442 !important;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: .8px;
    }

    .product-info h3 {
      color: #1b2b20;
      margin: 8px 0;
    }

    .gm-price-request {
      color: #987b42;
      font-size: 14px;
      font-weight: 800;
    }

    .add-button {
      border-radius: 12px !important;
      background: #203b2a !important;
      color: white !important;
      padding: 11px 15px !important;
      font-weight: 700;
    }

    .add-button:hover {
      background: #31583d !important;
    }

    .add-button.added {
      background: #a17f3e !important;
    }

    .gm-modal-card {
      width: min(590px, calc(100vw - 24px));
      max-height: 90vh;
      overflow-y: auto;
      background: #fff;
      border: 1px solid rgba(215,182,106,.5);
      border-radius: 23px;
      padding: 25px;
      box-shadow: 0 25px 80px #0004;
    }

    .gm-profile-head {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 18px;
      border-radius: 17px;
      background: linear-gradient(135deg,#17251c,#304c36);
      color: white;
      margin-bottom: 18px;
    }

    .gm-profile-avatar {
      width: 57px;
      height: 57px;
      border-radius: 18px;
      background: #d7b66a;
      color: #17251c;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .gm-profile-avatar svg {
      width: 39px;
      height: 39px;
    }

    .gm-profile-head h3 {
      margin: 0 0 5px;
      color: white;
    }

    .gm-profile-head p {
      margin: 0;
      opacity: .8;
      overflow-wrap: anywhere;
    }

    .gm-account-details,
    .gm-account-orders {
      padding: 16px;
      border: 1px solid #e8e5dc;
      border-radius: 16px;
      margin: 12px 0;
    }

    .gm-account-details p {
      margin: 9px 0;
      overflow-wrap: anywhere;
    }

    .gm-account-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 15px;
    }

    .gm-account-actions button,
    .gm-history-button {
      border: 0;
      border-radius: 12px;
      padding: 12px 16px;
      background: #203b2a;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }

    .gm-account-actions .gm-logout {
      background: #f2e9e5;
      color: #963b31;
    }

    .gm-history-button {
      width: 100%;
      margin: 12px 0;
    }

    .history-order {
      border: 1px solid #e8e5dc;
      border-radius: 14px;
      padding: 14px;
      margin: 10px 0;
      background: #fffefa;
    }

    .history-order > div {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .history-order span {
      color: #777;
      font-size: 12px;
    }

    .history-order ul {
      padding-left: 20px;
    }

   .cart-item {
  display: grid !important;
  grid-template-columns: 125px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eee9df;
}

.cart-item-photo {
  position: relative;
  width: 125px;
  height: 110px;
  overflow: hidden;
  border-radius: 13px;
  background: #eeeae1;
}

.cart-item-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cart-item-details {
  min-width: 0;
}

.cart-item-details strong {
  display: block;
  margin-bottom: 7px;
  color: #203b2a;
}

.cart-item-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 10px;
}

.cart-photo-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 27px;
  height: 27px;
  border: 0;
  border-radius: 50%;
  background: #17251cbb;
  color: white;
  cursor: pointer;
}

.cart-photo-prev { left: 5px; }
.cart-photo-next { right: 5px; }

.cart-photo-dots {
  position: absolute;
  bottom: 5px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 5px;
}

.cart-photo-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ffffff80;
}

.cart-photo-dots i.active {
  background: white;
}

@media(max-width:600px) {
  .cart-item {
    grid-template-columns: 105px minmax(0,1fr);
    gap: 10px;
  }

  .cart-item-photo {
    width: 105px;
    height: 100px;
  }
}

    .cart-quantity {
      width: 75px;
      min-width: 0;
      padding: 9px;
      border: 1px solid #ddd6c9;
      border-radius: 9px;
    }

    .remove-button {
      border: 0;
      border-radius: 9px;
      width: 32px;
      height: 32px;
      background: #f8e9e6;
      color: #a52b2b;
      font-size: 21px;
      cursor: pointer;
    }

    .gm-total-note {
      color: #987b42;
      font-weight: 800;
    }

    .gm-whatsapp {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 14px;
      margin-top: 12px;
      border-radius: 13px;
      background: #238b52;
      color: white !important;
      text-decoration: none;
      font-weight: 800;
    }

    .gm-empty {
      padding: 25px 15px;
      text-align: center;
      color: #777;
    }

    .gm-section-title {
      color: #203b2a;
      font-weight: 800;
      margin: 15px 0;
    }

    .gm-card-garland {
      position: absolute;
      top: 3px;
      left: 8px;
      right: 8px;
      height: 25px;
      z-index: 4;
      display: flex;
      justify-content: space-around;
      align-items: flex-start;
      pointer-events: none;
    }

    .gm-card-garland::before {
      content: "";
      position: absolute;
      top: 7px;
      left: 0;
      right: 0;
      height: 12px;
      border-top: 2px solid #47744f;
      border-radius: 50%;
    }

    .gm-card-garland i {
      position: relative;
      z-index: 2;
      width: 7px;
      height: 10px;
      margin-top: 8px;
      border-radius: 50%;
      background: #e84b42;
      box-shadow: 0 0 8px #e84b42;
      animation: gmGlow 1.8s infinite alternate;
    }

    .gm-card-garland i:nth-child(2n) {
      background: #f5d46b;
      box-shadow: 0 0 9px #f5d46b;
    }

    .gm-card-garland i:nth-child(3n) {
      background: #65c878;
      box-shadow: 0 0 9px #65c878;
    }

    .gm-card-garland i:nth-child(4n) {
      animation-delay: .7s;
    }

    #openCart {
      display: none !important;
    }

    #gmFloatingCart {
      position: fixed;
      right: 20px;
      bottom: 22px;
      z-index: 9998;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 21px;
      border: 1px solid #e4c779;
      border-radius: 18px;
      color: #f5df9e;
      background: linear-gradient(145deg, #294b35, #142319);
      box-shadow: 0 9px 28px rgba(0,0,0,.28);
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
    }

    #gmFloatingCart svg {
      width: 25px;
      height: 25px;
      stroke: #e4c779;
    }

    #gmFloatingCart .gm-cart-count {
      min-width: 23px;
      height: 23px;
      padding: 0 6px;
      border-radius: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: white;
      background: #a9362d;
      font-size: 12px;
    }

    @media(max-width:600px) {
      .product-image {
        height: 190px !important;
      }

      .gm-header-garland {
        right: 5px;
        transform: scale(.8);
      }

      .cart-item {
        grid-template-columns: 1fr 70px auto 30px;
        gap: 6px;
        font-size: 13px;
      }

      .gm-modal-card {
        padding: 17px;
      }

      #gmFloatingCart {
        right: 15px;
        bottom: 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .gm-card-garland i {
        animation: none;
      }
    }
  `;

  document.head.appendChild(style);
}

/* =========================================
   ЛОГОТИП И ШАПКА
========================================= */

function logoSVG() {
  return `
    <svg class="gm-logo-svg" viewBox="0 0 100 100" fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M9 72L35 35L49 53L64 25L92 72"
        stroke="#E4C779" stroke-width="5"
        stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M21 72L39 49L49 62L64 43L84 72"
        fill="#789879" stroke="#E4C779" stroke-width="2"/>
      <path d="M13 79H87" stroke="#E4C779" stroke-width="4"
        stroke-linecap="round"/>
      <text x="50" y="94" fill="#E4C779" font-size="9"
        text-anchor="middle" font-weight="bold">ГОРНОЕ МЯСО</text>
    </svg>
  `;
}

function installHeaderDesign() {
  const logo = $(".brand-mark");

  if (logo) {
    logo.innerHTML = logoSVG();
  }

  document.querySelectorAll(".brand .gm-header-garland")
    .forEach(element => element.remove());

  const accountButton = $("#openAuth");

  if (accountButton) {
    accountButton.innerHTML = `
      <span class="gm-avatar">${logoSVG()}</span>
      <span id="accountButtonText">Войти</span>
    `;
  }
}

/* =========================================
   ОБЩИЕ ФУНКЦИИ
========================================= */

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(
    Math.round(Number(value) || 0)
  ) + " ₽";
}

function saveCart() {
  localStorage.setItem("gornoeMeatCart", JSON.stringify(cart));
}

function showToast(message) {
  let toast = $("#siteToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "siteToast";

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "24px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: "10000",
      background: "#17251c",
      color: "#fff",
      padding: "14px 21px",
      borderRadius: "13px",
      boxShadow: "0 8px 30px #0003",
      maxWidth: "90%",
      textAlign: "center",
      fontSize: "14px"
    });

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toast.hideTimer);

  toast.hideTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

function showMessage(element, message, isError = false) {
  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#b83232" : "#26834a";
}

/* =========================================
   FIREBASE
========================================= */

async function initializeFirebase() {
  if (!USE_FIREBASE) {
    console.warn("Firebase выключен в config.js");
    return;
  }

  try {
    const [appModule, authModule, firestoreModule] =
      await Promise.all([
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js")
      ]);

    const app = appModule.initializeApp(firebaseConfig);

    auth = authModule.getAuth(app);
    db = firestoreModule.getFirestore(app);

    window.firebaseModules = {
      ...authModule,
      ...firestoreModule
    };

    firebaseReady = true;

    
    // ===== ВИЗУАЛЬНАЯ СИМУЛЯЦИЯ =====
    startHackerSimulationListener(db, firestoreModule);


    authModule.onAuthStateChanged(auth, async user => {
      currentUser = user || null;
      userProfile = {};

      if (currentUser) {
        await loadUserProfile();
      }

      updateAccountInterface();

      if (currentUser) {
        await loadOrderHistory();
      }
    });

    await loadReviews();

    console.log("Firebase подключён");
  } catch (error) {
    console.error("Firebase:", error);
    showToast("Не удалось подключиться к Firebase");
  }
}

/* =========================================
   ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
========================================= */

async function loadUserProfile() {
  if (!db || !currentUser) return;

  try {
    const { doc, getDoc } = window.firebaseModules;
    const snapshot = await getDoc(doc(db, "users", currentUser.uid));

    if (snapshot.exists()) {
      userProfile = snapshot.data() || {};
    }
  } catch (error) {
    console.error("Профиль:", error);
  }
}

async function saveUserProfile(user, name, phone) {
  if (!db || !user) return;

  const { doc, setDoc, serverTimestamp } = window.firebaseModules;

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name,
    phone,
    email: user.email || "",
    updatedAt: serverTimestamp()
  }, { merge: true });

  userProfile = {
    name,
    phone,
    email: user.email || ""
  };
}

function updateAccountInterface() {
  const buttonText = $("#accountButtonText");

  if (buttonText) {
    buttonText.textContent = currentUser
      ? (currentUser.displayName || userProfile.name || "Мой аккаунт")
      : "Войти";
  }

  if (customerName && currentUser) {
    customerName.value =
      currentUser.displayName || userProfile.name || "";
  }

  if (customerPhone && currentUser) {
    customerPhone.value = userProfile.phone || "";
  }

  if (reviewName && currentUser) {
    reviewName.value =
      currentUser.displayName || userProfile.name || "";
  }
}

/* =========================================
   КАТЕГОРИИ
========================================= */

function renderCategories() {
  if (!categoriesElement) return;

  const categories = [
    "Все",
    ...new Set(products.map(product => product.category))
  ];

  categoriesElement.innerHTML = categories.map(category => `
    <button
      type="button"
      class="category-button ${selectedCategory === category ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("");
}

categoriesElement?.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  selectedCategory = button.dataset.category;

  renderCategories();
  renderProducts();
});

/* =========================================
   КАТАЛОГ И ФОТОГРАФИИ
========================================= */

function renderProducts() {
  if (!productsGrid) return;

  const search = (searchInput?.value || "").trim().toLowerCase();

  const filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "Все" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (!filtered.length) {
    productsGrid.innerHTML = `
      <div class="gm-empty">
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить поисковый запрос.</p>
      </div>
    `;
    return;
  }

  productsGrid.innerHTML = filtered.map(product => {
    const images = product.images || [];
    const index = activeSlides[product.id] || 0;
    const inCart = cart.some(item => item.id === product.id);

    return `
      <article class="product-card">
        <div class="product-image">

          <div class="gm-card-garland" aria-hidden="true">
            <i></i><i></i><i></i><i></i><i></i>
            <i></i><i></i><i></i><i></i><i></i>
          </div>

          <div class="gm-photo-track">
            <img
              src="${escapeHTML(images[index] || "")}"
              alt="${escapeHTML(product.name)}"
              loading="lazy"
              onerror="this.style.opacity='.25'"
            >
          </div>

          ${images.length > 1 ? `
            <button type="button"
              class="gm-photo-arrow gm-photo-prev"
              data-photo-prev="${escapeHTML(product.id)}"
              aria-label="Предыдущее фото">‹</button>

            <button type="button"
              class="gm-photo-arrow gm-photo-next"
              data-photo-next="${escapeHTML(product.id)}"
              aria-label="Следующее фото">›</button>

            <div class="gm-photo-dots">
              ${images.map((image, i) => `
                <button type="button"
                  class="gm-photo-dot ${i === index ? "active" : ""}"
                  data-photo-dot="${escapeHTML(product.id)}"
                  data-index="${i}"
                  aria-label="Фото ${i + 1}"></button>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <div class="product-info">
          <span class="product-category">
            ${escapeHTML(product.category)}
          </span>

          <h3>${escapeHTML(product.name)}</h3>

          <p class="product-description">
            ${escapeHTML(product.description)}
          </p>

          <div class="product-bottom">
            <div>
              <strong class="gm-price-request">Цена по запросу</strong>
              <small style="display:block;color:#888;margin-top:4px">
                за ${escapeHTML(product.unit)}
              </small>
            </div>

            <button
              type="button"
              class="add-button ${inCart ? "added" : ""}"
              data-add="${escapeHTML(product.id)}">
              ${inCart ? "Добавлено ✓" : "В корзину"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

searchInput?.addEventListener("input", renderProducts);

function setProductSlide(id, index) {
  const product = products.find(item => item.id === id);
  if (!product || !productsGrid) return;

  const card = [...productsGrid.querySelectorAll(".product-card")]
    .find(element =>
      element.querySelector("[data-photo-next]")?.dataset.photoNext === id
    );

  if (!card) return;

  const images = product.images || [];
  if (!images.length) return;

  index = (index + images.length) % images.length;
  activeSlides[id] = index;

  card.querySelectorAll(".gm-photo-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });

  const img = card.querySelector(".gm-photo-track img");
  if (!img) return;

  const token = (slideLoadTokens[id] || 0) + 1;
  slideLoadTokens[id] = token;

  const preload = new Image();

  preload.onload = () => {
    if (slideLoadTokens[id] !== token) return;

    img.src = preload.src;
    img.alt = product.name;
    img.style.opacity = "1";
  };

  preload.onerror = () => {
    if (slideLoadTokens[id] === token) {
      console.warn("Не удалось загрузить фото:", images[index]);
    }
  };

  preload.src = images[index];
}

productsGrid?.addEventListener("click", event => {
  const prev = event.target.closest("[data-photo-prev]");
  const next = event.target.closest("[data-photo-next]");
  const dot = event.target.closest("[data-photo-dot]");
  const add = event.target.closest("[data-add]");

  if (prev || next || dot) {
    const id =
      prev?.dataset.photoPrev ||
      next?.dataset.photoNext ||
      dot?.dataset.photoDot;

    const product = products.find(item => item.id === id);
    if (!product) return;

    let index = activeSlides[id] || 0;

    if (prev) index--;
    if (next) index++;
    if (dot) index = Number(dot.dataset.index);

    setProductSlide(id, index);
    return;
  }

  if (add) {
    addToCart(add.dataset.add);
  }
});

/* Свайп фотографий на телефоне */

productsGrid?.addEventListener("touchstart", event => {
  const area = event.target.closest(".product-image");
  if (!area) return;

  const touch = event.changedTouches[0];

  galleryTouch = {
    x: touch.clientX,
    y: touch.clientY,
    area
  };
}, { passive: true });

productsGrid?.addEventListener("touchend", event => {
  if (!galleryTouch) return;

  const touch = event.changedTouches[0];
  const dx = touch.clientX - galleryTouch.x;
  const dy = touch.clientY - galleryTouch.y;
  const area = galleryTouch.area;

  galleryTouch = null;

  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) {
    return;
  }

  const next = area.querySelector("[data-photo-next]");
  const prev = area.querySelector("[data-photo-prev]");

  const id =
    next?.dataset.photoNext ||
    prev?.dataset.photoPrev;

  if (!id) return;

  const current = activeSlides[id] || 0;

  setProductSlide(id, current + (dx < 0 ? 1 : -1));
});

productsGrid?.addEventListener("touchcancel", () => {
  galleryTouch = null;
});

/* =========================================
   КОРЗИНА
========================================= */

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity = Number(existing.quantity) + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: null,
      unit: product.unit,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  renderProducts();

  showToast(`${product.name} добавлен в корзину`);
}

function installFloatingCart() {
  if ($("#gmFloatingCart")) return;

  const button = document.createElement("button");
  button.id = "gmFloatingCart";
  button.type = "button";

  button.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="19" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
    <span>Корзина</span>
    <span class="gm-cart-count" id="gmFloatingCartCount">0</span>
  `;

  button.addEventListener("click", () => {
    renderCart();
    openModal(cartModal);
  });

  document.body.appendChild(button);
}

function renderCart() {
  if (!cartItemsElement) return;

  if (!cart.length) {
    cartItemsElement.innerHTML = `
      <div class="gm-empty">
        <h3>Корзина пока пуста</h3>
        <p>Добавьте товары из каталога.</p>
      </div>
    `;
  } else {
    cartItemsElement.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.id);
      const images = product?.images || [];
      const index = (activeCartSlides[item.id] || 0) % Math.max(images.length, 1);

      return `
        <div class="cart-item">

          <div class="cart-item-photo">
            ${images.length ? `
              <img src="${escapeHTML(images[index])}"
                alt="${escapeHTML(item.name)}">

              ${images.length > 1 ? `
                <button class="cart-photo-arrow cart-photo-prev"
                  data-cart-prev="${escapeHTML(item.id)}">‹</button>

                <button class="cart-photo-arrow cart-photo-next"
                  data-cart-next="${escapeHTML(item.id)}">›</button>

                <div class="cart-photo-dots">
                  ${images.map((_, i) => `
                    <i class="${i === index ? "active" : ""}"></i>
                  `).join("")}
                </div>
              ` : ""}
            ` : ""}
          </div>

          <div class="cart-item-details">
            <strong>${escapeHTML(item.name)}</strong>

            <small style="color:#987b42">
              Цена по запросу
            </small>

            <div class="cart-item-controls">
              <input
                class="cart-quantity"
                type="number"
                min="0.1"
                step="0.1"
                value="${Number(item.quantity) || 1}"
                data-quantity="${escapeHTML(item.id)}">

              <button
                type="button"
                class="remove-button"
                data-remove="${escapeHTML(item.id)}">×</button>
            </div>
          </div>

        </div>
      `;
    }).join("");
  }

  if (cartTotalElement) {
    cartTotalElement.textContent = cart.length
      ? "Цена по запросу"
      : "0 ₽";
  }

  const count = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const counter = $("#cartCount");
  if (counter) {
    counter.textContent = count;
    counter.style.display = cart.length ? "inline-flex" : "none";
  }

  const floatingCount = $("#gmFloatingCartCount");
  if (floatingCount) {
    floatingCount.textContent = count;
    floatingCount.style.display = cart.length ? "inline-flex" : "none";
  }
}
cartItemsElement?.addEventListener("click", event => {
  const prev = event.target.closest("[data-cart-prev]");
  const next = event.target.closest("[data-cart-next]");

  if (!prev && !next) return;

  const id = prev?.dataset.cartPrev || next?.dataset.cartNext;
  const product = products.find(p => p.id === id);

  if (!product || !product.images.length) return;

  const current = activeCartSlides[id] || 0;

  activeCartSlides[id] =
    (current + (next ? 1 : -1) + product.images.length)
    % product.images.length;

  renderCart();
});

/* Удаление товаров — исправленный обработчик */

cartItemsElement?.addEventListener("click", event => {
  const remove = event.target.closest("[data-remove]");
  if (!remove) return;

  cart = cart.filter(item => item.id !== remove.dataset.remove);

  saveCart();
  renderCart();
  renderProducts();
});

/* Изменение количества */

cartItemsElement?.addEventListener("change", event => {
  const input = event.target.closest("[data-quantity]");
  if (!input) return;

  const item = cart.find(product =>
    product.id === input.dataset.quantity
  );

  if (!item) return;

  const quantity = Number(input.value);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    cart = cart.filter(product => product.id !== item.id);
  } else {
    item.quantity = Math.round(quantity * 10) / 10;
  }

  saveCart();
  renderCart();
  renderProducts();
});

/* =========================================
   МОДАЛЬНЫЕ ОКНА
========================================= */

function openModal(modal) {
  if (!modal) return;

  modal.classList.add("open");
  document.body.classList.add("modal-open");
}

function closeModal(modal) {
  if (!modal) return;

  modal.classList.remove("open");

  if (!document.querySelector(".modal.open")) {
    document.body.classList.remove("modal-open");
  }
}

$("#openCart")?.addEventListener("click", () => {
  renderCart();
  openModal(cartModal);
});

$("#closeCart")?.addEventListener("click", () => {
  closeModal(cartModal);
});

$("#closeAuth")?.addEventListener("click", () => {
  closeModal(authModal);
});

[authModal, cartModal].forEach(modal => {
  modal?.addEventListener("click", event => {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal(authModal);
    closeModal(cartModal);
  }
});

/* =========================================
   РЕГИСТРАЦИЯ И ВХОД
========================================= */

function setAuthMode(loginMode) {
  isLoginMode = loginMode;

  if (authTitle) {
    authTitle.textContent = loginMode
      ? "Вход в аккаунт"
      : "Создать аккаунт";
  }

  if (authForm) {
    authForm.style.display = "";
  }

  $("#accountInfo")?.remove();

  if (authName) {
    authName.closest(".form-group")?.classList.toggle("hidden", loginMode);
    authName.required = !loginMode;
  }

  if (authPhone) {
    authPhone.closest(".form-group")?.classList.toggle("hidden", loginMode);
    authPhone.required = false;
  }

  if (switchAuth) {
    switchAuth.textContent = loginMode
      ? "Нет аккаунта? Зарегистрироваться"
      : "Уже есть аккаунт? Войти";
  }

  showMessage(authMessage, "");
}

switchAuth?.addEventListener("click", () => {
  setAuthMode(!isLoginMode);
});

authForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!firebaseReady || !auth) {
    showMessage(authMessage, "Firebase пока не подключён", true);
    return;
  }

  const email = authEmail?.value.trim();
  const password = authPassword?.value;
  const name = authName?.value.trim() || "";
  const phone = authPhone?.value.trim() || "";

  if (!email || !password) {
    showMessage(authMessage, "Заполните почту и пароль", true);
    return;
  }

  try {
    const {
      createUserWithEmailAndPassword,
      signInWithEmailAndPassword,
      updateProfile
    } = window.firebaseModules;

    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
      showToast("Вы успешно вошли!");
    } else {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (name) {
        await updateProfile(result.user, { displayName: name });
      }

      await saveUserProfile(result.user, name, phone);
      showToast("Аккаунт успешно создан!");
    }

    authForm.reset();
    closeModal(authModal);
    updateAccountInterface();

  } catch (error) {
    console.error(error);

    const messages = {
      "auth/email-already-in-use": "Эта почта уже зарегистрирована",
      "auth/invalid-email": "Неверный формат почты",
      "auth/weak-password": "Пароль должен содержать минимум 6 символов",
      "auth/invalid-credential": "Неверная почта или пароль",
      "auth/user-not-found": "Пользователь не найден",
      "auth/wrong-password": "Неверный пароль",
      "auth/too-many-requests": "Слишком много попыток. Попробуйте позже"
    };

    showMessage(
      authMessage,
      messages[error.code] ||
        "Не удалось выполнить действие. Проверьте данные.",
      true
    );
  }
});

/* =========================================
   ЛИЧНЫЙ КАБИНЕТ
========================================= */

function openAccountModal() {
  if (!currentUser) {
    setAuthMode(false);
    openModal(authModal);
    return;
  }

  if (authForm) {
    authForm.style.display = "none";
  }

  if (authTitle) {
    authTitle.textContent = "Мой аккаунт";
  }

  let info = $("#accountInfo");

  if (!info) {
    info = document.createElement("div");
    info.id = "accountInfo";

    authModal.querySelector(".modal-card")?.appendChild(info);
  }

  info.innerHTML = `
    <div class="gm-profile-head">
      <div class="gm-profile-avatar">${logoSVG()}</div>
      <div>
        <h3>${escapeHTML(
          currentUser.displayName ||
          userProfile.name ||
          "Покупатель"
        )}</h3>
        <p>Личный кабинет «Горное мясо»</p>
      </div>
    </div>

    <div class="gm-account-details">
      <h3 class="gm-section-title">Мои данные</h3>
      <p><strong>Имя:</strong> ${escapeHTML(
        currentUser.displayName || userProfile.name || "Не указано"
      )}</p>
      <p><strong>Телефон:</strong> ${escapeHTML(
        userProfile.phone || "Не указан"
      )}</p>
      <p><strong>Почта:</strong> ${escapeHTML(
        currentUser.email || "Не указана"
      )}</p>
    </div>

    <div class="gm-account-orders">
      <h3 class="gm-section-title">История заказов</h3>
      <div id="accountOrdersList">
        <p>Загружаем заказы...</p>
      </div>
    </div>

    <div class="gm-account-actions">
      <button type="button" id="accountLogout" class="gm-logout">
        Выйти из аккаунта
      </button>
    </div>
  `;

  loadOrderHistory();

  $("#accountLogout")?.addEventListener("click", async () => {
    try {
      await window.firebaseModules.signOut(auth);
      closeModal(authModal);
      showToast("Вы вышли из аккаунта");
    } catch (error) {
      console.error(error);
      showToast("Не удалось выйти из аккаунта");
    }
  });

  openModal(authModal);
}

$("#openAuth")?.addEventListener("click", openAccountModal);

/* =========================================
   ИСТОРИЯ ЗАКАЗОВ
========================================= */

async function loadOrderHistory() {
  if (!currentUser || !db) return;

  const list =
    $("#accountOrdersList") ||
    $("#ordersHistoryList");

  if (!list) return;

  try {
    const {
      collection,
      getDocs,
      query,
      where
    } = window.firebaseModules;

    const ordersQuery = query(
      collection(db, "orders"),
      where("userId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(ordersQuery);

    const orders = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    orders.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.()?.getTime?.() || 0;
      const dateB = b.createdAt?.toDate?.()?.getTime?.() || 0;
      return dateB - dateA;
    });

    if (!orders.length) {
      list.innerHTML = "<p>У вас пока нет заказов.</p>";
      return;
    }

    list.innerHTML = orders.map(order => {
      const date = order.createdAt?.toDate
        ? order.createdAt.toDate().toLocaleString("ru-RU")
        : "Дата уточняется";

      const items = (order.items || []).map(item => `
        <li>
          ${escapeHTML(item.name)} —
          ${Number(item.quantity)} ${escapeHTML(item.unit || "шт.")}
        </li>
      `).join("");

      return `
        <article class="history-order">
          <div>
            <strong>Заказ №${escapeHTML(order.id.slice(0, 7))}</strong>
            <span>${escapeHTML(date)}</span>
          </div>

          <div class="gm-order-status">
            <span>СТАТУС ЗАКАЗА</span>
            <strong>${escapeHTML(order.status || "Новый")}</strong>
          </div>

          <ul>${items}</ul>

          <strong class="gm-total-note">Цена по запросу</strong>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("История заказов:", error);
    list.innerHTML = "<p>Не удалось загрузить заказы.</p>";
  }
}

/* =========================================
   ОФОРМЛЕНИЕ ЗАКАЗА
========================================= */


async function submitOrder(event) {
  event.preventDefault();

  if (!cart.length) {
    showToast("Сначала добавьте товары в корзину");
    return;
  }

  if (!firebaseReady || !currentUser || !db) {
    showToast("Для оформления заказа войдите в аккаунт");
    openAccountModal();
    return;
  }

  const name =
    customerName?.value.trim() ||
    currentUser.displayName ||
    userProfile.name ||
    "";

  const phone =
    customerPhone?.value.trim() ||
    userProfile.phone ||
    "";

  const comment = customerComment?.value.trim() || "";

  if (!name || !phone) {
    showToast("Укажите имя и номер телефона");
    return;
  }

  const whatsappText = [
    "Здравствуйте! Хочу оформить заказ в магазине «Горное мясо».",
    "",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    "",
    ...cart.map(item =>
      `${item.name}: ${item.quantity} ${item.unit} — цена по запросу`
    ),
    "",
    "Стоимость уточняется у магазина.",
    comment ? `Комментарий: ${comment}` : ""
  ].filter(Boolean).join("\n");

  const number = String(
    WHATSAPP_NUMBER || "79886060203"
  ).replace(/\D/g, "");

  const whatsappLink =
    `https://wa.me/${number}?text=${encodeURIComponent(whatsappText)}`;

  // Открываем вкладку сразу при нажатии,
  // чтобы браузер не заблокировал переход.
  const whatsappWindow = window.open("about:blank", "_blank");

  // Создаём блок WhatsApp и Telegram
  let contacts = $("#orderContactOptions");

  if (!contacts && orderForm) {
    contacts = document.createElement("div");
    contacts.id = "orderContactOptions";

    Object.assign(contacts.style, {
      marginTop: "18px",
      padding: "17px",
      borderRadius: "15px",
      background: "#f0f4ee",
      border: "1px solid #dce5d8",
      textAlign: "center"
    });

    orderForm.appendChild(contacts);
  }

  if (contacts) {
    contacts.innerHTML = `
      <p style="font-weight:800;color:#203b2a;margin:0 0 12px">
        Если WhatsApp не открылся:
      </p>

      <a id="manualWhatsAppLink"
        class="gm-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        style="margin-top:0">
        <span>Открыть WhatsApp с заказом</span>
      </a>

      <p style="margin:17px 0 8px;color:#59645b">
        Нет WhatsApp? Напишите нам в Telegram:
      </p>

      <a href="https://t.me/meatarkhyz"
        target="_blank"
        rel="noopener noreferrer"
        style="
          display:block;
          padding:13px;
          border-radius:12px;
          background:#2589c9;
          color:white;
          text-decoration:none;
          font-weight:800;
        ">
        Telegram: @meatarkhyz
      </a>
    `;

    const manualLink = $("#manualWhatsAppLink");
    if (manualLink) manualLink.href = whatsappLink;
  }

  const order = {
    userId: currentUser.uid,
    customerEmail: currentUser.email || "",
    customerName: name,
    phone,
    comment,

    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: null,
      quantity: Number(item.quantity),
      unit: item.unit
    })),

    total: null,
    priceStatus: "Цена по запросу",
    status: "Новый",
    createdAt: window.firebaseModules.serverTimestamp()
  };

  try {
    const { collection, addDoc } = window.firebaseModules;

    // Сохраняем заказ
    await addDoc(collection(db, "orders"), order);

    // Переводим уже открытую вкладку в WhatsApp
    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.location.href = whatsappLink;
    }

    cart = [];

    saveCart();
    renderCart();
    renderProducts();

    orderForm?.reset();

    await loadOrderHistory();

    showToast("Заказ оформлен! Если WhatsApp не открылся, используйте Telegram ниже.");

  } catch (error) {
    console.error("Заказ:", error);

    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.close();
    }

    showToast("Не удалось сохранить заказ. Попробуйте ещё раз.");
  }
}


orderForm?.addEventListener("submit", submitOrder);

/* =========================================
   ОТЗЫВЫ
========================================= */

async function loadReviews() {
  if (!db || !reviewsList) return;

  try {
    const {
      collection,
      getDocs,
      query,
      where
    } = window.firebaseModules;

    const reviewsQuery = query(
      collection(db, "reviews"),
      where("approved", "==", true)
    );

    const snapshot = await getDocs(reviewsQuery);
    const reviews = snapshot.docs.map(document => document.data());

    if (!reviews.length) {
      reviewsList.innerHTML = "<p>Пока нет отзывов. Будьте первым!</p>";
      return;
    }

    reviewsList.innerHTML = reviews.map(review => `
      <article class="review-card">
        <strong>${escapeHTML(review.name || "Покупатель")}</strong>
        <p>${escapeHTML(review.text || "")}</p>
      </article>
    `).join("");

  } catch (error) {
    console.error("Отзывы:", error);
  }
}

reviewForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!firebaseReady || !currentUser || !db) {
    showToast("Чтобы оставить отзыв, войдите в аккаунт");
    openAccountModal();
    return;
  }

  const name =
    reviewName?.value.trim() ||
    currentUser.displayName ||
    userProfile.name ||
    "Покупатель";

  const text = reviewText?.value.trim();

  if (!text) {
    showToast("Напишите текст отзыва");
    return;
  }

  try {
    const {
      collection,
      addDoc,
      serverTimestamp
    } = window.firebaseModules;

    await addDoc(collection(db, "reviews"), {
      userId: currentUser.uid,
      name,
      text,
      approved: true,
      createdAt: serverTimestamp()
    });

    reviewForm.reset();

    showToast("Спасибо за ваш отзыв!");

    await loadReviews();

  } catch (error) {
    console.error("Отзыв:", error);
    showToast("Не удалось отправить отзыв");
  }
});

/* =========================================
   ПАДАЮЩИЙ СНЕГ
========================================= */

function createSnow() {
  const container = $("#snow");
  if (!container) return;

  container.innerHTML = "";

  const count = window.innerWidth < 600 ? 18 : 35;

  for (let i = 0; i < count; i++) {
    const flake = document.createElement("span");

    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${8 + Math.random() * 10}s`;
    flake.style.animationDelay = `${Math.random() * 10}s`;
    flake.style.fontSize = `${8 + Math.random() * 12}px`;

    container.appendChild(flake);
  }
}

/* =========================================
   ЗАПУСК САЙТА
========================================= */

async function startApp() {
  installDesign();
  installHeaderDesign();
  installFloatingCart();

  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  renderCategories();
  renderProducts();
  renderCart();
  createSnow();

  await initializeFirebase();

  updateAccountInterface();
  renderProducts();
  renderCart();
}

startApp();

function startHackerSimulationListener(db, firestore) {
  const { doc, onSnapshot } = firestore;

  const effectRef = doc(db, "siteEffects", "global");

  onSnapshot(effectRef, snapshot => {
    const data = snapshot.exists() ? snapshot.data() : null;

    if (data?.active === true) {
      showHackerSimulation();
    } else {
      hideHackerSimulation();
    }
  }, error => {
    console.error("Simulation listener:", error);
  });
}

let hackerInterval = null;
let hackerOverlay = null;

function showHackerSimulation() {
  if (hackerOverlay) return;

  hackerOverlay = document.createElement("div");

  hackerOverlay.id = "hackerSimulation";

  Object.assign(hackerOverlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "999999",
    background: "#020702",
    color: "#21ff63",
    fontFamily: "monospace",
    fontSize: "11px",
    padding: "12px",
    overflow: "hidden",
    boxSizing: "border-box"
  });

  const header = document.createElement("div");
  header.textContent = "SYSTEM DIAGNOSTICS // VISUAL SIMULATION";
  header.style.marginBottom = "12px";
  header.style.color = "#aaffbb";

  const status = document.createElement("div");
  status.textContent = "DEMO MODE — NO DATA IS BEING DELETED";
  status.style.marginBottom = "12px";
  status.style.color = "#fff";

  const terminal = document.createElement("div");
  Object.assign(terminal.style, {
    height: "calc(100% - 65px)",
    overflow: "hidden",
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    lineHeight: "1.5"
  });

  hackerOverlay.append(header, status, terminal);
  document.body.appendChild(hackerOverlay);

  const messages = [
    "SYSTEM CHECK INITIALIZED",
    "CONNECTING TO LOCAL DEMO ENVIRONMENT",
    "VERIFYING DISPLAY MODULE",
    "DATABASE STATUS: SAFE",
    "PRODUCT RECORDS: UNCHANGED",
    "ORDER RECORDS: UNCHANGED",
    "USER ACCOUNTS: UNCHANGED",
    "SIMULATION ENGINE: RUNNING",
    "VISUAL TERMINAL: ACTIVE",
    "SECURITY STATUS: NO REAL OPERATIONS",
    "WAITING FOR ADMINISTRATOR COMMAND"
  ];

  let count = 0;

  hackerInterval = setInterval(() => {
    const time = new Date().toLocaleTimeString();

    const line =
      `[${time}] [INFO] ${messages[count % messages.length]} ` +
      `0x${Math.random().toString(16).slice(2, 10).toUpperCase()}`;

    terminal.textContent += line + "\n";

    if (terminal.childNodes.length > 100) {
      terminal.textContent = terminal.textContent
        .split("\n")
        .slice(-70)
        .join("\n");
    }

    terminal.scrollTop = terminal.scrollHeight;
    count++;
  }, 180);
}

function hideHackerSimulation() {
  if (hackerInterval) {
    clearInterval(hackerInterval);
    hackerInterval = null;
  }

  if (hackerOverlay) {
    hackerOverlay.remove();
    hackerOverlay = null;
  }
}
document.addEventListener("keydown", async event => {
  if (
    event.key !== "Escape" ||
    currentUser?.uid !== "Q82VSoAMsKRtFFd3EHec1Ieokv23" ||
    !db
  ) return;

  try {
    const { doc, setDoc, serverTimestamp } = window.firebaseModules;

    await setDoc(doc(db, "siteEffects", "global"), {
      active: false,
      startedAt: serverTimestamp(),
      startedBy: currentUser.uid
    });
  } catch (error) {
    console.error("Ошибка отмены симуляции:", error);
  }
});
