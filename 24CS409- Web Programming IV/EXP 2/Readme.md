# EXPERIMENT 02

## Title
Building REST APIs with Express.js and MongoDB

## Aim
To develop REST APIs using Express.js and MongoDB to perform basic CRUD operations such as Create, Read, Update, and Delete.

## Algorithm
1. Start the experiment.
2. Create a new project folder.
3. Initialize the Node.js project using `npm init -y`.
4. Install Express.js and MongoDB dependencies.
5. Create a server using Express.js.
6. Connect the application to MongoDB.
7. Create API routes to insert, retrieve, update, and delete data.
8. Run the server using Node.js.
9. Test the REST APIs using a browser or Postman.
10. Stop the application.

## Software Required
- MongoDB
- Node.js
- Express.js
- Visual Studio Code
- Postman
- Web Browser

## Program

**Step 1: Install Dependencies**

```bash
npm init -y
npm install express mongoose
```

**Step 2: Create server.js**

```javascript
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// Create Schema
const studentSchema = new mongoose.Schema({
    name: String,
    department: String,
    age: Number
});

const Student = mongoose.model('Student', studentSchema);

// CREATE API
app.post('/students', async (req, res) => {
    const student = await Student.create(req.body);
    res.json(student);
});

// READ API
app.get('/students', async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// UPDATE API
app.put('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(student);
});

// DELETE API
app.delete('/students/:id', async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student Deleted Successfully' });
});

// Start Server
app.listen(5000, () => {
    console.log('Server running on port 5000');
});
```

## Output

**Server Output:**

```text
MongoDB Connected
Server running on port 5000
```

**API Endpoints:**

| Method | Endpoint | Operation |
|---|---|---|
| POST | /students | Create student |
| GET | /students | Read students |
| PUT | /students/:id | Update student |
| DELETE | /students/:id | Delete student |

**Sample JSON Input:**

```json
{
    "name": "Arun",
    "department": "CSE",
    "age": 20
}
```

**Sample JSON Output:**

```json
{
    "name": "Arun",
    "department": "CSE",
    "age": 20
}
```

## Result
Thus, REST APIs were successfully developed using Express.js and MongoDB to perform CRUD operations such as Create, Read, Update, and Delete.

## Date of Submission
DD/MM/YYYY
