
## What you need first

1. A free **MongoDB Atlas** account (created in Step 1 below).

---

## Step 1 — Create a free MongoDB Atlas database

1. Go to <https://www.mongodb.com/cloud/atlas/register> and sign up.
2. When asked to **Deploy a cluster**, choose the **M0 / FREE** tier and click **Create**.
   You can leave the cloud provider and region on their defaults.
3. Atlas will ask you to create a **database user**:
   - Pick a **username** and **password** and write them down — you'll need them in Step 2.
   - (This is a *database* user, separate from your Atlas login.)
4. Next it asks **Where would you like to connect from?** Choose
   **"Allow access from anywhere"** (it fills in `0.0.0.0/0`). Click **Finish and Close**.

---

## Step 2 — Get your connection string

1. In Atlas, open your cluster and click the **Connect** button.
2. Choose **Drivers** (under "Connect to your application").
3. Atlas shows a connection string that looks like this:
   ```
   mongodb+srv://myUser:<password>@cluster0.ab12c.mongodb.net/?retryWrites=true&w=majority
   ```
4. Copy it. You'll paste it into the project in the next step. You will need to:
   - Replace `<password>` with the database user password from Step 1.
   - Add the database name `sims` **right before the `?`**, so it becomes:
   ```
   mongodb+srv://myUser:MyPass123@cluster0.ab12c.mongodb.net/sims?retryWrites=true&w=majority
   ```

> 💡 If your password has special characters like `@` or `#`, they must be
> URL-encoded (e.g. `@` becomes `%40`). The easiest fix is to use a password
> with only letters and numbers.

---

## Step 3 — Configure the project

1. In the project folder there is a file named **`.env`**. Open it in any text editor.
2. Set `MONGODB_URI` to the connection string you built in Step 2.
3. Set `JWT_SECRET` to any long random text (this keeps logins secure). 

Ex. SECRET-database-LODICAKES1234

Example finished `.env`:
```
MONGODB_URI=mongodb+srv://myUser:MyPass123@cluster0.ab12c.mongodb.net/sims?retryWrites=true&w=majority
JWT_SECRET=this-is-my-super-secret-random-string-9f8a7
PORT=3000
```

> ⚠️ Never share or upload your `.env` file publicly — it contains your password.
> A `.gitignore` is already set up to keep it out of Git.

---

## Step 4 — Install and run

Open a terminal **in the project folder** and run these two commands:

```
npm install
npm start
```

You should see:
```
[SIMS] Connected to MongoDB Atlas.
[SIMS] Server running at http://localhost:3000
```

Now open your browser to **<http://localhost:3000>**.

> ❗ Important: open the app through `http://localhost:3000`, **not** by
> double-clicking the HTML files. The app talks to the database through the
> server, so it only works when the server is running.

To stop the server, press **Ctrl + C** in the terminal.

---

## Step 5 — Use the app

1. Click **Sign Up** and create an account. (Password rule: at least 8 characters
   with an uppercase letter, a lowercase letter, and a special character.)
2. You'll land on the **Dashboard**.
3. Go to **Inventory List** to add products.
4. Use **Stock In / Out** to change quantities — every action is logged.
5. **Expiry Alerts** and **Reports** update automatically from your data.

Each account only sees its own inventory and history.

---

## Viewing your data (optional)

You can browse the actual records two ways:

- **In Atlas:** open your cluster → **Browse Collections**. You'll see a database
  called `sims` with collections `users`, `inventories`, and `movements`.
- **In MongoDB Compass** (a free desktop app from
  <https://www.mongodb.com/products/compass>): paste the same connection string
  from your `.env` into Compass to connect.

---

## What gets stored

| Collection    | What it holds                                                        |
|---------------|----------------------------------------------------------------------|
| `users`       | Account usernames and **hashed** passwords (never stored in plain text) |
| `inventories` | Products: name, quantity, expiry date, supplier, description, category |
| `movements`   | Every Stock In / Stock Out action with quantity, date, and notes     |

---

## Troubleshooting

| Problem | Fix |
|--------|-----|
| `MONGODB_URI is not set` | You haven't pasted your real connection string into `.env` yet (Step 3). |
| `Could not connect to MongoDB Atlas` / authentication failed | Double-check the username/password in the string, and that you replaced `<password>`. |
| Connection hangs / times out | In Atlas → **Network Access**, make sure your IP (or `0.0.0.0/0`) is allowed. |
| Page loads but buttons do nothing | Make sure you opened `http://localhost:3000` and the server terminal is still running. |
| `npm start` says "command not found" | Run `npm install` first, and make sure Node.js is installed. |

---

## Project structure

```
.
├── index.html, dashboard.html, ...   # the web pages (frontend)
├── script.js                         # shared frontend code (talks to the API)
├── style.css
├── .env                              # YOUR database settings (fill this in)
├── .env.example                      # a template to copy from
├── package.json                      # project + dependencies
└── server/
    ├── server.js                     # starts the web server
    ├── config/db.js                  # connects to MongoDB Atlas
    ├── middleware/auth.js            # checks you're logged in
    ├── models/                       # User, Inventory, Movement schemas
    └── routes/                       # auth, inventory, movements APIs
```
