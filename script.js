class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.operationDisplay = document.getElementById('operation');
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForNewValue = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateDisplay();
    }
    
    bindEvents() {
        // Button click events
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleButtonClick(e.target);
                this.addPressEffect(e.target);
            });
        });
        
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }
    
    addPressEffect(button) {
        button.classList.add('pressed');
        setTimeout(() => {
            button.classList.remove('pressed');
        }, 100);
    }
    
    handleButtonClick(button) {
        const action = button.dataset.action;
        const number = button.dataset.number;
        
        if (number !== undefined) {
            this.inputNumber(number);
        } else if (action) {
            this.handleAction(action);
        }
    }
    
    handleKeyPress(event) {
        const key = event.key;
        event.preventDefault();
        
        // Find and highlight the corresponding button
        let targetButton = null;
        
        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
            targetButton = document.querySelector(`[data-number="${key}"]`);
        } else if (key === '.') {
            this.handleAction('decimal');
            targetButton = document.querySelector('[data-action="decimal"]');
        } else if (key === '+') {
            this.handleAction('add');
            targetButton = document.querySelector('[data-action="add"]');
        } else if (key === '-') {
            this.handleAction('subtract');
            targetButton = document.querySelector('[data-action="subtract"]');
        } else if (key === '*') {
            this.handleAction('multiply');
            targetButton = document.querySelector('[data-action="multiply"]');
        } else if (key === '/') {
            this.handleAction('divide');
            targetButton = document.querySelector('[data-action="divide"]');
        } else if (key === 'Enter' || key === '=') {
            this.handleAction('equals');
            targetButton = document.querySelector('[data-action="equals"]');
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            this.handleAction('clear');
            targetButton = document.querySelector('[data-action="clear"]');
        } else if (key === 'Backspace') {
            this.handleAction('backspace');
            targetButton = document.querySelector('[data-action="backspace"]');
        }
        
        // Add visual feedback for keyboard presses
        if (targetButton) {
            this.addPressEffect(targetButton);
        }
    }
    
    inputNumber(num) {
        if (this.waitingForNewValue) {
            this.currentValue = num;
            this.waitingForNewValue = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        this.updateDisplay();
    }
    
    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'decimal':
                this.inputDecimal();
                break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                this.setOperation(action);
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }
    
    clear() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForNewValue = false;
        this.updateDisplay();
        this.updateOperationDisplay();
        this.clearActiveOperator();
    }
    
    backspace() {
        if (this.waitingForNewValue) return;
        
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }
    
    inputDecimal() {
        if (this.waitingForNewValue) {
            this.currentValue = '0.';
            this.waitingForNewValue = false;
        } else if (this.currentValue.indexOf('.') === -1) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }
    
    setOperation(nextOperation) {
        const inputValue = parseFloat(this.currentValue);
        
        if (this.previousValue === null) {
            this.previousValue = inputValue;
        } else if (this.operation && !this.waitingForNewValue) {
            const result = this.performCalculation();
            this.currentValue = String(result);
            this.previousValue = result;
            this.updateDisplay();
        }
        
        this.operation = nextOperation;
        this.waitingForNewValue = true;
        this.updateOperationDisplay();
        this.highlightActiveOperator(nextOperation);
    }
    
    calculate() {
        if (this.operation && this.previousValue !== null && !this.waitingForNewValue) {
            const result = this.performCalculation();
            this.currentValue = String(result);
            this.previousValue = null;
            this.operation = null;
            this.waitingForNewValue = true;
            this.updateDisplay();
            this.updateOperationDisplay();
            this.clearActiveOperator();
        }
    }
    
    performCalculation() {
        const prev = this.previousValue;
        const current = parseFloat(this.currentValue);
        
        if (prev === null || isNaN(current)) return current;
        
        switch (this.operation) {
            case 'add':
                return prev + current;
            case 'subtract':
                return prev - current;
            case 'multiply':
                return prev * current;
            case 'divide':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return 0;
                }
                return prev / current;
            default:
                return current;
        }
    }
    
    showError(message) {
        this.currentValue = 'Error';
        this.updateDisplay();
        setTimeout(() => {
            this.clear();
        }, 2000);
    }
    
    updateDisplay() {
        const value = this.currentValue;
        
        if (value === 'Error') {
            this.display.textContent = value;
            return;
        }
        
        const num = parseFloat(value);
        if (isNaN(num)) {
            this.display.textContent = '0';
            return;
        }
        
        // Format large numbers
        if (Math.abs(num) >= 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
            this.display.textContent = num.toExponential(6);
        } else if (value.length > 12) {
            this.display.textContent = num.toPrecision(10);
        } else {
            this.display.textContent = value;
        }
    }
    
    updateOperationDisplay() {
        if (this.operation && this.previousValue !== null) {
            const operatorSymbols = {
                'add': '+',
                'subtract': '−',
                'multiply': '×',
                'divide': '÷'
            };
            this.operationDisplay.textContent = `${this.previousValue} ${operatorSymbols[this.operation]}`;
        } else {
            this.operationDisplay.textContent = '';
        }
    }
    
    highlightActiveOperator(operation) {
        this.clearActiveOperator();
        const button = document.querySelector(`[data-action="${operation}"]`);
        if (button) {
            button.classList.add('active');
        }
    }
    
    clearActiveOperator() {
        document.querySelectorAll('.btn-operator').forEach(btn => {
            btn.classList.remove('active');
        });
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});

// Add some visual enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Add subtle animations on load
    const calculator = document.querySelector('.calculator');
    calculator.style.opacity = '0';
    calculator.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        calculator.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        calculator.style.opacity = '1';
        calculator.style.transform = 'translateY(0)';
    }, 100);
    
    // Add ripple effect to buttons
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Add ripple effect styles
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
