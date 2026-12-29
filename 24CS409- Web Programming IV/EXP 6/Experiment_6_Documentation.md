# Experiment 6: Connecting Frontend with Backend (Full-Stack Application)

## 1. AIM
To integrate the **TravelMate** React frontend with the Express.js and MongoDB Atlas backend using **Axios**, enabling user authentication with JWT, dynamic fetching of destinations and budget plans, form submission to persist new budget plans into MongoDB, and handling of loading, error, and success states.

---

## 2. ALGORITHM
1. **Configure Backend REST Endpoints & CORS (`backend/server.js`):**
   - Enable `cors({ origin: "http://localhost:5173" })` and `express.json()`.
   - Connect to MongoDB Atlas via `connectDB()` and mount `/api/users`, `/api/destinations`, `/api/budgets`, and `/api/videos`.
2. **Integrate User Authentication (`AuthPage` & `AuthContext` in `frontend/src/App.jsx`):**
   - Send `POST /api/users/register` or `POST /api/users/login` using `axios.post()`.
   - On success, store `travelmate-token` and `travelmate-user` in `localStorage` and redirect to `/dashboard`.
   - On failure (e.g., HTTP `401`), display `err.response?.data?.message` in `.form-error`.
3. **Fetch Backend Data Dynamically (`useData` Hook):**
   - Use `useEffect` and `axios.get(\`\${API}\${path}\`)` to load `/destinations`, `/budgets`, and `/videos` with `loading` and `error` state management.
4. **Submit Budget Plan Form to MongoDB (`BudgetPlans`):**
   - Collect `destination`, `hotelCost`, `foodCost`, `transportCost`, and `tips`.
   - Submit via `axios.post(\`\${API}/budgets\`, ...)` where Express computes `totalBudget` and saves the document in MongoDB.
   - Display `Budget plan saved to MongoDB.` in `.form-success` and refresh the budget list.

---

## 3. SOFTWARE REQUIRED
- **Frontend:** React (`^19.3.1`), React Router DOM (`^7.18.8`), Axios (`^1.22.0`), Lucide React (`^1.94.0`), Vite (`^8.4.3`)
- **Backend:** Node.js, Express.js (`^5.3.0`), Mongoose (`^9.13.6`), `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Database:** MongoDB Atlas
- **Tools:** VS Code, Web Browser, Postman / cURL

---

## 4. PROGRAM

### Axios Authentication Integration (`Source Code/frontend/src/App.jsx` excerpt)
```jsx
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const submit = async e => {
  e.preventDefault();
  setError('');
  if (register && form.password !== form.confirmPassword) return setError('Passwords do not match.');
  if (form.password.length < 8) return setError('Use a password with at least 8 characters.');
  setBusy(true);
  try {
    const { data } = await axios.post(
      `${API}/users/${register ? 'register' : 'login'}`,
      register
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password }
    );
    signIn(data);
  } catch (err) {
    setError(err.response?.data?.message || 'Could not connect to TravelMate. Check the backend and try again.');
  } finally {
    setBusy(false);
  }
};
```

### Budget Plan Submission (`Source Code/frontend/src/App.jsx` excerpt)
```jsx
const submitBudget = async e => {
  e.preventDefault();
  setFormError('');
  setSuccessMsg('');
  if (!form.destination.trim() || form.hotelCost === '' || form.foodCost === '' || form.transportCost === '') {
    return setFormError('Please enter destination, hotel, food, and transport costs.');
  }
  setSaving(true);
  try {
    await axios.post(`${API}/budgets`, {
      destination: form.destination.trim(),
      hotelCost: Number(form.hotelCost),
      foodCost: Number(form.foodCost),
      transportCost: Number(form.transportCost),
      tips: form.tips.trim()
    });
    setForm({ destination: '', hotelCost: '', foodCost: '', transportCost: '', tips: '' });
    setShowForm(false);
    setSuccessMsg('Budget plan saved to MongoDB.');
    setLocalRefresh(r => r + 1);
  } catch (err) {
    setFormError(err.response?.data?.message || 'Could not save budget plan.');
  } finally {
    setSaving(false);
  }
};
```

*(Complete backend and frontend source code is available in `Source Code/backend/` and `Source Code/frontend/`.)*

---

## 5. OUTPUT
- Invalid login displays `Email or password is incorrect.` (HTTP `401`).
- Valid login redirects to `/dashboard` and dynamically renders destinations fetched from MongoDB Atlas (`Ooty`, `Kodaikanal`, `Goa`, `Munnar`).
- Navigating to `/budgets` displays saved budget plans and allows adding a new budget plan (`POST /api/budgets`) with confirmation feedback (`Budget plan saved to MongoDB.`).
- Actual execution screenshots should be saved in `Output/`.

---

## 6. RESULT
Full-stack integration between the **TravelMate** React frontend and Express.js + MongoDB Atlas backend was successfully implemented and verified.
