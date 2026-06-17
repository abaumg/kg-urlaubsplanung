import { render } from "./render";
import { loadState } from "./state";

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  render();
});
