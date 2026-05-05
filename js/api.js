const API_BASE = "http://localhost:3000";
const RESOURCE = "items";
const API_URL = `${API_BASE}/${RESOURCE}`;

async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const message = `Помилка ${response.status}: ${response.statusText}`;
    throw new Error(message);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export function buildQuery(params) {
  const searchParams = new URLSearchParams();

  if (params.query) searchParams.set("q", params.query);
  if (params.category && params.category !== "all") {
    searchParams.set("category", params.category);
  }
  if (params.sortBy) {
    const sortValue = params.order === "desc" ? `-${params.sortBy}` : params.sortBy;
    searchParams.set("_sort", sortValue);
  }
  if (params.page) searchParams.set("_page", String(params.page));
  if (params.limit) searchParams.set("_per_page", String(params.limit));

  return searchParams.toString();
}

export async function getItems(params = {}) {
  const query = buildQuery(params);
  const url = query ? `${API_URL}?${query}` : API_URL;
  return request(url);
}

export async function getItemById(id) {
  return request(`${API_URL}/${id}`);
}

export async function createItem(data) {
  return request(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function updateItem(id, data) {
  return request(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deleteItem(id) {
  return request(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}
