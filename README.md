# rsvp
RSVP for our birthday party

Website for RSVP-ing to a birthday party. Will display details of the event + allow responding. Responses will be saved to a google sheet.

Simple stack on frontend and backend.

React frontend, vite, tailwind css, react router
NodeJS/Express backend

Details needed to RSVP include number of expected guests, including number of adults and number of children. For each added child also collect their ages.
For all guests, collect their names and gender.
Guests get a link with a slug. We can search guests on their details like email or phone number so that we don't duplicate guest entries.

---

## Setup Instructions

### 1. Google Sheets Setup
1. Create a new Google Sheet.
2. At the bottom, you need exactly 3 tabs named exactly as follows:

   **Tab 1: Event Details**
   - Columns: `Key`, `Value`
   - Example row: `Date`, `October 31st`

   **Tab 2: Invites**
   - Columns: `Slug`, `Email`, `Phone`, `Max Guests Allowed`
   - Example row: `john-doe`, `john@example.com`, `555-1234`, `4`

   **Tab 3: RSVPs**
   - Columns: `Slug`, `Main Guest Name`, `Main Guest Gender`, `Email`, `Phone`, `Number of Adults`, `Number of Children`, `Additional Guest Details`
   - (This tab will be populated automatically by the app, just create the headers).

3. Create a Google Cloud Project, enable the **Google Sheets API**, and create a **Service Account**. Generate a JSON key for the service account.
4. **Share your Google Sheet** with the Service Account email address (give it Editor access).
5. Extract the Sheet ID from your Google Sheet URL (it's the long string of characters between `/d/` and `/edit`).

### 2. Backend Setup
1. Navigate to the `backend/` directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file in the `backend/` directory with the following variables from your Service Account JSON and Sheet ID:
   ```env
   PORT=3001
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account-email@gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour...Key...Here\n-----END PRIVATE KEY-----\n"
   GOOGLE_SHEET_ID=your_sheet_id_here
   ```
   *(Note: Make sure your `GOOGLE_PRIVATE_KEY` has actual `\n` characters in it, or is enclosed in quotes so it parses correctly).*
4. Start the server: `npm run dev` (for development) or `npm start` (for production).

### 3. Frontend Setup
1. Navigate to the `frontend/` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Visit `http://localhost:5173` in your browser.
