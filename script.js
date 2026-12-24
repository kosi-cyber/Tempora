const temperatureInput = document.getElementById("temperatureInput");
const fromUnit = document.getElementById("fromUnit");
const toUnit = document.getElementById("toUnit");

const resultDisplay = document.getElementById("result");
const celsiusInfo = document.getElementById("celsiusInfo");
const fahrenheitInfo = document.getElementById("fahrenheitInfo");
const kelvinInfo = document.getElementById("kelvinInfo");
const statusText = document.getElementById("status");

function formatNumber(number) {
    return Number(number.toFixed(2)).toString();
}

function convertTemperature() {
    const value = temperatureInput.value;

    if (value.trim() === "") {
        resultDisplay.textContent = "0.00";
        statusText.textContent = "Ready to convert";
        return;
    }

    const temperature = Number(value);

    if (!Number.isFinite(temperature)) {
        statusText.textContent = "Enter a valid number";
        return;
    }

    // Convert the input into Celsius first.
    let celsius;

    if (fromUnit.value === "C") {
        celsius = temperature;
    } else if (fromUnit.value === "F") {
        celsius = (temperature - 32) * 5 / 9;
    } else {
        celsius = temperature - 273.15;
    }

    if (celsius < -273.15) {
        resultDisplay.textContent = "--";
        statusText.textContent = "Below absolute zero is impossible!";
        return;
    }


    // Convert Celsius into the selected unit.
    let result;

    if (toUnit.value === "C") {
        result = celsius;
    } else if (toUnit.value === "F") {
        result = (celsius * 9 / 5) + 32;
    } else {
        result = celsius + 273.15;
    }

    resultDisplay.textContent = formatNumber(result);

    
    let unitSymbol = "";

    switch (toUnit.value) {
        case "F":
           unitSymbol = "°F";
           break;

        case "C":
          unitSymbol = "°C";
          break;
          
        case "K":
        unitSymbol = "K"
         break;  
    }
  
    resultDisplay.textContent = formatNumber(result) + " " + unitSymbol;

    // Display all three temperature scales.
    celsiusInfo.textContent = formatNumber(celsius) + " °C";

    fahrenheitInfo.textContent =
        formatNumber((celsius * 9 / 5) + 32) + " °F";

    kelvinInfo.textContent =
        formatNumber(celsius + 273.15) + " K";

    statusText.textContent = "Conversion successful ✓";
}

temperatureInput.addEventListener("input", convertTemperature);
fromUnit.addEventListener("change", convertTemperature);
toUnit.addEventListener("change", convertTemperature);


// SWAP UNITS

document.getElementById("swapBtn").addEventListener("click", () => {
    const oldFrom = fromUnit.value;

    fromUnit.value = toUnit.value;
    toUnit.value = oldFrom;

    convertTemperature();
});


// RESET TEMPERATURE CONVERTER

document.getElementById("resetBtn").addEventListener("click", () => {
    temperatureInput.value = "";
    fromUnit.value = "C";
    toUnit.value = "F";

    resultDisplay.textContent = "0.00";

    celsiusInfo.textContent = "0 °C";
    fahrenheitInfo.textContent = "32 °F";
    kelvinInfo.textContent = "273.15 K";

    statusText.textContent = "Converter reset ✓";
});


// =====================================
// MINI CALCULATOR
// =====================================

const display = document.getElementById("display");
const previousDisplay = document.getElementById("previousDisplay");

let expression = "";
let justCalculated = false;

function updateDisplay() {
    display.value = expression || "0";
}


// ADD NUMBERS AND OPERATORS

function appendToDisplay(value) {

    if (justCalculated) {
        if ("0123456789.(".includes(value)) {
            expression = "";
        }
        justCalculated = false;
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/()%^]/).pop();

        if (currentNumber.includes(".")) return;

        if (currentNumber === "") {
            expression += "0";
        }
    }

    const lastCharacter = expression.slice(-1);

    if ("+-*/^".includes(value) && "+-*/^".includes(lastCharacter)) {
        expression = expression.slice(0, -1);
    }

    expression += value;
    updateDisplay();
}


// CLEAR EVERYTHING

function clearDisplay() {
    expression = "";
    previousDisplay.textContent = "";
    justCalculated = false;
    updateDisplay();
}


// DELETE LAST CHARACTER

function clearDisplay1() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}


// PERCENTAGE

function calculatePercentage() {
    const match = expression.match(/(\d*\.?\d+)$/);

    if (!match) return;

    const number = Number(match[0]);

    expression = expression.slice(0, -match[0].length)
        + String(number / 100);

    updateDisplay();
}


// CALCULATE RESULT

function calculate() {

    if (!expression.trim()) return;

    try {
        let safeExpression = expression;

        // Convert percentage and power symbols.
        safeExpression = safeExpression.replace(/\^/g, "**");

        // Validate the expression before calculation.
        if (!/^[0-9+\-*/().\s*]+$/.test(safeExpression)) {
            throw new Error("Invalid expression");
        }

        const result = Function(
            '"use strict"; return (' + safeExpression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Invalid calculation");
        }

        previousDisplay.textContent = expression + " =";

        expression = String(Number(result.toPrecision(12)));

        justCalculated = true;
        updateDisplay();

    } catch (error) {
        display.value = "Error";
        expression = "";
        justCalculated = true;
    }
}


// CONNECT CALCULATOR BUTTONS

document.querySelectorAll(".calculator-buttons button").forEach(button => {

    button.addEventListener("click", () => {

        const action = button.dataset.action;
        const value = button.dataset.value;

        if (action === "clear") {
            clearDisplay();
        }

        else if (action === "backspace") {
            clearDisplay1();
        }

        else if (action === "calculate") {
            calculate();
        }

        else if (value === "%") {
            calculatePercentage();
        }

        else if (value !== undefined) {
            appendToDisplay(value);
        }

    });

});


// KEYBOARD SUPPORT

document.addEventListener("keydown", event => {

    if (event.target === temperatureInput) return;

    if ("0123456789.+-*/()%".includes(event.key)) {
        appendToDisplay(event.key);
    }

    else if (event.key === "^") {
        appendToDisplay("^");
    }

    else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (event.key === "Backspace") {
        clearDisplay1();
    }

    else if (event.key === "Escape") {
        clearDisplay();
    }

});


// =====================================
// CALCULATOR SOUND FEATURE
// =====================================

const sound = document.getElementById("calculatorSound");
const soundBtn = document.getElementById("soundBtn");

soundBtn.addEventListener("click", async () => {

    if (sound.paused) {
        try {
            await sound.play();
            soundBtn.textContent = "🔊";
        } catch (error) {
            soundBtn.textContent = "🔇";
        }
    } else {
        sound.pause();
        soundBtn.textContent = "🔇";
    }

});


// INITIAL DISPLAY

updateDisplay();

window.addEventListener("DOMContentLoaded", () => {
   const popup = document.getElementById("welcomePopup");
    
   alert("You're welcome to TEMPORA 🌡️\n\n\  Feel free, we Don't Bite! 🤣");

 popup.classList.add("show");
setTimeout(() => {
    popup.classList.remove("show");
     
}, 2000);  
});