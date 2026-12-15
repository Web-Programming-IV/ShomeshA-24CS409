# EXPERIMENT 03

## Title
Building the Frontend with React.js

## Aim
To develop a simple and interactive frontend application using React.js with components, JSX, and event handling.

## Algorithm
1. Start the experiment.
2. Install Node.js and Visual Studio Code.
3. Create a new React application using Vite.
4. Open the project folder in Visual Studio Code.
5. Create a React component using JSX.
6. Add headings, paragraphs, and buttons to the application.
7. Apply basic CSS styling to improve the user interface.
8. Run the React application.
9. Open the application in a web browser.
10. Stop the application.

## Software Required
- Node.js
- React.js
- Visual Studio Code
- Web Browser
- HTML and CSS

## Program

**Step 1: Create React Project**

```bash
npm create vite@latest my-react-app -- --template react
cd my-react-app
npm install
npm run dev
```

**Step 2: App.jsx**

```jsx
import React from 'react';

function App() {

  const showMessage = () => {
    alert("Welcome to React Application!");
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Welcome to React.js</h1>

      <h2>Building the Frontend with React</h2>

      <p>
        React is a JavaScript library used
        to create interactive user interfaces.
      </p>

      <button onClick={showMessage}>
        Click Me
      </button>
    </div>
  );
}

export default App;
```

## Output

The browser displays the following:

```text
Welcome to React.js

Building the Frontend with React

React is a JavaScript library used
to create interactive user interfaces.

[ Click Me ]
```

When the user clicks the button, the following message appears:

```text
Welcome to React Application!
```

## Result
Thus, a simple and interactive frontend application was successfully developed using React.js with JSX and event handling.

## Date of Submission
DD/MM/YYYY
