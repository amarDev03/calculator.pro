const screen = document.getElementById("screen");
const previous = document.getElementById("previous");

let calculated = false;

function appendValue(value) {

    if(calculated && /[0-9.(]/.test(value)) {
        screen.value = "";
    }

    calculated = false;
    screen.value += value;
    previous.innerText = "";
}

function clearScreen() {

    screen.value = "";
    previous.innerText = "Ready to calculate";
    calculated = false;
}

function backspace() {

    screen.value = screen.value.slice(0,-1);
    calculated = false;
}

// Safe arithmetic parser

function calculate(source) {

    const input = source.replace(/\s+/g,"");

    if(!input) throw new Error("Enter a calculation");

    let pos = 0;

    function expression() {

        let value = term();

        while(input[pos] === "+" || input[pos] === "-") {

            const op = input[pos++];
            const right = term();

            value = op === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    function term() {

        let value = factor();

        while(input[pos] === "*" || input[pos] === "/") {

            const op = input[pos++];
            const right = factor();

            if(op === "/" && right === 0) {
                throw new Error("Cannot divide by zero");
            }

            value = op === "*"
                ? value * right
                : value / right;
        }

        return value;
    }

    function factor() {

        if(input[pos] === "+") {
            pos++;
            return factor();
        }

        if(input[pos] === "-") {
            pos++;
            return -factor();
        }

        if(input[pos] === "(") {

            pos++;

            const value = expression();

            if(input[pos] !== ")") {
                throw new Error("Missing closing bracket");
            }

            pos++;
            return value;
        }

        const match = input.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)/);

        if(!match) {
            throw new Error("Invalid expression");
        }

        pos += match[0].length;

        return Number(match[0]);
    }

    const result = expression();

    if(pos !== input.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return Number.parseFloat(result.toPrecision(12)).toString();
}

function showResult() {

    try {

        const original = screen.value;
        const result = calculate(original);

        previous.innerText = original + " =";
        screen.value = result;

        calculated = true;

    } catch(error) {

        previous.innerText = error.message;
    }
}

function square() {

    try {

        const original = screen.value;
        const value = Number(calculate(original));

        previous.innerText = "(" + original + ")² =";

        screen.value = String(
            Number((value * value).toPrecision(12))
        );

        calculated = true;

    } catch(error) {

        previous.innerText = error.message;
    }
}

document.querySelector(".buttons").addEventListener("click",function(event) {

    const button = event.target.closest("button");

    if(!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if(value !== undefined) {
        appendValue(value);
    }

    else if(action === "clear") {
        clearScreen();
    }

    else if(action === "backspace") {
        backspace();
    }

    else if(action === "equals") {
        showResult();
    }

    else if(action === "square") {
        square();
    }
});

screen.addEventListener("keydown",function(event) {

    if(event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        showResult();
    }

    else if(event.key === "Escape") {
        clearScreen();
    }
});

screen.addEventListener("input",function() {

    screen.value = screen.value.replace(/[^0-9+\-*/().\s]/g,"");

    calculated = false;
});