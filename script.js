const expressionElement = document.getElementById("expression");
const resultElement = document.getElementById("result");
const statusElement = document.getElementById("status");
const historyListElement = document.getElementById("history-list");
const historyCountElement = document.getElementById("history-count");
const clearHistoryButton = document.getElementById("clear-history");
const calculatorForm = document.getElementById("calculator-form");

const state = {
  currentInput: "0",
  firstOperand: null,
  operator: null,
  waitingForSecondOperand: false,
  history: []
};

const formatNumber = (value) => {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const normalized = Number.parseFloat(value.toFixed(10));
  return normalized.toLocaleString("en-US", { maximumFractionDigits: 10 });
};

const getExpressionText = () => {
  if (state.firstOperand === null || state.operator === null) {
    return state.currentInput;
  }

  return `${formatNumber(state.firstOperand)} ${state.operator} ${state.waitingForSecondOperand ? "" : state.currentInput}`.trim();
};

const updateDisplay = () => {
  expressionElement.textContent = getExpressionText();
  resultElement.textContent = state.currentInput;
};

const setStatus = (message) => {
  statusElement.textContent = message;
};

const renderHistory = () => {
  historyListElement.innerHTML = "";

  for (const [index, entry] of state.history.entries()) {
    const item = document.createElement("li");
    item.style.animationDelay = `${index * 45}ms`;
    item.innerHTML = `
      <span class="history-expression">${entry.expression}</span>
      <span class="history-value">${entry.result}</span>
    `;
    historyListElement.appendChild(item);
  }

  historyCountElement.textContent = `${state.history.length} ${state.history.length === 1 ? "entry" : "entries"}`;
};

const resetCalculator = () => {
  state.currentInput = "0";
  state.firstOperand = null;
  state.operator = null;
  state.waitingForSecondOperand = false;
  setStatus("Ready");
  updateDisplay();
};

const inputNumber = (number) => {
  if (state.waitingForSecondOperand) {
    state.currentInput = number;
    state.waitingForSecondOperand = false;
  } else {
    state.currentInput = state.currentInput === "0" ? number : state.currentInput + number;
  }

  setStatus("Typing");
  updateDisplay();
};

const inputDecimal = () => {
  if (state.waitingForSecondOperand) {
    state.currentInput = "0.";
    state.waitingForSecondOperand = false;
  } else if (!state.currentInput.includes(".")) {
    state.currentInput += ".";
  }

  setStatus("Typing decimal");
  updateDisplay();
};

const calculate = (firstOperand, secondOperand, operator) => {
  switch (operator) {
    case "+":
      return firstOperand + secondOperand;
    case "-":
      return firstOperand - secondOperand;
    case "*":
      return firstOperand * secondOperand;
    case "/":
      return secondOperand === 0 ? Number.NaN : firstOperand / secondOperand;
    default:
      return secondOperand;
  }
};

const handleOperator = (nextOperator) => {
  const inputValue = Number.parseFloat(state.currentInput);

  if (state.operator && !state.waitingForSecondOperand) {
    const computed = calculate(state.firstOperand, inputValue, state.operator);

    if (!Number.isFinite(computed)) {
      state.currentInput = "Error";
      state.firstOperand = null;
      state.operator = null;
      state.waitingForSecondOperand = false;
      setStatus("Cannot divide by zero");
      updateDisplay();
      return;
    }

    const expression = `${formatNumber(state.firstOperand)} ${state.operator} ${formatNumber(inputValue)}`;
    state.history.unshift({ expression, result: formatNumber(computed) });
    state.history = state.history.slice(0, 8);
    renderHistory();

    state.currentInput = formatNumber(computed).replace(/,/g, "");
    state.firstOperand = computed;
  } else if (state.firstOperand === null) {
    state.firstOperand = inputValue;
  }

  state.operator = nextOperator;
  state.waitingForSecondOperand = true;
  setStatus(`Operator ${nextOperator}`);
  updateDisplay();
};

const evaluate = () => {
  if (state.operator === null || state.waitingForSecondOperand) {
    return;
  }

  const secondOperand = Number.parseFloat(state.currentInput);
  const computed = calculate(state.firstOperand, secondOperand, state.operator);

  if (!Number.isFinite(computed)) {
    state.currentInput = "Error";
    state.firstOperand = null;
    state.operator = null;
    state.waitingForSecondOperand = false;
    setStatus("Cannot divide by zero");
    updateDisplay();
    return;
  }

  const expression = `${formatNumber(state.firstOperand)} ${state.operator} ${formatNumber(secondOperand)}`;
  const result = formatNumber(computed);
  state.history.unshift({ expression, result });
  state.history = state.history.slice(0, 8);
  renderHistory();

  state.currentInput = result.replace(/,/g, "");
  state.firstOperand = null;
  state.operator = null;
  state.waitingForSecondOperand = false;
  setStatus("Calculated");
  updateDisplay();
};

const deleteLastDigit = () => {
  if (state.waitingForSecondOperand || state.currentInput === "Error") {
    state.currentInput = "0";
    state.waitingForSecondOperand = false;
  } else {
    state.currentInput = state.currentInput.length > 1 ? state.currentInput.slice(0, -1) : "0";
  }

  setStatus("Deleted");
  updateDisplay();
};

const applyPercent = () => {
  if (state.currentInput === "Error") {
    resetCalculator();
    return;
  }

  const value = Number.parseFloat(state.currentInput) / 100;
  state.currentInput = formatNumber(value).replace(/,/g, "");
  setStatus("Converted to percent");
  updateDisplay();
};

calculatorForm.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.number) {
    inputNumber(button.dataset.number);
    return;
  }

  if (button.dataset.operator) {
    handleOperator(button.dataset.operator);
    return;
  }

  switch (button.dataset.action) {
    case "clear":
      resetCalculator();
      return;
    case "delete":
      deleteLastDigit();
      return;
    case "percent":
      applyPercent();
      return;
    case "decimal":
      inputDecimal();
      return;
    case "equals":
      evaluate();
      return;
    default:
      return;
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    inputNumber(key);
    return;
  }

  if (["+", "-", "*", "/"].includes(key)) {
    event.preventDefault();
    handleOperator(key);
    return;
  }

  if (key === ".") {
    inputDecimal();
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    evaluate();
    return;
  }

  if (key === "Backspace") {
    deleteLastDigit();
    return;
  }

  if (key === "Escape") {
    resetCalculator();
  }
});

clearHistoryButton.addEventListener("click", () => {
  state.history = [];
  renderHistory();
  setStatus("History cleared");
});

resetCalculator();
renderHistory();