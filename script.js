
const foods = [
  {
    id: 1,
    name: "Чизбургер",
    restaurant: "KFC",
    category: "Бургер",
    price: 250,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600"
  },
  {
    id: 2,
    name: "Биг Баскет",
    restaurant: "KFC",
    category: "Фастфуд",
    price: 650,
    image: "https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=600"
  },
  {
    id: 3,
    name: "Пепперони",
    restaurant: "Dodo Pizza",
    category: "Пицца",
    price: 550,
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"
  },
  {
    id: 4,
    name: "Маргарита",
    restaurant: "Dodo Pizza",
    category: "Пицца",
    price: 450,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600"
  },
  {
    id: 5,
    name: "Гамбургер",
    restaurant: "Burger House",
    category: "Бургер",
    price: 280,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600"
  },
  {
    id: 6,
    name: "Картошка фри",
    restaurant: "KFC",
    category: "Фастфуд",
    price: 150,
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600"
  },
  {
    id: 7,
    name: "Кофе",
    restaurant: "Sierra Coffee",
    category: "Кофе",
    price: 180,
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600"
  },
  {
    id: 8,
    name: "Суши",
    restaurant: "Wasabi",
    category: "Суши",
    price: 450,
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600"
  }
];

let cart = JSON.parse(localStorage.getItem("imenuCart")) || [];
let selectedCategory = "Баары";

const categories = [
  "Баары", "Бургер", "Фастфуд", "Пицца", "Кофе", "Суши"
];

function saveCart() {
  localStorage.setItem("imenuCart", JSON.stringify(cart));
}

function renderCategories() {
  document.getElementById("categories").innerHTML =
    categories.map(category => `
      <button class="category ${selectedCategory === category ? "active" : ""}"
        onclick="selectCategory('${category}')">
        ${category}
      </button>
    `).join("");
}

function selectCategory(category) {
  selectedCategory = category;
  renderCategories();
  renderFoods();
}

function renderFoods() {
  const search = document.getElementById("searchInput")
    .value.toLowerCase();

  const filtered = foods.filter(food => {
    const matchesCategory =
      selectedCategory === "Баары" ||
      food.category === selectedCategory;

    const matchesSearch =
      food.name.toLowerCase().includes(search) ||
      food.restaurant.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  document.getElementById("resultCount").textContent =
    `${filtered.length} тамак`;

  document.getElementById("foodGrid").innerHTML =
    filtered.length ? filtered.map(food => `
      <div class="food-card">
        <img src="${food.image}" alt="${food.name}"
             onerror="this.style.display='none'">

        <div class="food-info">
          <h3>${food.name}</h3>
          <p class="restaurant">${food.restaurant}</p>

          <div class="food-bottom">
            <span class="price">${food.price} сом</span>
            <button class="add-button"
              onclick="addToCart(${food.id})">
              + Кошуу
            </button>
          </div>
        </div>
      </div>
    `).join("") :
    `<p class="empty">Тамак табылган жок.</p>`;
}

function addToCart(id) {
  const food = foods.find(item => item.id === id);

  if (!food) return;

  // Бир заказда бир ресторан гана болсун
  if (cart.length && cart[0].restaurant !== food.restaurant) {
    const confirmChange = confirm(
      `Корзинкада ${cart[0].restaurant} бар. ` +
      `${food.restaurant} ресторанына өтүп, корзинканы тазалайбызбы?`
    );

    if (!confirmChange) return;

    cart = [];
  }

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...food, quantity: 1 });
  }

  saveCart();
  updateCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(food => food.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(food => food.id !== id);
  }

  saveCart();
  updateCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(food => food.id !== id);
  saveCart();
  updateCart();
  renderCart();
}

function getTotal() {
  return cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );
}

function updateCart() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent =
    getTotal() + " сом";

  document.getElementById("checkoutTotal").textContent =
    getTotal() + " сом";
}

function renderCart() {
  const container = document.getElementById("cartItems");

  if (!cart.length) {
    container.innerHTML =
      `<p class="empty">Корзинка азырынча бош.</p>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <p>${item.restaurant} · ${item.price} сом</p>
        <button class="remove"
          onclick="removeItem(${item.id})">
          Өчүрүү
        </button>
      </div>

      <div class="quantity">
        <button onclick="changeQuantity(${item.id}, -1)">−</button>
        <strong>${item.quantity}</strong>
        <button onclick="changeQuantity(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");

  updateCart();
}

function openCart() {
  renderCart();
  document.getElementById("cartModal").classList.add("show");
}

function closeCart() {
  document.getElementById("cartModal").classList.remove("show");
}

function openCheckout() {
  if (!cart.length) {
    alert("Алгач корзинкага тамак кошуңуз!");
    return;
  }

  closeCart();
  updateCart();
  document.getElementById("checkoutModal").classList.add("show");
}

function closeCheckout() {
  document.getElementById("checkoutModal").classList.remove("show");
}

function closeSuccess() {
  document.getElementById("successModal").classList.remove("show");
}

document.getElementById("checkoutForm").addEventListener(
  "submit", function(event) {
    event.preventDefault();

    if (!cart.length) {
      alert("Корзинка бош!");
      return;
    }

    const formData = new FormData(this);
    const address = {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      city: formData.get("city"),
      district: formData.get("district"),
      street: formData.get("street"),
      house: formData.get("house"),
      apartment: formData.get("apartment"),
      entrance: formData.get("entrance"),
      floor: formData.get("floor"),
      comment: formData.get("comment")
    };

    const order = {
      number: "IM-" + Date.now(),
      restaurant: cart[0].restaurant,
      items: [...cart],
      total: getTotal(),
      address: address,
      date: new Date().toLocaleString("ky-KG")
    };

    // Заказды ушул браузерде сактоо
    const orders = JSON.parse(
      localStorage.getItem("imenuOrders") || "[]"
    );

    orders.push(order);
    localStorage.setItem("imenuOrders", JSON.stringify(orders));

    document.getElementById("orderNumber").textContent =
      "Заказ номери: " + order.number;

    cart = [];
    saveCart();
    updateCart();
    this.reset();

    closeCheckout();
    document.getElementById("successModal").classList.add("show");
  }
);

document.getElementById("searchInput").addEventListener(
  "input", renderFoods
);

renderCategories();
renderFoods();
updateCart();

