import { createItem, getItemById, updateItem } from "./api.js";
import { hideState, setButtonLoading, showState } from "./ui.js";

function getEditId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function validateData(data) {
  const errors = [];

  if (!data.title || data.title.length < 3) {
    errors.push("Назва має містити щонайменше 3 символи.");
  }
  if (!data.category) {
    errors.push("Оберіть категорію.");
  }
  if (!data.status) {
    errors.push("Оберіть статус.");
  }
  if (!Number.isFinite(data.price) || data.price < 0 || data.price > 50000) {
    errors.push("Ціна має бути числом від 0 до 50000.");
  }
  if (!data.description || data.description.length < 10) {
    errors.push("Опис має містити щонайменше 10 символів.");
  }

  return errors;
}

function setFormValues(form, item) {
  form.id.value = item.id;
  form.title.value = item.title;
  form.category.value = item.category;
  form.status.value = item.status;
  form.price.value = item.price;
  form.description.value = item.description;
}

function collectFormData(form) {
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  data.price = Number(data.price);
  delete data.id;
  return data;
}

function renderErrors(errorsEl, errors) {
  if (!errors.length) {
    errorsEl.innerHTML = "";
    errorsEl.classList.add("hidden");
    return;
  }

  errorsEl.innerHTML = `<ul>${errors.map((msg) => `<li>${msg}</li>`).join("")}</ul>`;
  errorsEl.classList.remove("hidden");
}

export function initItemFormPage() {
  const page = document.body.dataset.page;
  if (page !== "form") return;

  const form = document.querySelector("#itemForm");
  const titleEl = document.querySelector("#formTitle");
  const messageEl = document.querySelector("#formMessage");
  const errorsEl = document.querySelector("#formErrors");
  const submitBtn = document.querySelector("#submitBtn");
  const cancelBtn = document.querySelector("#cancelBtn");

  const editId = getEditId();
  const isEditMode = Boolean(editId);

  if (isEditMode) {
    titleEl.textContent = "Редагування запису";
  }

  cancelBtn.addEventListener("click", () => {
    window.location.href = "./catalog.html";
  });

  async function loadForEdit() {
    if (!isEditMode) return;

    try {
      showState(messageEl, "loading", "Завантаження запису для редагування...");
      const item = await getItemById(editId);
      setFormValues(form, item);
      hideState(messageEl);
    } catch (error) {
      showState(messageEl, "error", `Не вдалося завантажити запис: ${error.message}`);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = collectFormData(form);
    const errors = validateData(payload);
    renderErrors(errorsEl, errors);

    if (errors.length) return;

    try {
      setButtonLoading(submitBtn, true, "Збереження...");
      showState(messageEl, "loading", "Збереження даних...");

      if (isEditMode) {
        await updateItem(editId, payload);
        window.location.href = "./catalog.html?flash=updated";
      } else {
        await createItem(payload);
        form.reset();
        window.location.href = "./catalog.html?flash=created";
      }
    } catch (error) {
      showState(messageEl, "error", `Помилка збереження: ${error.message}`);
    } finally {
      setButtonLoading(submitBtn, false, "");
    }
  });

  loadForEdit();
}
