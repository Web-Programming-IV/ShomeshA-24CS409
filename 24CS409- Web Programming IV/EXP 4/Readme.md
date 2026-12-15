# EXPERIMENT 04

## Title
User Authentication with JWT (JSON Web Token)

## Aim
To implement user authentication using JSON Web Token (JWT) in a Node.js and Express.js application to provide secure user login and access control.

## Algorithm
1. Start the experiment.
2. Create a new Node.js project.
3. Install Express.js, JSON Web Token, and bcryptjs packages.
4. Create an Express.js server.
5. Create a registration API to register new users.
6. Store user passwords securely using password hashing.
7. Create a login API to verify user credentials.
8. Generate a JWT token after successful login.
9. Verify the token to access protected routes.
10. Run the server and test the APIs using Postman.
11. Stop the application.

## Software Required
- Node.js
- Express.js
- JSON Web Token (JWT)
- bcryptjs
- Visual Studio Code
- Postman

## Program

**Step 1: Install Dependencies**

```bash
npm init -y
npm install express jsonwebtoken bcryptjs
```

**Step 2: Create server.js**

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());

const SECRET_KEY = 'mysecretkey';

// Temporary user storage
let users = [];

// User Registration
app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({
        username,
        password: hashedPassword
    });

    res.send('User Registered Successfully');
});

// User Login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username);

    if (!user) {
        return res.status(401).send('User Not Found');
    }

    const validPassword = await bcrypt.compare(
        password,
        user.password
    );

    if (!validPassword) {
        return res.status(401).send('Invalid Password');
    }

    const token = jwt.sign(
        { username: user.username },
        SECRET_KEY,
        { expiresIn: '1h' }
    );

    res.json({
        message: 'Login Successful',
        token: token
    });
});

// Protected Route
app.get('/profile', (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).send('Access Denied');
    }

    const token = authHeader.split(' ')[1];

    try {
        const verified = jwt.verify(token, SECRET_KEY);
        res.json({
            message: 'Welcome to Your Profile',
            user: verified.username
        });
    } catch (error) {
        res.status(401).send('Invalid Token');
    }
});

// Start Server
app.listen(5000, () => {
    console.log('Server running on port 5000');
});
```

## Output

**Server Output:**

```text
Server running on port 5000
```

**Registration Output:**

```text
User Registered Successfully
```

**Login Output:**

```json
{
    "message": "Login Successful",
    "token": "JWT_TOKEN_GENERATED"
}
```

**Profile Output:**

```json
{
    "message": "Welcome to Your Profile",
    "user": "Arun"
}
```

## Result
Thus, user authentication was successfully implemented using JSON Web Token (JWT) in an Express.js application. Users can register, log in, and access protected routes securely using JWT.

## Date of Submission
DD/MM/YYYY
