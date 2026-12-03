# Green AI Tracker – How to Run

These instructions are for **Windows 10/11**. Follow them in order. Each step says how to check it worked before you move on.

## What you need
- Internet connection (for installing and for the data sync)
- About 15 minutes for setup, plus several minutes for the first backend start

## Folder layout
After step 1 you should have this structure:
```
group4Project/
├── app/               (backend)
└── greenAiTracker/    (front end)
```

## First Time Setup

**1. Get the project**
Extract the submitted ZIP file (right-click → Extract All) so you have the `group4Project` folder.

**2. Open a terminal in the project folder**
Open the `group4Project` folder in File Explorer, click the address bar, type `cmd` and press Enter. A terminal opens already inside the folder. Use this same folder for every terminal below.

**3. Install Node.js**
Open terminal and run:
```bash
winget install OpenJS.NodeJS.LTS
```
If `winget` isn't recognised, download the LTS installer from https://nodejs.org/ instead.
**Close and reopen the terminal afterwards**, then check it worked:
```bash
node --version
```
You should see a version number.

**4. Install Python**
Download from https://www.python.org/downloads/ (version 3.15).
**On the first installer screen, tick "Add python.exe to PATH"** before clicking Install.
Close and reopen the terminal, then check:
```bash
python --version
```
You should see a version number.

**5. Install the backend packages**
Open terminal and run:
```bash
python -m pip install "fastapi[standard]" requests sqlalchemy pymysql cryptography "pwdlib[argon2]"
```
Wait for it to finish without errors.

**6. Install MySQL**
Download the MySQL Installer from https://dev.mysql.com/downloads/windows/installer/8.0.html (choose the larger "mysql-installer-community" file; you can skip the login prompt by clicking "No thanks, just start my download").
In the installer:
- Choose **Server only** (or **Developer Default**) and click through with the default options
- When asked, **set a root password and write it down**. You need it in step 8
- Leave the port as the default, **3306**
- Leave "Start the MySQL Server at System Startup" ticked

**7. Install MySQL Workbench and create the database**
Workbench is included in the Developer Default install. Otherwise download it from https://www.mysql.com/products/workbench/ or use [HeidiSQL](https://www.heidisql.com/).
1. Open it and connect to **localhost** (port 3306) as user **root**, entering your password
2. Open a new SQL tab, paste the following, and click the lightning bolt (Execute):
```sql
CREATE DATABASE IF NOT EXISTS green_ai;
```
You should see a success message in the output panel.

**8. Set your MySQL credentials**
Open `app/databaseConfig.py` in Notepad or any code editor. Find these two lines and replace the values with your MySQL username and password (the username is `root` and the password is the one from step 6, unless you created another user):
```python
DB_USER = "your-mysql-username"
DB_PASSWORD = "your-mysql-password"
```
Save the file.

**9. Install the front-end packages**
From the `group4Project` folder:
```bash
cd greenAiTracker
npm install
```
Wait for it to finish. Warnings are fine, errors are not.

## Start it up

You need **two separate terminals**, both opened in the `group4Project` folder (see step 2). Leave both running.

**Terminal 1 – backend (start this first)**
```bash
cd app
python -m fastapi run main.py
```
The first start syncs the database. This **can take several minutes**: it runs 6 loops and prints a message as each completes. Wait until you see:
```
Database sync complete.
```
Don't start the front end before this appears.

**Terminal 2 – front end**
```bash
cd greenAiTracker
npm run dev
```

**Open http://localhost:5173 in your browser.**

## Troubleshooting

| Problem | Fix |
|---|---|
| `python` / `node` / `winget` is not recognised | Close and reopen the terminal. If it persists, reinstall Python and tick "Add python.exe to PATH" |
| `ModuleNotFoundError: No module named 'X'` | Run `python -m pip install X` |
| Still get `ModuleNotFoundError` after installing | You probably have multiple Python versions. Install and run with the same one, e.g. `python3.15 -m pip install X` then `python3.15 -m fastapi run main.py` (or `py -3.15 ...` if `python3.15` isn't recognised) |
| `Access denied for user` | The username/password in `app/databaseConfig.py` is wrong. Re-check step 8 |
| `Can't connect to MySQL server` | MySQL isn't running. Press Windows key, search **Services**, find **MySQL80**, right-click → Start |
| `Unknown database 'green_ai'` | Step 7 wasn't done. Run the `CREATE DATABASE` command again |
| `npm` says "scripts is disabled" | Use `npm.cmd` instead of `npm` (e.g. `npm.cmd install`, `npm.cmd run dev`) |
| Page loads but shows no data | Check Terminal 1 is still running and says `Database sync complete.` |
| Port already in use | Close any other programs/terminals using the app, or restart the computer |
| "We couldn't load the model data. Try again in a moment." | Check on the backend terminal to see if the backend is updating data on the database, in which case wait a few minutes for it to finish. Or if the backend is down, restart it. |