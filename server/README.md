# SplitEasy Server

Express + Mongoose backend connected to MongoDB Atlas.

## Setup

```bash
cp .env.example .env
# Add your MongoDB Atlas MONGO_URI to .env
npm install
npm run dev
```

## Structure

- `server.js` — Express app setup, middleware, MongoDB connection, error handling
- `models/Person.js` — Person schema (`name`)
- `models/Expense.js` — Expense schema (`description`, `amount`, `paidBy`, `date`)
- `routes/people.js` — `GET`, `POST`, `DELETE /api/people`
- `routes/expenses.js` — `GET`, `POST`, `PUT`, `DELETE /api/expenses`
