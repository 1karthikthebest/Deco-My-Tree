
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const homePage = $("homePage");
  const treePage = $("treePage");
  const tree = $("tree");
  const count = $("count");
  const status = $("connectionStatus");

  const hangButton = $("hangButton");
  const cancelButton = $("cancelButton");
  const hint = $("hint");

  const writeBox = $("writeBox");
  const form = $("form");
  const nameInput = $("nameInput");
  const messageInput = $("messageInput");
  const formError = $("formError");

  const readBox = $("readBox");
  const readGift = $("readGift");
  const readMessage = $("readMessage");
  const readName = $("readName");

  const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "login-app-59b6d.firebaseapp.com",
    databaseURL: "https://login-app-59b6d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "login-app-59b6d",
    appId: "1:112480761150:web:a3bf4d9c5c27c4abcc686f"
  };

  let db = null;
  let placing = false;
  let tapX = 50;
  let tapY = 50;
  let displayedIds = new Set();
  let giftCount = 0;

  // PAGE NAVIGATION
  function showPage(page) {
    homePage.hidden = page !== "home";
    treePage.hidden = page !== "tree";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("enterButton")?.addEventListener("click", () => showPage("tree"));
  $("navEnter")?.addEventListener("click", () => showPage("tree"));

  ["backHome", "backHomeButton"].forEach(id => {
    $(id)?.addEventListener("click", event => {
      event.preventDefault();
      showPage("home");
    });
  });

  ["featureGift", "featureWish", "featureTree"].forEach(id => {
    $(id)?.addEventListener("click", () => showPage("tree"));
  });

  // STATUS
  function setStatus(message) {
    if (status) status.textContent = message;
  }

  // DISPLAY GIFTS
  function showGift(gift, id) {
    if (!gift || !/^gift[1-4]\.png$/.test(gift.picture || "")) return;
    if (displayedIds.has(id)) return;

    const x = Number(gift.x);
    const y = Number(gift.y);

    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    displayedIds.add(id);

    const img = document.createElement("img");
    img.className = "gift";
    img.src = `assets/${gift.picture}`;
    img.alt = "Gift from " + (gift.name || "someone");
    img.style.left = `${Math.max(3, Math.min(97, x))}%`;
    img.style.top = `${Math.max(3, Math.min(97, y))}%`;

    img.addEventListener("click", event => {
      event.stopPropagation();
      readGift.src = `assets/${gift.picture}`;
      readName.textContent = `A wish from ${gift.name || "someone"}`;
      readMessage.textContent = gift.message || "";
      readBox.showModal();
    });

    tree.appendChild(img);
    giftCount++;
    count.textContent = giftCount;
  }

  // PLACEMENT MODE
  function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    if (hint) hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
  }

  hangButton.addEventListener("click", () => {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
  });

  cancelButton.addEventListener("click", stopPlacing);

  tree.addEventListener("click", event => {
    if (!placing || event.target.closest(".gift")) return;

    const rect = tree.getBoundingClientRect();

    tapX = Math.max(3, Math.min(97,
      Math.round((event.clientX - rect.left) / rect.width * 100)
    ));

    tapY = Math.max(3, Math.min(97,
      Math.round((event.clientY - rect.top) / rect.height * 100)
    ));

    stopPlacing();
    formError.textContent = "";
    writeBox.showModal();
  });

  // SAVE WISH
  form.addEventListener("submit", async event => {
    event.preventDefault();
    formError.textContent = "";

    const selected = form.querySelector('input[name="gift"]:checked');
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!selected || !name || !message) {
      formError.textContent = "Choose a gift and enter your name and wish.";
      return;
    }

    if (name.length > 30 || message.length > 200) {
      formError.textContent = "Please shorten your name or wish.";
      return;
    }

    const gift = {
      name,
      message,
      picture: selected.value,
      x: tapX,
      y: tapY
    };

    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Placing...";

    try {
      if (db) {
        await db.push(gift);
      } else {
        const id = "local-" + Date.now();
        const saved = JSON.parse(localStorage.getItem("treeOfWishes") || "[]");
        saved.push({ id, gift });
        localStorage.setItem("treeOfWishes", JSON.stringify(saved));
        showGift(gift, id);
      }

      writeBox.close();
      form.reset();

    } catch (error) {
      console.error(error);
      formError.textContent = "Could not save your gift. Check Firebase rules.";
    } finally {
      submit.disabled = false;
      submit.textContent = "Place my gift ✦";
    }
  });

  // LOCAL DEMO
  function loadLocalGifts() {
    try {
      const saved = JSON.parse(localStorage.getItem("treeOfWishes") || "[]");
      saved.forEach((item, index) => {
        showGift(item.gift, item.id || `old-${index}`);
      });
    } catch (error) {
      console.error("Could not load local gifts:", error);
    }
  }

  // CLOSE DIALOGS
  $("formCancel").addEventListener("click", () => writeBox.close());
  $("formX").addEventListener("click", () => writeBox.close());
  $("closeButton").addEventListener("click", () => readBox.close());
  $("readClose").addEventListener("click", () => readBox.close());

  // SNOWFALL
  const snowLayer = $("snow");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (snowLayer && !reducedMotion) {
    const snowCount = window.innerWidth < 650 ? 35 : 85;

    for (let i = 0; i < snowCount; i++) {
      const snow = document.createElement("span");
      snow.className = "snowflake";
      snow.textContent = Math.random() > 0.5 ? "❄" : "•";
      snow.style.left = Math.random() * 100 + "%";
      snow.style.fontSize = (Math.random() * 9 + 4) + "px";
      snow.style.animationDuration = (Math.random() * 8 + 7) + "s";
      snow.style.animationDelay = -(Math.random() * 15) + "s";
      snow.style.opacity = Math.random() * 0.6 + 0.2;
      snowLayer.appendChild(snow);
    }
  }

  // FIREBASE
  try {
    if (typeof firebase === "undefined") {
      throw new Error("Firebase SDK did not load.");
    }

    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    db = firebase.database().ref("gifts");

    db.on("child_added", snapshot => {
      showGift(snapshot.val(), snapshot.key);
    });

    setStatus("Live wish tree · connected");

  } catch (error) {
    console.error("Firebase unavailable:", error);
    loadLocalGifts();
    setStatus("Local demo · gifts stay in this browser");
  }

  // HOMEPAGE TREE IMAGE CHECK
  const homepageTree = document.querySelector(".christmas-tree");

  if (homepageTree) {
    homepageTree.addEventListener("error", () => {
      console.error("Check that Tree2.jpg exists beside index.html.");
    });
  }

  console.log("%c✦ Decorate My Tree ✦", "color:#e9c58b;font-size:22px;font-weight:bold;");
});
