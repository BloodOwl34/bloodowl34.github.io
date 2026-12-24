const testButton = document.querySelector("#test-button");
const result = document.querySelector("#result");
let clicks = 0;

if (testButton && result) {
  testButton.addEventListener("click", () => {
    clicks += 1;
    result.textContent = `JavaScript работает! Нажатие №${clicks}.`;
  });
}
