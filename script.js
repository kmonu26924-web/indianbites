function scrollToMenu() {
  document.getElementById("menu").scrollIntoView({
    behavior: "smooth"
  });
  closeMenu();
}

function filterMenu(category) {
  let cards = document.querySelectorAll(".card");
  let buttons = document.querySelectorAll(".filters button");

  buttons.forEach(btn => btn.classList.remove("active"));
  event.target.classList.add("active");

  cards.forEach(card => {
    if (category === "all" || card.classList.contains(category)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

function toggleMenu() {
  let navMenu = document.getElementById("navMenu");
  let hamburger = document.querySelector(".hamburger");
  
  navMenu.classList.toggle("active");
  hamburger.classList.toggle("active");
}

function closeMenu() {
  let navMenu = document.getElementById("navMenu");
  let hamburger = document.querySelector(".hamburger");
  
  navMenu.classList.remove("active");
  hamburger.classList.remove("active");
}

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", closeMenu);
});

// ORDER SYSTEM
let selectedItems = [];
let cart = [];

function openOrderModal(preselectFromCart = false) {
  document.getElementById("orderModal").style.display = "block";
  document.getElementById("orderSuccess").style.display = "none";
  document.querySelectorAll(".modal-card").forEach(card => card.classList.remove("selected"));
  document.getElementById("userName").value = "";
  document.getElementById("userMobile").value = "";

  if (preselectFromCart && cart.length > 0) {
    selectedItems = cart.map(item => ({ ...item }));
    document.getElementById("menuSelection").style.display = "none";
    document.getElementById("userDetails").style.display = "block";
    document.getElementById("nextBtn").disabled = false;
    renderSelectedItems();
  } else {
    selectedItems = [];
    document.getElementById("menuSelection").style.display = "block";
    document.getElementById("userDetails").style.display = "none";
    document.getElementById("nextBtn").disabled = true;
  }

  closeMenu();
}

function closeOrderModal() {
  document.getElementById("orderModal").style.display = "none";
  selectedItems = [];
  document.getElementById("userName").value = "";
  document.getElementById("userMobile").value = "";
}

function addToCart(itemName, itemPrice) {
  const item = cart.find(product => product.name === itemName);

  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ name: itemName, price: itemPrice, quantity: 1 });
  }

  updateCartDisplay();
}

function viewCart() {
  updateCartDisplay();
  document.getElementById("cartModal").style.display = "block";
  closeMenu();
}

function closeCartModal() {
  document.getElementById("cartModal").style.display = "none";
}

function updateCartDisplay() {
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalElement = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const checkoutBtn = document.getElementById("checkoutBtn");

  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<div class="cart-empty"><p>Your cart is empty.</p></div>';
    cartTotalElement.innerHTML = "";
    checkoutBtn.disabled = true;
    cartCount.textContent = "0";
    return;
  }

  let total = 0;
  let itemCount = 0;

  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    itemCount += item.quantity;

    const itemDiv = document.createElement("div");
    itemDiv.className = "cart-item";
    itemDiv.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-qty">Qty: ${item.quantity}</div>
      </div>
      <div class="cart-item-price">₹${item.price * item.quantity}</div>
      <button class="cart-remove-btn" onclick="removeFromCart(${index})">Remove</button>
    `;

    cartItemsContainer.appendChild(itemDiv);
  });

  cartTotalElement.innerHTML = `Total: ₹${total}`;
  checkoutBtn.disabled = false;
  cartCount.textContent = itemCount;
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartDisplay();
}

function checkoutFromCart() {
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  selectedItems = cart.map(item => ({ ...item }));
  closeCartModal();
  openOrderModal(true);
}

function selectItem(element, itemName, itemPrice) {
  element.classList.toggle("selected");

  const itemIndex = selectedItems.findIndex(item => item.name === itemName);

  if (itemIndex > -1) {
    selectedItems.splice(itemIndex, 1);
  } else {
    selectedItems.push({ name: itemName, price: itemPrice, quantity: 1 });
  }

  document.getElementById("nextBtn").disabled = selectedItems.length === 0;
}

function goToUserDetails() {
  if (selectedItems.length === 0) {
    alert("Please select at least one item!");
    return;
  }

  document.getElementById("menuSelection").style.display = "none";
  document.getElementById("userDetails").style.display = "block";
  renderSelectedItems();
}

function renderSelectedItems() {
  const itemsList = document.getElementById("selectedItems");
  itemsList.innerHTML = "";
  let total = 0;

  selectedItems.forEach((item, index) => {
    const itemTotal = item.price * (item.quantity || 1);
    total += itemTotal;

    const itemDiv = document.createElement("div");
    itemDiv.className = "selected-item";
    itemDiv.innerHTML = `
      <span class="item-name">${item.name}${item.quantity > 1 ? ` <small class="item-qty">(x${item.quantity})</small>` : ""}</span>
      <span>
        <span class="item-price">₹${itemTotal}</span>
        <button class="remove-item" onclick="removeItem(${index})">Remove</button>
      </span>
    `;

    itemsList.appendChild(itemDiv);
  });

  document.getElementById("totalPrice").innerHTML = `Total: ₹${total}`;
}

function removeItem(index) {
  selectedItems.splice(index, 1);
  if (selectedItems.length === 0) {
    goBackToMenu();
  } else {
    renderSelectedItems();
  }
}

function goBackToMenu() {
  document.getElementById("userDetails").style.display = "none";
  document.getElementById("menuSelection").style.display = "block";
}

function placeOrder() {
  const userName = document.getElementById("userName").value.trim();
  const userMobile = document.getElementById("userMobile").value.trim();

  if (!userName) {
    alert("Please enter your name!");
    return;
  }

  if (!userMobile) {
    alert("Please enter your mobile number!");
    return;
  }

  if (userMobile.length !== 10 || isNaN(userMobile)) {
    alert("Please enter a valid 10-digit mobile number!");
    return;
  }

  const orderId = generateOrderId();

  document.getElementById("userDetails").style.display = "none";
  document.getElementById("orderSuccess").style.display = "block";
  document.getElementById("orderId").innerHTML = `Order ID: <strong>${orderId}</strong><br>Name: ${userName}<br>Mobile: ${userMobile}`;

  selectedItems = [];
  cart = [];
  updateCartDisplay();

  document.getElementById("userName").value = "";
  document.getElementById("userMobile").value = "";
}

function generateOrderId() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `IB${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`;
}

window.onclick = function(event) {
  const orderModal = document.getElementById("orderModal");
  const cartModal = document.getElementById("cartModal");

  if (event.target === orderModal) {
    closeOrderModal();
  }

  if (event.target === cartModal) {
    closeCartModal();
  }
};

window.onclick = function(event) {
  const orderModal = document.getElementById("orderModal");
  const cartModal = document.getElementById("cartModal");

  if (event.target === orderModal) {
    closeOrderModal();
  }

  if (event.target === cartModal) {
    closeCartModal();
  }
};