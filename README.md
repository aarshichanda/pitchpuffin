
# PitchPuffin
PitchPuffin - AI Proposal Generator that turns ideas into winning client proposals in minutes. Built by WhiskingMonkey.


**Turn project details into a polished proposal workflow.**

PitchPuffin gives freelancers and agencies one place to request, prepare, send, and track client proposals. Clients submit a brief and supporting documents; your team uploads a finished PDF and sends it directly to the client. Both sides can follow progress from their own dashboard.

## What you can do

### For clients

- Create an account and sign in
- Submit a proposal request with separate uploads for your business and your client’s business
- Check request progress from your dashboard
- Review revision updates
- Pay securely through PayU test checkout

### For administrators

- Review requests in one workspace
- Filter by **All**, **Pending**, **Sent**, or **Delivered**
- Download the documents attached to a request
- Upload and email a proposal PDF to the client
- Move completed requests to **Delivered** or delete a request

## How the workflow works

1. A client signs up and submits a proposal request.
2. The request appears in the admin panel with its supporting documents.
3. An administrator prepares the proposal, uploads the PDF, and sends it by email.
4. The client receives the proposal and sees the request marked **Sent**.
5. Once delivery is confirmed, the administrator marks the request **Delivered**.
6. The client can complete payment through PayU test checkout.

## Built with

| Area | Technology |
| --- | --- |
| Web app | React and Vite |
| API | Node.js and Express |
| Data | PostgreSQL |
| Proposal email | Nodemailer and Gmail |
| Checkout | PayU |

## Project layout

```text
pitchpuffin/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env                 # local secrets; do not commit
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Admin.jsx
    │   │   ├── RequestProposal.jsx
    │   │   └── Payment.jsx
    │   ├── App.jsx
    │   └── App.css
    └── package.json
```

## Requirements

- Node.js 18 or newer
- PostgreSQL
- A Gmail account with 2-Step Verification and an App Password
- PayU test credentials

## Run locally

### 1. Get the source

```bash
git clone (https://github.com/aarshichanda/pitchpuffin)
cd pitchpuffin
```

### 2. Configure and start the API

```bash
cd backend
npm install
```

Create `backend/.env` and add your local credentials:

```ini
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/pitchpuffin
JWT_SECRET=replace-with-a-long-random-secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-digit-gmail-app-password
PAYU_KEY=your-payu-test-key
PAYU_SALT=your-payu-test-salt
```

Make sure the `pitchpuffin` PostgreSQL database exists, then run:

```bash
npm start
```

The API runs at <http://localhost:5000>. On startup, it should report that the server is running and the tables are ready.

### 3. Start the web app

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

## Email setup

Proposal PDFs are sent from the Gmail address configured in `EMAIL_USER`. Use a Google App Password for `EMAIL_PASS`; your normal Gmail password will not work. If a message is not in the recipient’s inbox, check the sender’s Sent folder and the recipient’s Spam or Junk folder.

Request-received and password-reset emails are currently disabled.

## Admin access

Sign in with an account that has administrator access, then open the Admin page. Use the status filters to find requests and manage their progress.

## Keep credentials private

Add a `.gitignore` file at the repository root:

```gitignore
node_modules/
.env
dist/
```

Never commit real database passwords, JWT secrets, email App Passwords, or PayU salts. If one is exposed, replace it.

## Push to your repository

For the first push:

```bash
git init
git add .
git commit -m "Add PitchPuffin"
git branch -M main
git remote add origin (https://github.com/aarshichanda/pitchpuffin)
git push -u origin main
```

For later changes:

```bash
git add .
git commit -m "Describe the change"
git push
```

## License

For personal and commercial use by the PitchPuffin owner.

