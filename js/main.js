import { initCatalogPage } from "./catalog.js";
import { initItemFormPage } from "./form.js";

document.addEventListener("DOMContentLoaded", init);

function init() {
  initCatalogPage();
  initItemFormPage();
}
