# Daily expense and income tracker

A full-stack expense tracker: Node.js + Express backend, MySQL database, plain HTML/CSS/JS frontend, and an Excel export button. Deployable on Render straight from GitHub.

## What's inside

```
expense-tracker/
├── server.js          Express server + all API routes
├── db.js              MySQL connection pool
├── schema.sql         Database + table setup (run this once in MySQL)
├── package.json       Dependencies
├── .env.example       Template for your environment variables
├── public/
│   ├── index.html     The tracker page
│   ├── style.css
│   └── script.js       Talks to the API
└── README.md
```

The frontend is served directly by the same Express server, so you only deploy **one** service.

---

## Step 1 — Install prerequisites (on your own computer)

1. [Node.js](https://nodejs.org) (v18 or later) — check with `node -v`
2. [MySQL](https://dev.mysql.com/downloads/) — or use MySQL Workbench / any GUI client
3. [Git](https://git-scm.com/) — check with `git -v`
4. A free [GitHub](https://github.com) account
5. A free [Render](https://render.com) account

## Step 2 — Set up MySQL locally

1. Open your MySQL client (Workbench, command line, or similar) and log in.
2. Run the contents of `schema.sql` — this creates the `expense_tracker` database, the `transactions` table, and a few starter rows matching your example data.

```sql
mysql -u root -p < schema.sql
```

## Step 3 — Run the project locally

1. Open a terminal in the `expense-tracker` folder.
2. Install dependencies:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your real MySQL credentials:
   ```
   cp .env.example .env
   ```
4. Start the server:
   ```
   npm start
   ```
5. Open `http://localhost:5000` in your browser. You should see the tracker with the starter data loaded.

Test it: add an entry, refresh the page, delete an entry, click "Export to Excel" and confirm a `.xlsx` file downloads.

## Step 4 — Push the project to GitHub

1. Create a new empty repository on GitHub (no README, no .gitignore — you already have one).
2. In your project folder:
   ```
   git init
   git add .
   git commit -m "Initial commit: expense tracker"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
   Your `.env` file will **not** be pushed (it's in `.gitignore`) — that's correct, since it holds your real password.

## Step 5 — Get a MySQL database in the cloud

Render itself doesn't offer a free managed MySQL database (it offers PostgreSQL free — MySQL is a paid add-on there). The easiest free options for a real MySQL instance:

- **Railway** (railway.app) — free MySQL plugin, easiest to set up
- **Aiven** (aiven.io) — free MySQL tier
- **Clever Cloud** (clever-cloud.com) — free MySQL tier

Pick one, create a MySQL database, and note down the host, port, username, password, and database name it gives you — you'll need these in Step 6.

## Step 6 — Deploy the backend on Render

1. Log into Render, click **New +** → **Web Service**.
2. Connect your GitHub account and pick your `expense-tracker` repo.
3. Configure:
   - **Build command**: `npm install`
   - **Start command**: `npm start`
4. Under **Environment**, add these variables (using the values from Step 5):
   ```
   DB_HOST=your-cloud-mysql-host
   DB_PORT=3306
   DB_USER=your-username
   DB_PASSWORD=your-password
   DB_NAME=your-database-name
   DB_SSL=true
   ```
   (Most cloud MySQL providers require SSL — set `DB_SSL=true` if yours does.)
5. Click **Create Web Service**. Render will build and deploy it — you'll get a live URL like `https://expense-tracker.onrender.com`.
6. Before your first visit, run `schema.sql` against your **cloud** database (not local) using the same client you used in Step 2, just pointed at the new host/credentials.
7. Visit your Render URL — your tracker is now live.

## Step 7 — View/edit the data manually in MySQL

Connect to your cloud MySQL database (same host/user/password from Step 5) using any of these:

- **MySQL Workbench** (free, GUI) — most straightforward
- **phpMyAdmin** or **Adminer** — web-based, some providers offer this built in
- **DBeaver** (free, GUI, supports many databases)

Once connected, open the `expense_tracker` database → `transactions` table to view, edit, or delete rows directly.

## Step 8 — Getting the data into Excel

Two ways:

1. **From the app**: click "Export to Excel" on the page (or visit `/api/export` directly) — downloads a `.xlsx` file with every transaction.
2. **From MySQL directly**: in Workbench, run `SELECT * FROM transactions;`, then use the "Export resultset" option to save as CSV/Excel.

---

## API reference (for your own testing)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | List all transactions |
| POST | `/api/transactions` | Add one: `{ date, kind, category, description, amount }` |
| DELETE | `/api/transactions/:id` | Delete one |
| GET | `/api/summary` | Returns `{ income, expense, balance, friendsBalance }` |
| GET | `/api/export` | Downloads all transactions as `.xlsx` |

**Categories** — expense: `friends`, `other_expense`, `sip`, `mobile_bill`, `wifi` — income: `salary`, `from_friends`, `other_income`.

If you get stuck on any step, just tell me the exact error message and I'll help you fix it.
