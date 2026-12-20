/* ===== SHARED HELPERS ===== */
const $ = id => document.getElementById(id);
const store = {
  get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
};
const money = n => "R" + n.toLocaleString("en-ZA", { minimumFractionDigits: 2 });
const hasPic = u => u && !/^PASTE/i.test(u);
const pic = u => hasPic(u) ? ` data-img="${u}"` : "";
const applyPics = () => document.querySelectorAll("[data-img]").forEach(e => e.style.backgroundImage = `url("${e.dataset.img}")`);
const safeNext = n => /^[\w-]+\.html(\?[\w=&%.-]*)?$/i.test(n || "") ? n : "index.html";
const loginLink = next => "signin.html?next=" + encodeURIComponent(next);

let user = store.get("indoni_user", null);
let cart = store.get("indoni_cart", []);
const saveCart = () => store.set("indoni_cart", cart);
const total = () => cart.reduce((a, c) => a + c.total, 0);

/* ===== HEADER + FOOTER ON EVERY PAGE ===== */
function header(){
  document.body.insertAdjacentHTML("afterbegin", `
    <header class="top">
      <a class="brand" href="index.html">MT Booking</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="hotels.html">Hotels</a>
        <a href="about.html">About</a>
        <a href="index.html#services">Services</a>
        ${user ? `<a href="bookings.html">My bookings</a>` : ""}
        <a href="cart.html">Cart (${cart.length})</a>
        ${user ? `<span class="welcome" id="who"></span><a href="#" id="out">Sign out</a>`
               : `<a class="btn-line" href="signin.html">Sign in</a>`}
      </nav>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="foot">MT Booking &middot; Durban, South Africa</footer>`);
  if (user){
    $("who").textContent = "Welcome " + user.name;
    $("out").onclick = e => { e.preventDefault(); user = null; localStorage.removeItem("indoni_user"); location.href = "index.html"; };
  }
}

/* ===== HOME ===== */
function pHome(){
  if (hasPic(IMAGES.home)) $("hero").style.backgroundImage =
    `linear-gradient(rgba(42,40,38,.55),rgba(42,40,38,.55)),url("${IMAGES.home}")`;
}

/* ===== SERVICES (home page) ===== */
function pServices(){
  if (!$("svc") || typeof SERVICES === "undefined") return;
  $("svc").innerHTML = SERVICES.map(s => `<div class="tile"${pic(s.img)}><span>${s.name}</span></div>`).join("");
  applyPics();
}

/* ===== HOTEL LIST ===== */
function pHotels(){
  const draw = () => {
    const q = $("search").value.toLowerCase().trim(), s = +$("stars").value;
    const list = HOTELS.filter(h => (!s || h.stars === s) && (h.name + " " + h.location).toLowerCase().includes(q));
    $("grid").innerHTML = list.length ? list.map(h => `
      <article class="card">
        <div class="pic"${pic(h.img)}></div>
        <div class="body">
          <h3>${h.name}</h3>
          <div class="stars">${"★".repeat(h.stars)}</div>
          <div class="loc">${h.location}</div>
          <div class="price">${money(h.price)} <small>/ per night</small></div>
          <a class="btn-gold" href="hotel.html?id=${h.id}">View details</a>
        </div>
      </article>`).join("") : `<p>No hotels match your search.</p>`;
    applyPics();
  };
  $("search").oninput = draw;
  $("stars").onchange = draw;
  draw();
}

/* ===== ONE HOTEL + RESERVE ===== */
function pHotel(){
  const id = +new URLSearchParams(location.search).get("id");
  const h = HOTELS.find(x => x.id === id);
  if (!h){ $("app").innerHTML = `<p>Hotel not found. <a href="hotels.html">Back to hotels</a></p>`; return; }
  const today = new Date().toISOString().slice(0, 10);
  $("app").innerHTML = `
    <a href="hotels.html">&larr; All hotels</a>
    <div class="detail">
      <div class="dpic"${pic(h.img)}></div>
      <div>
        <h1>${h.name}</h1>
        <div class="stars">${"★".repeat(h.stars)} <span class="dim">${h.stars}-star</span></div>
        <p class="dim">${h.location}</p>
        <p>${h.about}</p>
        <ul class="incl">${h.includes.map(i => `<li>${i}</li>`).join("")}</ul>
        <p class="total">${money(h.price)} <small>/ per night</small></p>
        <form id="rf">
          <div class="row">
            <label>Check in <input type="date" id="rIn" min="${today}" required></label>
            <label>Check out <input type="date" id="rOut" min="${today}" required></label>
          </div>
          <div class="row">
            <label>Rooms <input type="number" id="rRooms" min="1" max="10" value="1" required></label>
            <label>Guests <input type="number" id="rGuests" min="1" max="20" value="2" required></label>
          </div>
          <p id="msg" class="msg"></p>
          <button class="btn-gold" type="submit">Reserve &amp; add to cart</button>
        </form>
      </div>
    </div>`;
  applyPics();
  $("rf").onsubmit = e => {
    e.preventDefault();
    const nights = Math.round((new Date($("rOut").value) - new Date($("rIn").value)) / 864e5);
    if (nights < 1){ $("msg").textContent = "Check out must be after check in."; return; }
    if (!user){
      $("msg").innerHTML = `Please <a href="${loginLink("hotel.html?id=" + h.id)}">sign in</a> to reserve.`;
      return;
    }
    const rooms = +$("rRooms").value;
    cart.push({ id: Date.now(), hotel: h.name, checkIn: $("rIn").value, checkOut: $("rOut").value,
                rooms, guests: +$("rGuests").value, nights, total: nights * rooms * h.price });
    saveCart();
    location.href = "cart.html";
  };
}

/* ===== SIGN IN / SIGN UP ===== */
function pSignin(){
  let mode = "in";
  const next = safeNext(new URLSearchParams(location.search).get("next"));
  const tab = m => {
    mode = m;
    $("tIn").classList.toggle("on", m === "in");
    $("tUp").classList.toggle("on", m === "up");
    $("go").textContent = m === "in" ? "Sign in" : "Sign up";
    $("msg").textContent = "";
  };
  $("tIn").onclick = () => tab("in");
  $("tUp").onclick = () => tab("up");
  $("f").onsubmit = e => {
    e.preventDefault();
    const tidy = s => s.trim().replace(/\s+/g, " ");
    const name = tidy($("aName").value), surname = tidy($("aSurname").value), mobile = $("aMobile").value.replace(/\D/g, "");
    if (mobile.length < 9){ $("msg").textContent = "Enter a valid mobile number."; return; }
    const users = store.get("indoni_users", []);
    const match = users.find(u => u.mobile === mobile);
    if (mode === "up"){
      if (match){ $("msg").textContent = "That number is already registered. Use Sign in."; return; }
      user = { name: name.charAt(0).toUpperCase() + name.slice(1), surname, mobile };
      users.push(user); store.set("indoni_users", users);
    } else {
      if (!match || match.name.toLowerCase() !== name.toLowerCase() || match.surname.toLowerCase() !== surname.toLowerCase()){
        $("msg").textContent = "We could not find that account. Check your details or sign up."; return;
      }
      user = match;
    }
    store.set("indoni_user", user);
    $("box").innerHTML = `<h2 class="title" id="wl"></h2><p>Taking you back...</p>`;
    $("wl").textContent = "Welcome " + user.name;
    setTimeout(() => location.href = next, 1500);
  };
}

/* ===== CART ===== */
function pCart(){
  $("items").innerHTML = cart.length ? cart.map(c => `
    <div class="item">
      <div><strong>${c.hotel}</strong><br>${c.checkIn} to ${c.checkOut} (${c.nights} night${c.nights > 1 ? "s" : ""})<br>
      ${c.rooms} room${c.rooms > 1 ? "s" : ""}, ${c.guests} guest${c.guests > 1 ? "s" : ""}</div>
      <div><strong>${money(c.total)}</strong><br><button class="link" data-rm="${c.id}">Remove</button></div>
    </div>`).join("") : `<p>Your cart is empty. <a href="hotels.html">Browse hotels</a></p>`;
  $("sum").hidden = !cart.length;
  $("tot").textContent = money(total());
  document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => {
    cart = cart.filter(c => c.id !== +b.dataset.rm); saveCart(); location.reload();
  });
  $("pay").onclick = () => location.href = user ? "checkout.html" : loginLink("checkout.html");
}

/* ===== PAYMENT ===== */
function pCheckout(){
  if (!user){ location.replace(loginLink("checkout.html")); return; }
  if (!cart.length){ location.replace("hotels.html"); return; }
  $("tot").textContent = money(total());
  const method = () => document.querySelector("input[name=pay]:checked").value;
  document.querySelectorAll("input[name=pay]").forEach(r => r.onchange = () => $("cf").hidden = method() !== "card");
  $("pf").onsubmit = e => {
    e.preventDefault();
    const m = method();
    if (m === "card"){
      const n = $("cNum").value.replace(/\s/g, "");
      if (!/^\d{13,19}$/.test(n) || !/^\d{2}\/\d{2}$/.test($("cExp").value) || !/^\d{3,4}$/.test($("cCvv").value)){
        $("msg").textContent = "Check your card number, expiry and CVV."; return;
      }
    }
    const ref = "IND-" + Math.random().toString(36).slice(2, 8).toUpperCase(), t = total();
    const all = store.get("indoni_bookings", []);
    all.push({ ref, mobile: user.mobile, method: m, items: cart, total: t, date: new Date().toISOString() });
    store.set("indoni_bookings", all);
    cart = []; saveCart();
    $("box").innerHTML = `<h2 class="title">Booking confirmed</h2>
      <p>Reference: <strong>${ref}</strong></p><p>Total: ${money(t)}</p>
      <p>${m === "card" ? "Paid by card." : "Pay at the hotel when you arrive."}</p>
      <p><a class="btn-gold" href="hotels.html">Book another stay</a></p>`;
  };
}

/* ===== MY BOOKINGS ===== */
function pBookings(){
  if (!user){ location.replace(loginLink("bookings.html")); return; }
  const mine = store.get("indoni_bookings", []).filter(b => b.mobile === user.mobile).reverse();
  $("list").innerHTML = mine.length ? mine.map(b => `
    <article class="booking">
      <div class="bhead">
        <strong>Ref: ${b.ref}</strong>
        <span class="dim">${new Date(b.date).toLocaleDateString("en-ZA")}</span>
      </div>
      ${b.items.map(i => `<p><strong>${i.hotel}</strong><br>${i.checkIn} to ${i.checkOut} (${i.nights} night${i.nights > 1 ? "s" : ""}), ${i.rooms} room${i.rooms > 1 ? "s" : ""}, ${i.guests} guest${i.guests > 1 ? "s" : ""}</p>`).join("")}
      <p class="total">${money(b.total)} <small>${b.method === "card" ? "Paid by card" : "Pay at the hotel"}</small></p>
    </article>`).join("") : `<p>You have no bookings yet. <a href="hotels.html">Browse hotels</a></p>`;
}

/* ===== ABOUT ===== */
function pAbout(){
  const C = typeof CONTACT !== "undefined" ? CONTACT : {};
  const rows = [
    ["Phone", C.phone, v => "tel:" + v.replace(/\s/g, "")],
    ["Email", C.email, v => "mailto:" + v],
    ["Address", C.address],
    ["Hours", C.hours]
  ];
  $("contact").innerHTML = rows.filter(r => r[1] && !/^PASTE/i.test(r[1]))
    .map(([label, v, link]) => `<p><strong>${label}:</strong> ${link ? `<a href="${link(v)}">${v}</a>` : v}</p>`)
    .join("") || `<p>Contact details coming soon.</p>`;
}

/* ===== START ===== */
header();
({ home: () => { pHome(); pServices(); }, hotels: pHotels, hotel: pHotel, signin: pSignin, cart: pCart, checkout: pCheckout, bookings: pBookings, about: pAbout })[document.body.dataset.page]?.();
