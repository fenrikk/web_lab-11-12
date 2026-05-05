import { deleteItem, getItems } from "./api.js";
import { hideState, setButtonLoading, showMessage, showState } from "./ui.js";

const DEFAULT_FILTERS = {
  query: "",
  category: "all",
  sortBy: "id",
  order: "asc",
  page: 1,
  limit: 4,
};

function getFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get("query") || DEFAULT_FILTERS.query,
    category: params.get("category") || DEFAULT_FILTERS.category,
    sortBy: params.get("sortBy") || DEFAULT_FILTERS.sortBy,
    order: params.get("order") || DEFAULT_FILTERS.order,
    page: Number(params.get("page") || DEFAULT_FILTERS.page),
    limit: Number(params.get("limit") || DEFAULT_FILTERS.limit),
  };
}

function setFiltersToUrl(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    params.set(key, String(value));
  });
  window.history.replaceState({}, "", `?${params.toString()}`);
}

function renderCards(container, items) {
  container.innerHTML = items
    .map(
      (item) => `
      <article class="card" data-id="${item.id}">
        <h3>${item.title}</h3>
        <p><strong>Категорія:</strong> ${item.category}</p>
        <p><strong>Статус:</strong> ${item.status}</p>
        <p><strong>Ціна:</strong> ${item.price} грн</p>
        <p>${item.description}</p>
        <div class="actions-row">
          <a class="btn btn-secondary" href="./item-form.html?id=${item.id}">Редагувати</a>
          <button class="btn btn-danger js-delete-btn" type="button" data-id="${item.id}">
            Видалити
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function fillFiltersForm(form, filters) {
  form.query.value = filters.query;
  form.category.value = filters.category;
  form.sortBy.value = filters.sortBy;
  form.order.value = filters.order;
  form.limit.value = String(filters.limit);
}

function normalizeItemsResponse(result) {
  if (Array.isArray(result)) {
    return { items: result, hasNextPage: result.length > 0 };
  }

  if (result && Array.isArray(result.data)) {
    return { items: result.data, hasNextPage: Boolean(result.next) };
  }

  if (result && Array.isArray(result.items)) {
    return { items: result.items, hasNextPage: Boolean(result.next) };
  }

  return { items: [], hasNextPage: false };
}

function readFiltersFromForm(form, prevFilters) {
  return {
    ...(prevFilters || {}),
    query: form.query.value.trim(),
    category: form.category.value,
    sortBy: form.sortBy.value,
    order: form.order.value,
    limit: Number(form.limit.value),
    page: 1,
  };
}

function extractFlashMessage(globalMessageEl) {
  const params = new URLSearchParams(window.location.search);
  const flash = params.get("flash");
  if (!flash) return;
  const map = {
    created: "Запис успішно створено.",
    updated: "Запис успішно оновлено.",
    deleted: "Запис успішно видалено.",
  };
  if (map[flash]) {
    showMessage(globalMessageEl, "success", map[flash], 3500);
  }
  params.delete("flash");
  const query = params.toString();
  const nextUrl = query ? `?${query}` : window.location.pathname;
  window.history.replaceState({}, "", nextUrl);
}

export function initCatalogPage() {
  const page = document.body.dataset.page;
  if (page !== "catalog") return;

  const filtersForm = document.querySelector("#filtersForm");
  const resetBtn = document.querySelector("#resetFiltersBtn");
  const listStateEl = document.querySelector("#listState");
  const listContainer = document.querySelector("#itemsList");
  const prevPageBtn = document.querySelector("#prevPageBtn");
  const nextPageBtn = document.querySelector("#nextPageBtn");
  const pageInfo = document.querySelector("#pageInfo");
  const globalMessageEl = document.querySelector("#globalMessage");

  let filters = getFiltersFromUrl();
  fillFiltersForm(filtersForm, filters);
  extractFlashMessage(globalMessageEl);

  async function loadItems() {
    try {
      showState(listStateEl, "loading", "Завантаження даних...");
      listContainer.innerHTML = "";
      setFiltersToUrl(filters);

      const result = await getItems(filters);
      const { items, hasNextPage } = normalizeItemsResponse(result);
      if (!items.length) {
        showState(listStateEl, "empty", "Нічого не знайдено за поточними параметрами.");
      } else {
        hideState(listStateEl);
        renderCards(listContainer, items);
      }

      pageInfo.textContent = `Сторінка ${filters.page}`;
      prevPageBtn.disabled = filters.page <= 1;
      nextPageBtn.disabled = items.length < filters.limit && !hasNextPage;
    } catch (error) {
      showState(listStateEl, "error", `Помилка: ${error.message}`);
    }
  }

  filtersForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filters = readFiltersFromForm(filtersForm, filters);
    loadItems();
  });

  resetBtn.addEventListener("click", () => {
    filters = { ...DEFAULT_FILTERS };
    fillFiltersForm(filtersForm, filters);
    loadItems();
  });

  prevPageBtn.addEventListener("click", () => {
    if (filters.page <= 1) return;
    filters.page -= 1;
    loadItems();
  });

  nextPageBtn.addEventListener("click", () => {
    filters.page += 1;
    loadItems();
  });

  listContainer.addEventListener("click", async (event) => {
    const button = event.target.closest(".js-delete-btn");
    if (!button) return;

    const id = button.dataset.id;
    const isConfirmed = window.confirm("Ви впевнені, що хочете видалити цей запис?");
    if (!isConfirmed) return;

    try {
      setButtonLoading(button, true, "Видалення...");
      await deleteItem(id);
      showMessage(globalMessageEl, "success", "Запис видалено.", 2500);
      await loadItems();
    } catch (error) {
      showMessage(globalMessageEl, "error", `Не вдалося видалити: ${error.message}`, 3500);
    } finally {
      setButtonLoading(button, false, "");
    }
  });

  loadItems();
}
