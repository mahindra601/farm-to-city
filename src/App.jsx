
import { useState, useEffect } from "react";
import "./App.css";

const locations = {
  "Andhra Pradesh": {
    "West Godavari": {
      "Jangareddygudem": ["Jangareddygudem", "Devulapalli"],
      "Koyyalagudem": ["Koyyalagudem", "Kannapuram"]
    },
    "Krishna": {
      "Vijayawada": ["Vijayawada", "Benz Circle"]
    }
  },
  "Telangana": {
    "Hyderabad": {
      "Hyderabad": ["Madhapur", "Kukatpally"]
    }
  }
};

const products = [
  { id: 1, name: "Tomatoes", price: 30, unit: "kg", category: "Vegetables", farmer: "Ravi Farms", areas: ["Jangareddygudem", "Devulapalli"] },
  { id: 2, name: "Potatoes", price: 35, unit: "kg", category: "Vegetables", farmer: "Sri Farms", areas: ["Jangareddygudem", "Kukatpally"] },
  { id: 3, name: "Onions", price: 40, unit: "kg", category: "Vegetables", farmer: "Green Farms", areas: ["Jangareddygudem", "Vijayawada"] },
  { id: 4, name: "Fresh Milk", price: 60, unit: "litre", category: "Dairy", farmer: "Healthy Dairy", areas: ["Jangareddygudem", "Devulapalli"] },
  { id: 5, name: "Bananas", price: 50, unit: "dozen", category: "Fruits", farmer: "Nature Farms", areas: ["Jangareddygudem", "Kukatpally"] },
  { id: 6, name: "Eggs", price: 7, unit: "piece", category: "Dairy", farmer: "Fresh Poultry", areas: ["Jangareddygudem", "Vijayawada"] }
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [mandal, setMandal] = useState("");
  const [village, setVillage] = useState("");

  const [cart, setCart] = useState(() =>
    readStorage("farmToCityCart", {})
  );

  const [farmerProducts, setFarmerProducts] = useState(() =>
    readStorage("farmToCityProducts", [])
  );

  const [orders, setOrders] = useState(() =>
    readStorage("farmToCityOrders", [])
  );

  const [farmerName, setFarmerName] = useState("");
  const [phone, setPhone] = useState("");
  const [farmProduct, setFarmProduct] = useState("");
  const [farmPrice, setFarmPrice] = useState("");
  const [farmQuantity, setFarmQuantity] = useState("");

  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  useEffect(() => {
    localStorage.setItem("farmToCityCart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("farmToCityProducts", JSON.stringify(farmerProducts));
  }, [farmerProducts]);

  useEffect(() => {
    localStorage.setItem("farmToCityOrders", JSON.stringify(orders));
  }, [orders]);

  const districts = state ? Object.keys(locations[state]) : [];
  const mandals = district ? Object.keys(locations[state][district]) : [];
  const villages = mandal ? locations[state][district][mandal] : [];

  const allProducts = [...products, ...farmerProducts];

  const availableProducts = allProducts.filter(product =>
    product.areas?.includes(mandal)
  );

  const cartProducts = allProducts.filter(product => cart[product.id]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const total = cartProducts.reduce(
    (sum, product) =>
      sum + Number(product.price) * cart[product.id],
    0
  );

  const totalOrderValue = orders.reduce(
    (sum, order) => sum + Number(order.total),
    0
  );

  const deliveredValue = orders
    .filter(order => order.status === "Delivered")
    .reduce((sum, order) => sum + Number(order.total), 0);

  const commission = deliveredValue * 0.05;

  function addToCart(product) {
    setCart(old => ({
      ...old,
      [product.id]: (old[product.id] || 0) + 1
    }));
  }

  function registerProduct(e) {
    e.preventDefault();

    if (!mandal) {
      alert("Please select your delivery location first.");
      return;
    }

    const newProduct = {
      id: Date.now(),
      farmer: farmerName.trim(),
      phone,
      name: farmProduct.trim(),
      price: Number(farmPrice),
      quantity: Number(farmQuantity),
      unit: "kg",
      category: "Farm Produce",
      areas: [mandal]
    };

    setFarmerProducts(old => [...old, newProduct]);

    setFarmerName("");
    setPhone("");
    setFarmProduct("");
    setFarmPrice("");
    setFarmQuantity("");

    alert("Product submitted successfully!");
  }

  function removeProduct(id) {
    setFarmerProducts(old =>
      old.filter(product => product.id !== id)
    );

    setCart(old => {
      const updated = { ...old };
      delete updated[id];
      return updated;
    });
  }

  function confirmOrder(e) {
    e.preventDefault();

    if (total < 100) {
      alert("Minimum order amount is ₹100.");
      return;
    }

    const order = {
      orderId: "FTC" + Date.now(),
      customerName,
      customerPhone,
      customerAddress,
      state,
      district,
      mandal,
      village,
      items: cartProducts.map(product => ({
        name: product.name,
        price: product.price,
        quantity: cart[product.id]
      })),
      total,
      orderDate: new Date().toISOString(),
      status: "Order placed"
    };

    setOrders(old => [...old, order]);

    alert(
      `Order placed successfully!\nOrder ID: ${order.orderId}\nTotal: ₹${total}`
    );

    setCart({});
    setShowCheckout(false);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
  }

  function updateOrderStatus(orderId, newStatus) {
    setOrders(old =>
      old.map(order =>
        order.orderId === orderId
          ? { ...order, status: newStatus }
          : order
      )
    );
  }

  return (
    <div className="app">

      <nav className="navbar">
        <h2>🌱 Farm to City</h2>
        <div className="nav-links">
          <a href="#location">Location</a>
          <a href="#products">Products</a>
          <a href="#cart">Cart ({cartCount})</a>
          <a href="#farmer">Farmer Portal</a>
          <a href="#admin">Admin Dashboard</a>
        </div>
      </nav>

      <section className="hero">
        <h1>Fresh From Farms to Your Home</h1>
        <p>Support farmers. Enjoy fresh products.</p>
      </section>

      <section className="location-section" id="location">
        <h2>Select Delivery Location</h2>

        <select value={state} onChange={e => {
          setState(e.target.value);
          setDistrict("");
          setMandal("");
          setVillage("");
        }}>
          <option value="">Select State</option>
          {Object.keys(locations).map(x => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>

        <select value={district} disabled={!state} onChange={e => {
          setDistrict(e.target.value);
          setMandal("");
          setVillage("");
        }}>
          <option value="">Select District</option>
          {districts.map(x => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>

        <select value={mandal} disabled={!district} onChange={e => {
          setMandal(e.target.value);
          setVillage("");
        }}>
          <option value="">Select Mandal</option>
          {mandals.map(x => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>

        <select value={village} disabled={!mandal}
          onChange={e => setVillage(e.target.value)}>
          <option value="">Select Village / Area</option>
          {villages.map(x => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>

        {village && (
          <p className="location-result">
            Delivery location: {village}, {mandal}, {district}, {state}
          </p>
        )}
      </section>

      <section className="products" id="products">
        <h2>Available Farm Products</h2>

        {!mandal ? (
          <p>Select your location first to see products.</p>
        ) : availableProducts.length === 0 ? (
          <p>No products available in this mandal yet.</p>
        ) : (
          <div className="product-grid">
            {availableProducts.map(product => (
              <div className="product-card" key={product.id}>
                <h3>{product.name}</h3>
                <p>₹{product.price} / {product.unit}</p>
                <p>Category: {product.category}</p>
                <p>Farmer: {product.farmer}</p>
                <p>Available: {product.quantity ?? "Not specified"} {product.unit}</p>
                <button onClick={() => addToCart(product)}>
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="cart-section" id="cart">
        <h2>Your Shopping Cart</h2>

        {cartCount === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <>
            {cartProducts.map(product => (
              <div className="farmer-product" key={product.id}>
                <h3>{product.name}</h3>
                <p>Price: ₹{product.price}</p>
                <p>Quantity: {cart[product.id]}</p>

                <button onClick={() =>
                  setCart(old => ({
                    ...old,
                    [product.id]: old[product.id] + 1
                  }))
                }>+</button>

                <button onClick={() =>
                  setCart(old => {
                    const updated = { ...old };
                    if (updated[product.id] <= 1) {
                      delete updated[product.id];
                    } else {
                      updated[product.id]--;
                    }
                    return updated;
                  })
                }>-</button>
              </div>
            ))}

            <h3>Total: ₹{total}</h3>
            <p>Minimum order: ₹100</p>

            <button onClick={() => setCart({})}>
              Clear Cart
            </button>

            <button
              disabled={total < 100}
              onClick={() => setShowCheckout(true)}
            >
              Proceed to Checkout
            </button>

            {total < 100 && (
              <p>Add products worth ₹{100 - total} more to checkout.</p>
            )}
          </>
        )}
      </section>

      {showCheckout && (
        <section className="farmer-portal" id="checkout">
          <h2>🛒 Checkout</h2>

          <h3>Order Summary</h3>

          {cartProducts.map(product => (
            <p key={product.id}>
              {product.name} × {cart[product.id]} = ₹
              {product.price * cart[product.id]}
            </p>
          ))}

          <h2>Total Amount: ₹{total}</h2>

          <form onSubmit={confirmOrder}>
            <input
              type="text"
              placeholder="Customer Full Name"
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
              required
            />

            <input
              type="tel"
              placeholder="Mobile Number"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value)}
              pattern="[0-9]{10}"
              required
            />

            <textarea
              placeholder="Complete Delivery Address"
              value={customerAddress}
              onChange={e => setCustomerAddress(e.target.value)}
              required
            />

            <p>
              Delivery location: {village}, {mandal}, {district}, {state}
            </p>

            <button type="submit">Confirm Order</button>

            <button type="button" onClick={() => setShowCheckout(false)}>
              Back to Cart
            </button>
          </form>
        </section>
      )}

      <section className="farmer-portal" id="farmer">
        <h2>Farmer Registration Portal</h2>
        <p>Register your farm products and connect with customers.</p>

        <form onSubmit={registerProduct}>
          <input
            type="text"
            placeholder="Farmer Full Name"
            value={farmerName}
            onChange={e => setFarmerName(e.target.value)}
            required
          />

          <input
            type="tel"
            placeholder="Mobile Number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            pattern="[0-9]{10}"
            required
          />

          <input
            type="text"
            placeholder="Product Name"
            value={farmProduct}
            onChange={e => setFarmProduct(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Price in ₹"
            value={farmPrice}
            onChange={e => setFarmPrice(e.target.value)}
            min="1"
            required
          />

          <input
            type="number"
            placeholder="Available Quantity"
            value={farmQuantity}
            onChange={e => setFarmQuantity(e.target.value)}
            min="1"
            required
          />

          <button type="submit">Submit Product</button>
        </form>

        <h3>My Submitted Products</h3>

        {farmerProducts.length === 0 ? (
          <p>No products submitted yet.</p>
        ) : (
          farmerProducts.map(product => (
            <div className="farmer-product" key={product.id}>
              <strong>{product.name}</strong>
              <p>Farmer: {product.farmer}</p>
              <p>Price: ₹{product.price}</p>
              <p>Quantity: {product.quantity} {product.unit}</p>
              <button onClick={() => removeProduct(product.id)}>
                Delete Product
              </button>
            </div>
          ))
        )}
      </section>

      <section className="farmer-portal" id="admin">
        <h2>⚙️ Farm to City Admin Dashboard</h2>

        <div className="product-grid">
          <div className="product-card">
            <h3>Total Products</h3>
            <h1>{products.length + farmerProducts.length}</h1>
          </div>

          <div className="product-card">
            <h3>Farmer Products</h3>
            <h1>{farmerProducts.length}</h1>
          </div>

          <div className="product-card">
            <h3>Total Orders</h3>
            <h1>{orders.length}</h1>
          </div>

          <div className="product-card">
            <h3>Total Order Value</h3>
            <h1>₹{totalOrderValue.toFixed(2)}</h1>
          </div>

          <div className="product-card">
            <h3>Delivered Order Value</h3>
            <h1>₹{deliveredValue.toFixed(2)}</h1>
          </div>

          <div className="product-card">
            <h3>Estimated 5% Commission</h3>
            <h1>₹{commission.toFixed(2)}</h1>
          </div>
        </div>

        <h2>Customer Orders</h2>

        {orders.length === 0 ? (
          <p>No orders received yet.</p>
        ) : (
          orders.map(order => (
            <div className="farmer-product" key={order.orderId}>
              <h3>Order ID: {order.orderId}</h3>
              <p>Customer: {order.customerName}</p>
              <p>Phone: {order.customerPhone}</p>
              <p>Address: {order.customerAddress}</p>
              <p>Location: {order.village}, {order.mandal}</p>
              <p>Total: ₹{order.total}</p>
              <p>Date: {new Date(order.orderDate).toLocaleString()}</p>
              <p>Status: <strong>{order.status}</strong></p>

              <label>Update Order Status: </label>

              <select
                value={order.status}
                onChange={e =>
                  updateOrderStatus(order.orderId, e.target.value)
                }
              >
                <option>Order placed</option>
                <option>Accepted</option>
                <option>Preparing</option>
                <option>Out for delivery</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>

              <h4>Ordered Products</h4>

              {order.items.map((item, index) => (
                <p key={index}>
                  {item.name} × {item.quantity} — ₹
                  {item.price * item.quantity}
                </p>
              ))}
            </div>
          ))
        )}

        <h2>Farmer Product Management</h2>

        {farmerProducts.length === 0 ? (
          <p>No farmer products available.</p>
        ) : (
          farmerProducts.map(product => (
            <div className="farmer-product" key={product.id}>
              <h3>{product.name}</h3>
              <p>Farmer: {product.farmer}</p>
              <p>Phone: {product.phone}</p>
              <p>Price: ₹{product.price}</p>
              <p>Quantity: {product.quantity} {product.unit}</p>

              <button onClick={() => removeProduct(product.id)}>
                Remove Product
              </button>
            </div>
          ))
        )}
      </section>

      <footer>
        © 2027 Farm to City | Connecting Farmers and Customers
      </footer>

    </div>
  );
}

export default App;
