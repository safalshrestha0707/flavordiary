const KEY = "flavorDiary_v1";
const samples = [
  {
    id: "demo1",
    name: "Honey Berry Pancakes",
    category: "Breakfast",
    cuisine: "Comfort food",
    prep: 10,
    cook: 12,
    servings: 2,
    difficulty: "Easy",
    description:
      "Fluffy pancakes with fresh berries and a drizzle of golden honey.",
    ingredients: [
      "1 cup all-purpose flour",
      "1 tbsp sugar",
      "1 tsp baking powder",
      "¾ cup milk",
      "1 egg",
      "Fresh berries",
      "Honey, to serve",
    ],
    instructions: [
      "Whisk flour, sugar and baking powder.",
      "Add milk and egg; mix until just combined.",
      "Cook small pancakes in a lightly buttered pan, flipping once bubbles appear.",
      "Serve warm with berries and honey.",
    ],
    notes: "Do not overmix for extra fluffy pancakes.",
    favorite: true,
    image: "",
    created: 3,
  },
  {
    id: "demo2",
    name: "Garden Green Buddha Bowl",
    category: "Lunch",
    cuisine: "Modern",
    prep: 15,
    cook: 20,
    servings: 1,
    difficulty: "Easy",
    description:
      "A fresh, colourful bowl packed with greens, grains and creamy dressing.",
    ingredients: [
      "½ cup cooked quinoa",
      "½ avocado",
      "½ cucumber",
      "1 cup spinach",
      "¼ cup chickpeas",
      "2 tbsp yoghurt",
      "Lemon juice",
    ],
    instructions: [
      "Prepare quinoa.",
      "Slice the vegetables.",
      "Mix yoghurt with lemon juice and seasoning.",
      "Arrange everything in a bowl and add dressing.",
    ],
    notes: "Add roasted sweet potato for a heartier bowl.",
    favorite: false,
    image: "",
    created: 2,
  },
  {
    id: "demo3",
    name: "Velvety Tomato Pasta",
    category: "Dinner",
    cuisine: "Italian-inspired",
    prep: 10,
    cook: 20,
    servings: 2,
    difficulty: "Easy",
    description:
      "A cosy weeknight pasta tossed in a silky tomato and garlic sauce.",
    ingredients: [
      "200g pasta",
      "2 cloves garlic",
      "1 cup crushed tomatoes",
      "2 tbsp olive oil",
      "¼ cup cream",
      "Fresh basil",
    ],
    instructions: [
      "Cook pasta until al dente.",
      "Gently cook garlic in olive oil.",
      "Add tomatoes and simmer for 10 minutes.",
      "Stir in cream, toss with pasta and finish with basil.",
    ],
    notes: "Top with parmesan if you like.",
    favorite: true,
    image: "",
    created: 1,
  },
];
let recipes;
try {
  recipes = JSON.parse(localStorage.getItem(KEY)) || samples;
} catch {
  recipes = samples;
}
let view = "all",
  cat = "All",
  detailId = null;
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const emojis = {
  Breakfast: "🥞",
  Lunch: "🥗",
  Dinner: "🍝",
  Dessert: "🍰",
  Snacks: "🥑",
  Drinks: "🥤",
  Other: "🍲",
};
const tint = {
  Breakfast: "#f1e1cd",
  Lunch: "#e1eadb",
  Dinner: "#eaded3",
  Dessert: "#f2e1e4",
  Snacks: "#e5ead8",
  Drinks: "#dcebe8",
};
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(recipes));
    return true;
  } catch (err) {
    toast(
      "Browser storage is full. Try a smaller photo or export your recipes.",
    );
    return false;
  }
}
function toast(s) {
  $("toast").textContent = s;
  $("toast").classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function open(id) {
  $(id).classList.add("open");
}
function close(id) {
  $(id).classList.remove("open");
}
function safeUrl(s) {
  try {
    let u = new URL(s);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}
function time(r) {
  return (+r.prep || 0) + (+r.cook || 0);
}
function stats() {
  $("allCount").textContent = recipes.length;
  $("favCount").textContent = recipes.filter((r) => r.favorite).length;
  $("statTotal").textContent = recipes.length;
  $("statFav").textContent = recipes.filter((r) => r.favorite).length;
  $("statCats").textContent = new Set(recipes.map((r) => r.category)).size;
}
function render() {
  stats();
  let q = $("search").value.toLowerCase().trim(),
    list = recipes.filter(
      (r) =>
        (view !== "favorites" || r.favorite) &&
        (cat === "All" || r.category === cat) &&
        [r.name, r.category, r.cuisine, r.description, ...r.ingredients]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
  let sort = $("sort").value;
  if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "quick") list.sort((a, b) => time(a) - time(b));
  else list.sort((a, b) => (b.created || 0) - (a.created || 0));
  $("grid").innerHTML = list
    .map((r) => {
      let url = safeUrl(r.image);
      return `<article class="card"><div class="photo" style="background:${tint[r.category] || "#e8e4d9"}">${url ? `<img src="${esc(url)}" alt="${esc(r.name)}" onerror="this.remove()">` : emojis[r.category] || "🍲"}<span class="pill">${esc(r.category)}</span><button class="heart ${r.favorite ? "on" : ""}" data-act="fav" data-id="${esc(r.id)}">${r.favorite ? "♥" : "♡"}</button></div><div class="card-body"><h3>${esc(r.name)}</h3><p>${esc(r.description || "A delicious recipe to save for later.")}</p><div class="meta"><span>◷ ${time(r)} min</span><span>♧ ${r.servings} serves</span><span><button data-act="view" data-id="${esc(r.id)}">View</button><button data-act="edit" data-id="${esc(r.id)}">Edit</button></span></div></div></article>`;
    })
    .join("");
  $("grid").hidden = !list.length;
  $("empty").hidden = !!list.length;
  $("empty").querySelector("h3").textContent = q
    ? "No recipes found"
    : "Your recipe book is waiting";
  $("empty").querySelector("p").textContent = q
    ? "Try another recipe name or ingredient."
    : "Add your first recipe and start collecting delicious ideas.";
  $("emptyAdd").hidden = !!q;
}
function chooseCat(c) {
  cat = c;
  view = "all";
  $("crumb").textContent = c === "All" ? "All recipes" : c;
  $("heading").textContent = c === "All" ? "Your recipes" : c + " recipes";
  document
    .querySelectorAll("[data-cat]")
    .forEach((b) => b.classList.toggle("active", b.dataset.cat === c));
  document
    .querySelectorAll("[data-chip]")
    .forEach((b) => b.classList.toggle("selected", b.dataset.chip === c));
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => b.classList.remove("active"));
  render();
}
function chooseView(v) {
  view = v;
  cat = "All";
  $("crumb").textContent = v === "favorites" ? "Favourites" : "All recipes";
  $("heading").textContent =
    v === "favorites" ? "Your favourites" : "Your recipes";
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  document
    .querySelectorAll("[data-cat]")
    .forEach((b) => b.classList.toggle("active", b.dataset.cat === "All"));
  document
    .querySelectorAll("[data-chip]")
    .forEach((b) => b.classList.toggle("selected", b.dataset.chip === "All"));
  render();
}
function openForm(r) {
  $("recipeForm").reset();
  uploadedImageData = "";
  $("rid").value = r?.id || "";
  $("formTitle").textContent = r ? "Edit recipe" : "Add a new recipe";
  $("name").value = r?.name || "";
  $("category").value = r?.category || "Breakfast";
  $("cuisine").value = r?.cuisine || "";
  $("prep").value = r?.prep ?? "";
  $("cook").value = r?.cook ?? "";
  $("servings").value = r?.servings || 2;
  $("difficulty").value = r?.difficulty || "Easy";
  $("image").value = (r?.image || "").startsWith("data:") ? "" : r?.image || "";
  $("imageFile").value = "";
  $("imagePreview").hidden = true;
  $("imagePreview").src = "";
  if ((r?.image || "").startsWith("data:")) {
    $("imagePreview").src = r.image;
    $("imagePreview").hidden = false;
  }
  $("description").value = r?.description || "";
  $("ingredients").value = (r?.ingredients || []).join("\n");
  $("instructions").value = (r?.instructions || []).join("\n");
  $("notes").value = r?.notes || "";
  open("formBackdrop");
  setTimeout(() => $("name").focus(), 80);
}
let uploadedImageData = "";
$("imageFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast("Please choose an image file.");
    e.target.value = "";
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    toast("Choose an image smaller than 12 MB.");
    e.target.value = "";
    return;
  }
  try {
    uploadedImageData = await resizeImage(file, 900, 0.78);
    $("imagePreview").src = uploadedImageData;
    $("imagePreview").hidden = false;
    $("image").value = "";
    toast("Photo ready to save with your recipe.");
  } catch (err) {
    toast("Could not read that image. Try another file.");
  }
});
$("image").addEventListener("input", () => {
  if ($("image").value.trim()) {
    uploadedImageData = "";
    $("imageFile").value = "";
    $("imagePreview").hidden = true;
  }
});
function resizeImage(file, maxSide, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
$("recipeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let id = $("rid").value || "r" + Date.now(),
    old = recipes.find((r) => r.id === id),
    ingredients = $("ingredients")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    instructions = $("instructions")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  if (!ingredients.length || !instructions.length) {
    toast("Please add ingredients and steps.");
    return;
  }
  let r = {
    id,
    name: $("name").value.trim(),
    category: $("category").value,
    cuisine: $("cuisine").value.trim(),
    prep: +$("prep").value || 0,
    cook: +$("cook").value || 0,
    servings: +$("servings").value || 1,
    difficulty: $("difficulty").value,
    image:
      uploadedImageData || safeUrl($("image").value.trim()) || old?.image || "",
    description: $("description").value.trim(),
    ingredients,
    instructions,
    notes: $("notes").value.trim(),
    favorite: old?.favorite || false,
    created: old?.created || Date.now(),
  };
  if (old) recipes = recipes.map((x) => (x.id === id ? r : x));
  else recipes.unshift(r);
  save();
  close("formBackdrop");
  render();
  toast(old ? "Recipe updated!" : "Recipe saved to your diary!");
});
$("grid").addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (!b) return;
  let r = recipes.find((x) => x.id === b.dataset.id);
  if (!r) return;
  if (b.dataset.act === "fav") {
    r.favorite = !r.favorite;
    save();
    render();
    toast(r.favorite ? "Added to favourites" : "Removed from favourites");
  }
  if (b.dataset.act === "edit") openForm(r);
  if (b.dataset.act === "view") showDetail(r);
});
function showDetail(r) {
  detailId = r.id;
  let img = safeUrl(r.image);
  $("detailContent").innerHTML =
    `<div class="detail-photo" style="background:${tint[r.category] || "#e8e4d9"}">${img ? `<img src="${esc(img)}" alt="${esc(r.name)}">` : emojis[r.category] || "🍲"}</div><div class="detail-inner"><small class="eyebrow">${esc(r.category.toUpperCase())}${r.cuisine ? " · " + esc(r.cuisine.toUpperCase()) : ""}</small><h2>${esc(r.name)}</h2><p>${esc(r.description)}</p><div class="detail-tags"><span>◷ ${time(r)} min total</span><span>♧ ${r.servings} servings</span><span>✦ ${esc(r.difficulty)}</span></div><div class="detail-cols"><div><h3>Ingredients</h3><ul>${r.ingredients.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h3>Method</h3><ol>${r.instructions.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div></div>${r.notes ? `<p><b>Kitchen notes:</b> ${esc(r.notes)}</p>` : ""}<div class="detail-actions"><button class="primary" id="detailEdit">Edit recipe ↗</button><button class="danger" id="detailDelete">Delete recipe</button></div></div>`;
  open("detailBackdrop");
  $("detailEdit").onclick = () => {
    close("detailBackdrop");
    openForm(recipes.find((x) => x.id === detailId));
  };
  $("detailPrint").onclick = () => window.print();
  $("detailDelete").onclick = () => {
    let r = recipes.find((x) => x.id === detailId);
    if (r && confirm(`Delete "${r.name}" from Flavor Diary?`)) {
      recipes = recipes.filter((x) => x.id !== detailId);
      save();
      close("detailBackdrop");
      render();
      toast("Recipe deleted.");
    }
  };
}
document.querySelectorAll("[data-view]").forEach(
  (b) =>
    (b.onclick = () => {
      chooseView(b.dataset.view);
      $("sidebar").classList.remove("open");
    }),
);
document.querySelectorAll("[data-cat]").forEach(
  (b) =>
    (b.onclick = () => {
      chooseCat(b.dataset.cat);
      $("sidebar").classList.remove("open");
    }),
);
document
  .querySelectorAll("[data-chip]")
  .forEach((b) => (b.onclick = () => chooseCat(b.dataset.chip)));
["newRecipe", "heroAdd", "emptyAdd"].forEach(
  (id) => ($(id).onclick = () => openForm()),
);
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => close(b.dataset.close)));
["formBackdrop", "detailBackdrop"].forEach(
  (id) =>
    ($(id).onclick = (e) => {
      if (e.target.id === id) close(id);
    }),
);
$("search").oninput = render;
$("sort").onchange = render;
$("menu").onclick = () => $("sidebar").classList.toggle("open");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    close("formBackdrop");
    close("detailBackdrop");
    $("sidebar").classList.remove("open");
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("search").focus();
  }
});
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          app: "Flavor Diary",
          version: 1,
          exportedAt: new Date().toISOString(),
          recipes,
        },
        null,
        2,
      ),
    ],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "flavor-diary-recipes.json";
  a.click();
  URL.revokeObjectURL(url);
  toast("Recipe backup exported.");
});
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text()),
      incoming = Array.isArray(parsed) ? parsed : parsed.recipes;
    if (!Array.isArray(incoming)) throw new Error("Invalid file");
    const valid = incoming.filter(
      (r) =>
        r &&
        typeof r.name === "string" &&
        Array.isArray(r.ingredients) &&
        Array.isArray(r.instructions),
    );
    if (!valid.length) throw new Error("No valid recipes");
    if (
      !confirm(
        `Import ${valid.length} recipe(s)? Recipes with matching IDs will be updated.`,
      )
    )
      return;
    const byId = new Map(recipes.map((r) => [r.id, r]));
    valid.forEach((r, i) => {
      const id = String(r.id || "import-" + Date.now() + "-" + i);
      byId.set(id, {
        ...r,
        id,
        ingredients: r.ingredients.map(String),
        instructions: r.instructions.map(String),
        favorite: !!r.favorite,
        created: r.created || Date.now() + i,
      });
    });
    recipes = Array.from(byId.values());
    if (save()) {
      render();
      toast(`${valid.length} recipe(s) imported.`);
    }
  } catch (err) {
    toast("That file is not a valid Flavor Diary backup.");
  } finally {
    e.target.value = "";
  }
});
$("date").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
}).format(new Date());
render();
