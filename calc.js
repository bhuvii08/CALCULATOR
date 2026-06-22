const display = document.getElementById("display");
const expression = document.getElementById("expression");
const buttons = document.querySelectorAll(".btn");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const themeSelect = document.getElementById("themeSelect");
const modeLabel = document.getElementById("modeLabel");

let firstNumber = "";
let secondNumber = "";
let operator = "";
let shouldResetDisplay = false;
let audioContext;
const historyEntries = [];
const maxHistoryItems = 10;
const themeNames = {
	aurora: "Aurora",
	sunset: "Sunset",
	mint: "Mint"
};

function renderDisplay(value) {
	display.value = value;
}

function formatHistoryEntry(entry) {
	return `${entry.left} ${entry.operator} ${entry.right} = ${entry.result}`;
}

function renderHistory() {
	historyList.innerHTML = "";

	if (historyEntries.length === 0) {
		const emptyState = document.createElement("p");
		emptyState.className = "history-empty";
		emptyState.textContent = "No calculations yet";
		historyList.append(emptyState);
		return;
	}

	for (let i = historyEntries.length - 1; i >= 0; i -= 1) {
		const row = document.createElement("li");
		row.className = "history-item";
		row.textContent = formatHistoryEntry(historyEntries[i]);
		historyList.append(row);
	}
}

function addToHistory(left, chosenOperator, right, result) {
	historyEntries.push({
		left,
		operator: chosenOperator,
		right,
		result
	});

	if (historyEntries.length > maxHistoryItems) {
		historyEntries.shift();
	}

	renderHistory();
}

function clearHistory() {
	historyEntries.length = 0;
	renderHistory();
}

function applyTheme(themeKey) {
	const safeTheme = themeNames[themeKey] ? themeKey : "aurora";
	document.body.dataset.theme = safeTheme;
	themeSelect.value = safeTheme;
	modeLabel.textContent = `Theme: ${themeNames[safeTheme]}`;
	localStorage.setItem("calculator-theme", safeTheme);
}

function loadTheme() {
	const storedTheme = localStorage.getItem("calculator-theme") || "aurora";
	applyTheme(storedTheme);
}

function pulseButton(button) {
	if (!button) {
		return;
	}

	button.classList.remove("pressed");
	void button.offsetWidth;
	button.classList.add("pressed");
}

function playClickTone(toneType) {
	const AudioAPI = window.AudioContext || window.webkitAudioContext;

	if (!AudioAPI) {
		return;
	}

	if (!audioContext) {
		audioContext = new AudioAPI();
	}

	if (audioContext.state === "suspended") {
		audioContext.resume();
	}

	const oscillator = audioContext.createOscillator();
	const gain = audioContext.createGain();

	oscillator.type = toneType === "equals" ? "triangle" : "sine";

	if (toneType === "operator") {
		oscillator.frequency.value = 420;
	} else if (toneType === "equals") {
		oscillator.frequency.value = 620;
	} else {
		oscillator.frequency.value = 320;
	}

	gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
	gain.gain.exponentialRampToValueAtTime(0.11, audioContext.currentTime + 0.01);
	gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.08);

	oscillator.connect(gain);
	gain.connect(audioContext.destination);
	oscillator.start();
	oscillator.stop(audioContext.currentTime + 0.09);
}

function renderExpression() {
	if (firstNumber && operator && secondNumber) {
		expression.textContent = `${firstNumber} ${operator} ${secondNumber}`;
	} else if (firstNumber && operator) {
		expression.textContent = `${firstNumber} ${operator}`;
	} else {
		expression.textContent = "";
	}
}

function appendNumber(value) {
	if (shouldResetDisplay) {
		renderDisplay("0");
		shouldResetDisplay = false;
	}

	if (value === "." && display.value.includes(".")) {
		return;
	}

	if (display.value === "0" && value !== ".") {
		renderDisplay(value);
	} else {
		renderDisplay(display.value + value);
	}

	if (!operator) {
		firstNumber = display.value;
	} else {
		secondNumber = display.value;
	}

	renderExpression();
}

function chooseOperator(nextOperator) {
	if (operator && !shouldResetDisplay) {
		calculateResult();
	}

	firstNumber = display.value;
	operator = nextOperator;
	shouldResetDisplay = true;
	renderExpression();
}

function cleanResult(value) {
	if (!Number.isFinite(value)) {
		return "Error";
	}

	const rounded = Math.round(value * 1000000) / 1000000;
	return String(rounded);
}

function calculateResult() {
	if (!firstNumber || !operator) {
		return;
	}

	if (shouldResetDisplay) {
		return;
	}

	secondNumber = display.value;

	const a = Number(firstNumber);
	const b = Number(secondNumber);
	let result = 0;

	if (operator === "+") {
		result = a + b;
	} else if (operator === "-") {
		result = a - b;
	} else if (operator === "*") {
		result = a * b;
	} else if (operator === "/") {
		if (b === 0) {
			renderDisplay("Error");
			expression.textContent = "Cannot divide by zero";
			firstNumber = "";
			secondNumber = "";
			operator = "";
			shouldResetDisplay = true;
			return;
		}
		result = a / b;
	} else if (operator === "%") {
		result = a % b;
	}

	const finalResult = cleanResult(result);
	expression.textContent = `${firstNumber} ${operator} ${secondNumber} =`;
	renderDisplay(finalResult);
	addToHistory(firstNumber, operator, secondNumber, finalResult);

	firstNumber = finalResult;
	secondNumber = "";
	operator = "";
	shouldResetDisplay = true;
}

function clearAll() {
	firstNumber = "";
	secondNumber = "";
	operator = "";
	shouldResetDisplay = false;
	expression.textContent = "";
	renderDisplay("0");
}

function deleteLast() {
	if (shouldResetDisplay || display.value === "Error") {
		clearAll();
		return;
	}

	const nextValue = display.value.slice(0, -1);
	renderDisplay(nextValue || "0");

	if (!operator) {
		firstNumber = display.value === "0" ? "" : display.value;
	} else {
		secondNumber = display.value === "0" ? "" : display.value;
	}

	renderExpression();
}

function toggleSign() {
	if (display.value === "0" || display.value === "Error") {
		return;
	}

	if (display.value.startsWith("-")) {
		renderDisplay(display.value.slice(1));
	} else {
		renderDisplay(`-${display.value}`);
	}

	if (!operator) {
		firstNumber = display.value;
	} else {
		secondNumber = display.value;
	}

	renderExpression();
}

function handleButtonClick(event) {
	const button = event.currentTarget;
	const value = button.dataset.value;
	const action = button.dataset.action;

	pulseButton(button);

	if (value === "+" || value === "-" || value === "*" || value === "/" || value === "%") {
		playClickTone("operator");
	} else if (action === "equals") {
		playClickTone("equals");
	} else {
		playClickTone("default");
	}

	if (value) {
		if (value === "+" || value === "-" || value === "*" || value === "/" || value === "%") {
			chooseOperator(value);
		} else {
			appendNumber(value);
		}
		return;
	}

	if (action === "clear") {
		clearAll();
	} else if (action === "delete") {
		deleteLast();
	} else if (action === "equals") {
		calculateResult();
	} else if (action === "toggle-sign") {
		toggleSign();
	}
}

for (let i = 0; i < buttons.length; i += 1) {
	buttons[i].addEventListener("click", handleButtonClick);
}

clearHistoryBtn.addEventListener("click", () => {
	pulseButton(clearHistoryBtn);
	playClickTone("default");
	clearHistory();
});

themeSelect.addEventListener("change", (event) => {
	playClickTone("operator");
	applyTheme(event.target.value);
});

function pressByValue(value) {
	const button = document.querySelector(`.btn[data-value="${value}"]`);
	pulseButton(button);

	if (value === "+" || value === "-" || value === "*" || value === "/" || value === "%") {
		playClickTone("operator");
	} else {
		playClickTone("default");
	}
}

function pressByAction(action) {
	const button = document.querySelector(`.btn[data-action="${action}"]`);
	pulseButton(button);

	if (action === "equals") {
		playClickTone("equals");
	} else {
		playClickTone("default");
	}
}

document.addEventListener("keydown", (event) => {
	const key = event.key;

	if (key >= "0" && key <= "9") {
		pressByValue(key);
		appendNumber(key);
	} else if (key === ".") {
		pressByValue(key);
		appendNumber(key);
	} else if (key === "+" || key === "-" || key === "*" || key === "/" || key === "%") {
		pressByValue(key);
		chooseOperator(key);
	} else if (key === "Enter" || key === "=") {
		event.preventDefault();
		pressByAction("equals");
		calculateResult();
	} else if (key === "Backspace") {
		pressByAction("delete");
		deleteLast();
	} else if (key === "Escape") {
		pressByAction("clear");
		clearAll();
	}
});

loadTheme();
renderHistory();
