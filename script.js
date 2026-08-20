/* =========================================
   AUTH
   ========================================= */
function login() {
  const phone = document.getElementById("phone").value.trim();
  const pass  = document.getElementById("password").value.trim();
  if (phone && pass) {
    localStorage.setItem("shopuser", phone);
    window.location.href = "dashboard.html";
  } else {
    alert("Please enter your Mobile Number and Customer ID.");
  }
}

function checkLogin() {
  const user = localStorage.getItem("shopuser");
  if (!user) window.location.href = "login.html";
  return user;
}

/* =========================================
   EMOJI MAPPER
   ========================================= */
function getEmoji(name) {
  const n = name.toLowerCase();
  if (n.includes("milk") || n.includes("curd") || n.includes("butter") || n.includes("cheese") || n.includes("paneer")) return "🥛";
  if (n.includes("rice") || n.includes("wheat") || n.includes("flour"))   return "🌾";
  if (n.includes("sugar"))           return "🍬";
  if (n.includes("salt"))            return "🧂";
  if (n.includes("dal"))             return "🫘";
  if (n.includes("cooking oil"))     return "🫙";
  if (n.includes("onion") || n.includes("potato") || n.includes("tomato") ||
      n.includes("chilli") || n.includes("ginger") || n.includes("garlic") ||
      n.includes("spinach") || n.includes("carrot") || n.includes("beans") ||
      n.includes("cabbage"))         return "🥦";
  if (n.includes("apple"))           return "🍎";
  if (n.includes("banana"))          return "🍌";
  if (n.includes("orange"))          return "🍊";
  if (n.includes("bread"))           return "🍞";
  if (n.includes("egg"))             return "🥚";
  if (n.includes("tea") || n.includes("coffee")) return "☕";
  if (n.includes("biscuit") || n.includes("cornflake")) return "🍪";
  if (n.includes("noodle") || n.includes("maggi"))      return "🍜";
  if (n.includes("jam"))             return "🍓";
  if (n.includes("honey"))           return "🍯";
  if (n.includes("chicken"))         return "🍗";
  if (n.includes("fish"))            return "🐟";
  if (n.includes("ice cream"))       return "🍦";
  if (n.includes("cold drink") || n.includes("drink")) return "🥤";
  if (n.includes("chip"))            return "🥨";
  if (n.includes("dry fruit") || n.includes("almond")) return "🥜";
  if (n.includes("soap") || n.includes("shampoo") || n.includes("toothpaste") ||
      n.includes("detergent") || n.includes("cleaner") || n.includes("dishwash")) return "🧴";
  if (n.includes("gas"))             return "🔥";
  if (n.includes("notebook") || n.includes("pen")) return "📝";
  return "🛒";
}

/* =========================================
   DASHBOARD DATA LOADER
   ========================================= */
async function loadData() {
  const phone = checkLogin();

  const nameEl   = document.getElementById("userName");
  const avatarEl = document.getElementById("userAvatarLetter");
  if (nameEl)   nameEl.textContent   = phone;
  if (avatarEl) avatarEl.textContent = phone.charAt(0).toUpperCase();

  const res  = await fetch("data.json");
  const data = await res.json();
  const orders = (data.orders || []).filter(o => o.customer_phone === phone);

  if (orders.length === 0) {
    console.warn("No orders found for phone:", phone);
    return;
  }

  let totalSpent = 0, totalQty = 0;
  const productQty   = {};
  const productSpend = {};
  const dateSpend    = {};

  orders.forEach(o => {
    const val = o.price * o.quantity;
    totalSpent += val;
    totalQty   += o.quantity;

    productQty[o.product_name]   = (productQty[o.product_name]   || 0) + o.quantity;
    productSpend[o.product_name] = (productSpend[o.product_name] || 0) + val;

    const day   = parseInt(o.date.slice(8));
    const label = "Apr " + day;
    dateSpend[label] = (dateSpend[label] || 0) + val;
  });

  const byQtyDesc   = Object.entries(productQty).sort((a, b) => b[1] - a[1]);
  const byQtyAsc    = [...byQtyDesc].reverse();
  const bySpendDesc = Object.entries(productSpend).sort((a, b) => b[1] - a[1]);

  document.getElementById("totalSpent").textContent    = "₹" + totalSpent.toLocaleString("en-IN");
  document.getElementById("itemsPurchased").textContent = totalQty;
  document.getElementById("totalOrders").textContent   = orders.length;

  let topName = "-", topQty = 0;
  if (byQtyDesc.length > 0) {
    [topName, topQty] = byQtyDesc[0];
    document.getElementById("topProductName").textContent = topName;
    document.getElementById("topProductQty").textContent  = topQty + " units";
    document.getElementById("topEmoji").textContent       = getEmoji(topName);
  }

  function makeItem(name, value) {
    return `<li>
      <span class="prod-icon">${getEmoji(name)}</span>
      <span class="prod-name">${name}</span>
      <span class="prod-qty">${value}</span>
      <span class="prod-arrow">&#8250;</span>
    </li>`;
  }

  document.getElementById("mostList").innerHTML =
    byQtyDesc.slice(0, 3).map(([n, v]) => makeItem(n, v)).join("");

  document.getElementById("leastList").innerHTML =
    byQtyAsc.slice(0, 3).map(([n, v]) => makeItem(n, v)).join("");

  document.getElementById("favList").innerHTML =
    bySpendDesc.slice(0, 3).map(([n, v]) => makeItem(n, "₹" + v.toLocaleString("en-IN"))).join("");

  renderNotifications(totalSpent, totalQty, orders.length, topName, topQty);

  drawCharts(byQtyDesc, dateSpend);
}

/* =========================================
   NOTIFICATIONS (bell dropdown content)
   ========================================= */
function renderNotifications(totalSpent, totalQty, ordersCount, topName, topQty) {
  const list = document.getElementById("notifList");
  if (!list) return;

  const notifications = [
    `Your top product this month is <b>${topName}</b> (${topQty} units).`,
    `You've spent <b>₹${totalSpent.toLocaleString("en-IN")}</b> across <b>${ordersCount}</b> orders this month.`,
    `${totalQty} items purchased in total this month.`
  ];

  list.innerHTML = notifications.map(n => `<li>${n}</li>`).join("");
}

/* =========================================
   UI INTERACTIONS — bell, home, settings
   ========================================= */
function initUI() {

  const bellBtn    = document.getElementById("bellBtn");
  const notifPanel = document.getElementById("notifPanel");

  if (bellBtn && notifPanel) {
    bellBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notifPanel.classList.toggle("open");
      const dot = bellBtn.querySelector(".notif-dot");
      if (dot) dot.style.display = "none";
    });

    document.addEventListener("click", (e) => {
      if (!notifPanel.contains(e.target) && !bellBtn.contains(e.target)) {
        notifPanel.classList.remove("open");
      }
    });
  }

  const homeBtn = document.getElementById("homeBtn");
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      const main = document.querySelector(".main-area");
      if (main && main.scrollTo) {
        main.scrollTo({ top: 0, behavior: "smooth" });
      } else if (main) {
        main.scrollTop = 0;
      }
    });
  }

  const settingsLink    = document.getElementById("settingsLink");
  const settingsOverlay = document.getElementById("settingsOverlay");
  const closeSettings   = document.getElementById("closeSettings");
  const settingsLogout  = document.getElementById("settingsLogout");
  const settingsPhone   = document.getElementById("settingsPhone");

  if (settingsLink && settingsOverlay) {
    settingsLink.addEventListener("click", (e) => {
      e.preventDefault();
      if (settingsPhone) settingsPhone.textContent = localStorage.getItem("shopuser") || "-";
      settingsOverlay.classList.add("open");
    });
  }

  if (closeSettings && settingsOverlay) {
    closeSettings.addEventListener("click", () => settingsOverlay.classList.remove("open"));
  }

  if (settingsOverlay) {
    settingsOverlay.addEventListener("click", (e) => {
      if (e.target === settingsOverlay) settingsOverlay.classList.remove("open");
    });
  }

  if (settingsLogout) {
    settingsLogout.addEventListener("click", () => {
      localStorage.removeItem("shopuser");
      window.location.href = "login.html";
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (notifPanel) notifPanel.classList.remove("open");
      if (settingsOverlay) settingsOverlay.classList.remove("open");
    }
  });
}

/* =========================================
   CHART RENDERER
   ========================================= */
function drawCharts(byQtyDesc, dateSpend) {
  const GOLD = ["#C8A96A", "#D9BF8C", "#E8D4A8", "#F0E3C0", "#B89050", "#A07840"];

  const sortedDates = Object.keys(dateSpend).sort(
    (a, b) => parseInt(a.split(" ")[1]) - parseInt(b.split(" ")[1])
  );
  const dateValues = sortedDates.map(d => dateSpend[d]);

  new Chart(document.getElementById("lineChart").getContext("2d"), {
    type: "line",
    data: {
      labels: sortedDates,
      datasets: [{
        label: "Daily Spend",
        data: dateValues,
        borderColor: "#C8A96A",
        backgroundColor: "rgba(200,169,106,0.10)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#C8A96A",
        pointRadius: 4,
        pointHoverRadius: 7,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => "₹" + ctx.raw.toLocaleString("en-IN") } }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#BBBBBB", font: { size: 10, family: "Inter" }, maxTicksLimit: 10 }
        },
        y: {
          grid: { color: "#F0EAE0" },
          ticks: {
            color: "#BBBBBB",
            font: { size: 10, family: "Inter" },
            callback: v => "₹" + (v >= 1000 ? (v / 1000).toFixed(0) + "k" : v)
          }
        }
      }
    }
  });

  const top6   = byQtyDesc.slice(0, 6);
  const labels = top6.map(([n]) => n);
  const values = top6.map(([, v]) => v);
  const total  = values.reduce((a, b) => a + b, 0);
  const topPct = total > 0 ? ((values[0] / total) * 100).toFixed(1) : "0";

  document.getElementById("donutLabel").textContent = topPct + "%";

  document.getElementById("pieLegend").innerHTML = top6.map(([name], i) =>
    `<li class="legend-item">
       <span class="legend-dot" style="background:${GOLD[i]}"></span>
       <span>${name}</span>
     </li>`
  ).join("");

  new Chart(document.getElementById("pieChart").getContext("2d"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: GOLD,
        borderWidth: 3,
        borderColor: "#FFFFFF",
        hoverOffset: 6
      }]
    },
    options: {
      responsive: false,
      cutout: "64%",
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.raw} units` } }
      }
    }
  });
}