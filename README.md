# PitchPuffin

**Professional proposals, without the struggle.**

[![GitHub Repository](https://img.shields.io/badge/GitHub-View%20Repository-181717?logo=github&logoColor=white)](https://github.com/aarshichanda/pitchpuffin-a-proposal-support-app)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20PitchPuffin-00C7B7?logo=vercel&logoColor=white)](https://pitchpuffin.vercel.app/dashboard)


PitchPuffin is a request-based proposal service for agencies and
freelancers. Submit your project and client details, and the PitchPuffin
team prepares a professional PDF proposal and emails it to you. You can
then forward the proposal to your client.

No proposal-making tool. No complicated editor. Just request, receive,
and send.

------------------------------------------------------------------------

## How It Works

1.  A freelancer or agency signs up and logs in.
2.  They submit the **Request Proposal** form with the project details,
    client name, budget, and timelines.
3.  The request appears in the PitchPuffin Admin Panel.
4.  The PitchPuffin team prepares a professional PDF proposal.
5.  An admin attaches the PDF in the Admin Panel and sends it.
6.  The freelancer receives the PDF by email and forwards it to their
    client.

## Understanding the Two Timelines

PitchPuffin uses two separate timeline fields for different purposes.

  -----------------------------------------------------------------------
  Field                   Who sees it?            Meaning
  ----------------------- ----------------------- -----------------------
  **When do you need the  PitchPuffin team only   The deadline for
  proposal?**                                     delivering the proposal
                                                  to the freelancer. This
                                                  date does not appear in
                                                  the client-facing
                                                  proposal.

  **Project Timeline**    Client, in the proposal The estimated time
                                                  required to complete
                                                  the project, written
                                                  from the agency's
                                                  perspective.
  -----------------------------------------------------------------------

These fields serve different purposes and should not be treated as
interchangeable.

## Features

### Freelancer Features

-   Marketing homepage with INR / USD pricing toggle
-   User signup and login with JWT authentication
-   Forgot-password flow with email reset
-   Proposal request form for submitting project and client details
-   Freelancer dashboard to view submitted requests
-   Request status tracking: `PENDING`, `IN_PROGRESS`, and `SENT`
-   Email delivery of completed PDF proposals

### Admin Features

-   Admin Panel accessible through the website footer
-   View all proposal requests
-   Dashboard statistics: Today, Pending, and Total
-   Mark requests as in progress
-   Attach PDF proposals to requests
-   Email PDF proposals to freelancers
-   Mark requests as sent

### Other

-   Email notifications using Nodemailer and Gmail App Password
-   Privacy Policy, Terms, and Disclaimer pages
-   Penguin mascot favicon
-   Mobile-responsive navigation bar

## Tech Stack

  Area                           Technology
  ------------------------------ ---------------------------
  Frontend                       React, Vite, React Router
  Backend                        Node.js, Express
  Database                       PostgreSQL (Neon)
  Authentication                 JWT, bcrypt
  Email                          Nodemailer, Gmail
  Frontend deployment            Netlify
  Backend deployment             Railway
  Planned payment integrations   Razorpay, Stripe, Wise

## Project Structure

The following is the project structure represented in this repository
overview:

``` text
frontend/
  src/
    pages/
      Home.jsx
      Login.jsx
      Signup.jsx
      Dashboard.jsx
      RequestProposal.jsx
      Admin.jsx
      PrivacyPolicy.jsx
      Terms.jsx
      Disclaimer.jsx
    assets/
      penguin.png
      favicon.png
    App.jsx
    App.css
  index.html

backend/
  server.js
  .env
```

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

-   Node.js and npm
-   A Neon PostgreSQL database
-   A Gmail account with an App Password for email delivery

### 1. Set Up the Backend

``` bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

``` env
DATABASE_URL=your_neon_postgres_url
DATABASE_URL_POOLED=your_neon_pooled_url
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
PORT=5000
```

Start the backend:

``` bash
node server.js
```

The backend runs locally at:

``` text
http://localhost:5000
```

### 2. Set Up the Frontend

Open a separate terminal:

``` bash
cd frontend
npm install
npm run dev
```

The Vite development server runs locally at:

``` text
http://localhost:5173
```

## API Reference

The application exposes the following API endpoints:

  --------------------------------------------------------------------------------
  Method                  Endpoint                         Description
  ----------------------- -------------------------------- -----------------------
  `POST`                  `/api/signup`                    Create a user account

  `POST`                  `/api/login`                     Log in

  `POST`                  `/api/forgot-password`           Send a password-reset
                                                           email

  `POST`                  `/api/reset-password`            Reset the password

  `POST`                  `/api/request-proposal`          Submit a proposal
                                                           request

  `GET`                   `/api/my-requests`               Retrieve the logged-in
                                                           freelancer's requests

  `GET`                   `/api/admin/requests`            Retrieve all proposal
                                                           requests for the admin

  `PATCH`                 `/api/admin/requests/:id`        Update a proposal
                                                           request's status

  `POST`                  `/api/admin/send-proposal-pdf`   Email a PDF proposal as
                                                           an attachment
  --------------------------------------------------------------------------------

## Database

PitchPuffin uses PostgreSQL.

### `users`

Stores user account information:

-   `id`
-   `name`
-   `email`
-   `password`

### `proposal_requests`

Stores proposal request details:

-   `id`
-   `userid`
-   `yourname`
-   `youremail`
-   `clientname`
-   `projecttitle`
-   `projectdetails`
-   `budget`
-   `timeline`
-   `proposalneededby`
-   `projecttimeline`
-   `status`
-   `date`

### Request Statuses

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  `PENDING`                           The request has been submitted and
                                      is awaiting admin action.

  `IN_PROGRESS`                       The proposal is being prepared.

  `SENT`                              The PDF proposal has been sent to
                                      the freelancer.
  -----------------------------------------------------------------------

## Admin Access

The Admin Panel is linked in the website footer.

-   **Navigation:** Footer → Admin
-   **Route:** `/admin`
-   **Admin workflow:** View requests, attach a PDF, send the proposal
    by email, and update the request status.

Admin email notifications are currently disabled. Admins check the Admin
Panel dashboard for incoming requests.

## Deployment

PitchPuffin is deployed using the following services:

  Component   Platform
  ----------- -----------------
  Frontend    Netlify
  Backend     Railway
  Database    Neon PostgreSQL

For deployment configuration:

-   Set the required backend environment variables in Railway.
-   Configure the frontend to use the deployed Railway backend URL
    rather than the local `http://localhost:5000` address.
-   Keep credentials and secret values in environment variables; do not
    commit the `.env` file.

## Pricing

  Plan                    India (INR)   International (USD)
  ----------------- ----------------- ---------------------
  Single Proposal     ₹499 / proposal        \$6 / proposal
  Monthly -- Pro       ₹1,999 / month          \$24 / month
  Agency               ₹4,999 / month          \$59 / month

PitchPuffin charges freelancers and agencies for its proposal service.
The freelancer or agency independently sets and collects the project fee
from its client.

**Example:** A freelancer may charge a client ₹15,000 for a project,
with 50% payable in advance and 50% on delivery. PitchPuffin earns only
the applicable proposal fee or subscription fee; the freelancer's
project payment is separate.

## Planned Payment Integrations

The following payment and payout integrations are planned:

-   **India:** Razorpay --- UPI, cards, and net banking; INR
-   **International:** Stripe --- card payments; USD
-   **Payouts:** Wise --- USD account to Indian bank account, with
    currency conversion

Payment integrations are not represented as currently available
features.

## Favicon

The penguin mascot is used as the PitchPuffin favicon.

-   **File:** `src/assets/favicon.png`
-   **HTML reference in `index.html`:**

``` html
<link rel="icon" type="image/png" href="/src/assets/favicon.png" />
```

## License

All rights reserved. PitchPuffin.

Built by **WhiskingMonkey**.

