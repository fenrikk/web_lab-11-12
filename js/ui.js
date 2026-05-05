function clearState(element) {
  element.className = "state hidden";
  element.textContent = "";
}

export function showState(element, type, text) {
  element.className = `state state-${type}`;
  element.textContent = text;
}

export function hideState(element) {
  clearState(element);
}

export function showMessage(element, type, text, timeout = 2500) {
  showState(element, type, text);
  if (timeout > 0) {
    window.setTimeout(() => hideState(element), timeout);
  }
}

export function setButtonLoading(button, isLoading, loadingText) {
  if (!button) return;
  if (!button.dataset.defaultText) {
    button.dataset.defaultText = button.textContent || "";
  }
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : button.dataset.defaultText;
}
