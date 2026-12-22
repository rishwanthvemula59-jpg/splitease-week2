# SplitEasy — Week 2 (Full Stack MERN)

SplitEasy is a shared expense splitter with a **React (Vite)** frontend and an **Express + MongoDB (Mongoose)** backend so people and expenses persist across page refreshes.

## Features

- Add and remove group members (removing a person also deletes their expenses)
- Add, **edit**, and delete shared expenses with description, amount, who paid, and date
- Expenses sorted newest first with formatted dates
- Live totals, equal share per person, and balance breakdown
- Clear loading state, retry button, and error messages when the server is down or input is invalid
- Input validation on both client and server (`400` for bad input, `404` when an id does not exist)

## Folder structure

```
client/   React (Vite) frontend
server/   Express + MongoDB Atlas (Mongoose) backend
```

## API Endpoints

| Method & Path | Description | Success Status |
| --- | --- | --- |
| `GET /api/people` | List all people | `200` |
| `POST /api/people` | Add a person (`{ name }`). Rejects duplicates. | `201` |
| `DELETE /api/people/:id` | Remove a person and all their expenses | `200` |
| `GET /api/expenses` | List all expenses, newest first | `200` |
| `POST /api/expenses` | Add an expense (`{ description, amount, paidBy }`) | `201` |
| `PUT /api/expenses/:id` | Edit an expense | `200` |
| `DELETE /api/expenses/:id` | Delete an expense | `200` |
| `GET /api/health` | Health check | `200` |

Example request body for `POST /api/expenses`:

```json
{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }
```

## Setup & Run Locally

### 1. Run the server (`server/`)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Add a database user in **Database Access**.
   - Allow your IP address in **Network Access**.
2. Copy the example env file and add your connection string:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/spliteasy?retryWrites=true&w=majority
PORT=5000
```

> **Note:** Never commit `.env` to Git. On macOS, if port `5000` is used by AirPlay Receiver, set `PORT=5001` in both `server/.env` and `client/.env`.

3. Install dependencies and start the server:

```bash
npm install
npm run dev
```

You should see:

```
Connected to MongoDB Atlas
SplitEasy server running on http://localhost:5000
```

### 2. Run the client (`client/`)

In a new terminal:

```bash
cd client
npm install
npm run dev
```

By default, the client calls `http://localhost:5000/api`. To override it, copy `client/.env.example` to `client/.env` and update `VITE_API_URL`.

## Tests & Build

```bash
cd client
npm test
npm run build
```

Built for the CodGen Virtual Internship (codgen.in).
