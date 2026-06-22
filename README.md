# Aurora Calculator

A stylish browser-based calculator built with HTML, CSS, and JavaScript.

## Features

- Basic arithmetic operations: `+`, `-`, `*`, `/`, `%`
- Decimal input and sign toggle (`+/-`)
- Delete (`DEL`) and all clear (`AC`)
- Expression preview above the main display
- In-app calculation history with clear button
- Theme switcher with persistence using localStorage
- Button press animation and click tones

## Project Structure

- `index.html` - UI layout and calculator controls
- `style.css` - Theme system, responsive layout, and animations
- `calc.js` - Calculator logic, history handling, theme behavior, and events

## How It Works

```mermaid
flowchart TD
    U[User] --> H[index.html]
    H --> C[style.css]
    H --> J[calc.js]

    J --> D[Display State]
    J --> O[Operator State]
    J --> R[Result Calculation]
    J --> T[Theme State]
    J --> Y[History State]

    U -->|Click button| J
    U -->|Change theme| J

    J -->|Update text| H
    J -->|Apply classes and CSS vars| C
    J -->|Persist selected theme| L[(localStorage)]
```

## Run Locally

1. Open the project folder in VS Code.
2. Open `index.html` in a browser.
3. Use the calculator UI.

## Notes

- Division by zero is handled with an `Error` display message.
- History stores up to 10 recent calculations.
- Selected theme is restored on reload.
 