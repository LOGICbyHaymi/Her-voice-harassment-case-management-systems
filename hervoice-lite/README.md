# HerVoice Lite

**Simplified University Harassment Reporting and Case Management System**

An academic demonstration project built with React + Vite + JSON Server.

---

## Running the Application

You need **two terminals** open simultaneously.

**Terminal 1 — JSON Server (API):**
```bash
npm run server
```
Starts the REST API at http://localhost:3001

**Terminal 2 — React Frontend:**
```bash
npm run dev
```
Opens the app at http://localhost:5173

---

## Demo Accounts

All accounts use the password: **`demo123`**

| Role              | Email                    | Dashboard                        |
|-------------------|--------------------------|----------------------------------|
| Reporter          | reporter@demo.com        | /reporter/dashboard              |
| Gender Affairs    | gender@demo.com          | /gender-affairs/dashboard        |
| Investigator      | investigator@demo.com    | /investigator/dashboard          |
| President         | president@demo.com       | /president/dashboard             |

New Reporter accounts can be created via the Registration page.

---

## Workflow

1. **Reporter** submits a complaint → status: `SUBMITTED`
2. **Gender Affairs** opens complaint, sets it Under Review → `UNDER REVIEW`
3. **Gender Affairs** assigns an investigator → `ASSIGNED TO INVESTIGATOR`
4. **Investigator** opens complaint, begins investigation → `INVESTIGATION IN PROGRESS`
5. **Investigator** submits findings and recommendation → `REPORT SUBMITTED`
6. **Gender Affairs** forwards report to President → `AWAITING PRESIDENTIAL APPROVAL`
7. **President** reviews report and approves recommendation → `RECOMMENDATION APPROVED`

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router 6, Axios, Lucide React
- **Backend:** JSON Server 0.17 (REST API from db.json)
- **Storage:** db.json (persistent across browser refreshes)

---

## Project Structure

```
hervoice-lite/
├── src/
│   ├── components/        # Shared UI components
│   ├── context/           # AuthContext (session management)
│   ├── layouts/           # DashboardLayout with sidebar
│   ├── pages/
│   │   ├── public/        # AwarenessPage, LoginPage, RegisterPage
│   │   ├── reporter/      # Dashboard, Submit, MyComplaints, Details
│   │   ├── gender-affairs/# Dashboard, ComplaintReview, InvestigationReports
│   │   ├── investigator/  # Dashboard, AssignedComplaint
│   │   └── president/     # Dashboard, ReportReview
│   ├── services/          # Axios API layer (api.js)
│   ├── styles/            # global.css, variables.css
│   └── utils/             # helpers.js, storage.js
├── db.json                # JSON Server data store
└── package.json
```

---

## Build

```bash
npm run build
```

Output goes to `dist/`.

---

## Notes

- This is a fictional academic demonstration. No real personal information should be entered.
- JSON Server is not a production authentication system. Passwords are stored in plain text in db.json for demo purposes only.
- The application runs entirely on one laptop and requires no internet connection after initial setup.
