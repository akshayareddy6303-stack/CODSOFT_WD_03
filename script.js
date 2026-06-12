// --- DOM Elements References ---
const mainDisplay = document.getElementById('mainDisplay');
const historyStream = document.getElementById('historyStream');
const indLive = document.getElementById('ind-live');
const indOp = document.getElementById('ind-op');

let currentInput = '';
let previousExpression = '';
let shouldResetDisplay = false;

// --- Functional Routines ---

function updateDisplay() {
    mainDisplay.textContent = currentInput || '0';
    historyStream.textContent = previousExpression || '0';
    
    // Toggle active live display status lights dynamically
    if (currentInput !== '') {
        indLive.classList.add('active');
    } else {
        indLive.classList.remove('active');
    }
}

function appendNumber(num) {
    // Prevent multiple floating decimals
    if (num === '.' && currentInput.includes('.')) return;
    
    if (currentInput === '0' && num !== '.') {
        currentInput = num;
    } else if (shouldResetDisplay) {
        currentInput = num;
        shouldResetDisplay = false;
    } else {
        currentInput += num;
    }
    
    indOp.classList.remove('active');
    updateDisplay();
}

function appendOperator(op) {
    if (currentInput === '' && previousExpression === '') return;
    
    // Allow chaining operators smoothly
    if (shouldResetDisplay) {
        shouldResetDisplay = false;
    }
    
    if (currentInput === '') {
        // Replace last operator if clicked back-to-back
        previousExpression = previousExpression.slice(0, -2) + ' ' + op + ' ';
    } else {
        previousExpression += currentInput + ' ' + op + ' ';
    }
    
    currentInput = '';
    indOp.classList.add('active');
    updateDisplay();
}

function clearAll() {
    currentInput = '';
    previousExpression = '';
    shouldResetDisplay = false;
    indOp.classList.remove('active');
    updateDisplay();
}

function deleteLast() {
    if (shouldResetDisplay) return;
    currentInput = currentInput.toString().slice(0, -1);
    updateDisplay();
}

function calculateResult() {
    if (currentInput === '' && previousExpression === '') return;
    
    // Combine complete expression channel
    let fullExpression = previousExpression + currentInput;
    if (!currentInput && previousExpression) {
        fullExpression = previousExpression.slice(0, -2);
    }
    
    try {
        // Clean evaluation block using safe standard operator constraints
        let result = Function(`"use strict"; return (${fullExpression})`)();
        
        // Handle dividing by zero error state cleanly
        if (result === Infinity || result === -Infinity) {
            currentInput = 'Error';
        } else {
            // Fix precision rounding issue rules (e.g. 0.1 + 0.2)
            currentInput = Math.round(result * 100000000) / 100000000;
        }
        
        previousExpression = fullExpression + ' =';
        shouldResetDisplay = true;
        indOp.classList.remove('active');
        updateDisplay();
        
        // Reset processing pipeline properties for subsequent calculation commands
        previousExpression = '';
    } catch (error) {
        currentInput = 'Error';
        updateDisplay();
        clearAll();
    }
}