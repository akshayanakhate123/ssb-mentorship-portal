# SSB Mentorship Booking Portal

A fully functional mentorship booking platform built for Scaler School of Business (SSB), enabling students to discover mentors, book sessions, join meetings, and submit feedback.

**Live Application:** [SSB Mentorship Booking Portal](https://script.google.com/a/macros/ssb.scaler.com/s/AKfycbxnVzE4-vHeeFHmkBygMgpjY1VMtWbOW0y1i05wJXyG2uirN-zTPYzOTVLQMug-Vw1VvQ/exec)

---

## Features

### Student Portal
- Browse and search mentor profiles (photo, role, organization, experience, skills, LinkedIn)
- Book mentorship sessions by selecting a mentor, date, and available time slot
- Receive booking confirmation via email and Google Calendar invite
- Join sessions via auto-generated Google Meet link
- View upcoming and completed sessions with tab filters and count badges
- Submit session feedback with star ratings (enforced before next booking)
- Dashboard with stat cards (Total, Upcoming, Completed, Pending Feedback)
- Help & Support page with how-it-works guide and FAQ

### Mentor Portal
- View all sessions assigned to you
- Submit feedback and ratings for completed sessions
- Receive booking notification emails
- Receive delayed feedback request emails (1 hour after session ends)

### Booking Validations (3-Layer Conflict Prevention)
- Duplicate check: same student + same mentor + same time
- Overlap check: same student + any mentor + same time
- Mentor availability check: any student + same mentor + same time

### Notifications
- Student confirmation email (HTML formatted)
- Mentor notification email (HTML formatted)
- Admin notification email for every booking
- Delayed mentor feedback request (time-based trigger, 1 hour after session ends)

### Additional
- Global session numbering (MSN 1, MSN 2, ...)
- Recording auto-population via Google Drive search (hourly trigger)
- Mobile-responsive design with collapsible sidebar
- Dark green custom design system (DM Sans + Fraunces fonts)

---

## Architecture Overview

### System Architecture

```
+--------------------------+
|     User's Browser       |
|  (HTML + CSS + Vanilla JS)|
+-----------+--------------+
            |
            | google.script.run (RPC)
            v
+-----------+--------------+
|   Google Apps Script      |
|   (Code.gs - Backend)    |
+-----------+--------------+
            |
    +-------+--------+--------+--------+
    |                |        |        |
    v                v        v        v
+--------+   +----------+ +------+ +-------+
| Google |   | Google   | | Gmail| | Google|
| Sheets |   | Calendar | |      | | Drive |
| (DB)   |   | Adv. API | |      | |       |
+--------+   +----------+ +------+ +-------+
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend / Runtime | Google Apps Script |
| Database | Google Sheets (3 tabs) |
| Calendar + Meetings | Google Calendar Advanced API (v3), Google Meet |
| Email | Gmail (GmailApp.sendEmail with HTML templates) |
| Delayed Triggers | ScriptApp.newTrigger (time-based) + PropertiesService |
| Frontend | HTML5, CSS3 (custom design system), Vanilla JavaScript |
| Icons | Bootstrap Icons (CDN) |
| Fonts | Google Fonts (DM Sans + Fraunces) |
| Deployment | Google Apps Script Web App |

### Data Model (Google Sheets)

**Sheet 1: Mentor Details**

| Column | Field |
|--------|-------|
| A | ID (e.g., SSB2024M2) |
| B | Name |
| C | Email |
| D | LinkedIn |
| E | Portfolio Link |
| F | Years of Experience |
| G | University |
| H | Education Stream |
| I | Current Role |
| J | Current Organization |
| K | Previous Org & Role |
| L | Previous Companies |
| M | Previous Roles |
| N | Skills |
| O | Calendly Link |
| P | Photo Link |
| Q | Schedulista Link |

**Sheet 2: Student Data**

| Column | Field |
|--------|-------|
| A | Student Email |
| B | Full Name |
| C | Roll No |
| D | Batch |

**Sheet 3: Master Session Details**

| Column | Field |
|--------|-------|
| A | Student Email |
| B | Full Name |
| C | Roll No |
| D | Batch |
| E | Meet Link |
| F | Event ID |
| G | MSN Session (e.g., MSN 1) |
| H | Mentor Name |
| I | Date & Time |
| J | Recording URL |
| K | Student Feedback |
| L | Student Rating |
| M | Mentor Feedback |
| N | Mentor Rating |

### Authentication Flow

```
User opens web app URL
       |
       v
doGet() captures email via Session.getActiveUser()
       |
       v
getAuthenticatedUser() checks email against sheets
       |
       +---> Found in Student Data? --> Student Portal
       |
       +---> Found in Mentor Details? --> Mentor Portal
       |
       +---> Not found? --> Access Denied page
```

### Booking Flow

```
Student clicks "Book Session"
       |
       v
Check pending feedback (past sessions only)
       |
       +---> Has pending? --> Show feedback modal first
       |
       v
Select date --> Load available slots (weekday/weekend rules)
       |
       v
Select time slot --> Confirm booking
       |
       v
3-layer validation (duplicate, overlap, mentor availability)
       |
       v
Calendar.Events.insert() with conferenceDataVersion: 1
       |
       v
Write session row to Google Sheet
       |
       v
Send 3 emails (student, mentor, admin)
       |
       v
Schedule delayed mentor feedback trigger (2 hours after start)
```

---

## Setup Instructions

### Prerequisites
- Google account with access to Google Apps Script
- Google Workspace account (for Calendar Advanced Service)

### Step-by-Step Setup

1. **Create a Google Sheet** with three tabs named exactly:
   - `Mentor Details`
   - `Student Data`
   - `Master Session Details`

   Populate headers matching the data model above.

2. **Create a Google Apps Script project**
   - Go to [script.google.com](https://script.google.com)
   - Click "New project"
   - Create 4 files:
     - `Code.gs` (default file, rename)
     - `index.html` (File > New > HTML)
     - `styles.html` (File > New > HTML)
     - `javascript.html` (File > New > HTML)

3. **Paste the code** from this repository into each corresponding file.

4. **Update configuration** in `Code.gs`:
   - Set `SHEET_ID` to your Google Sheet's ID (from the URL)
   - Set `ADMIN_EMAIL` to your admin email address

5. **Enable Calendar Advanced Service**
   - In Apps Script editor, click "Services" (+ icon) in the left panel
   - Search for "Google Calendar API"
   - Click "Add"
   - Ensure the identifier is set to `Calendar`

6. **Deploy as Web App**
   - Click "Deploy" > "New deployment"
   - Select type: "Web app"
   - Execute as: "Me"
   - Who has access: "Anyone" (or "Anyone within [your org]")
   - Click "Deploy"
   - Copy the web app URL

7. **Add test data**
   - Add at least one mentor row in `Mentor Details`
   - Add student emails in `Student Data`
   - Ensure `shanmuga@ssb.scaler.com` is in `Student Data` for reviewer testing

8. **Test the application**
   - Open the deployed URL
   - Log in with a student email
   - Browse mentors, book a session, verify emails and calendar invite
   - Submit feedback after session time passes

### Optional: Set Up Recording Trigger
Run `setupRecordingTrigger()` once from the Apps Script editor to enable hourly recording auto-population from Google Drive.

---

## File Structure

```
ssb-mentorship-portal/
|-- Code.gs              # Backend: auth, CRUD, booking, emails, triggers
|-- index.html           # Frontend: HTML structure, all pages and modals
|-- styles.html          # CSS: custom design system, responsive styles
|-- javascript.html      # Client JS: navigation, API calls, rendering
|-- README.md            # This file
```

---

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Google Apps Script over React/Firebase | Zero infrastructure cost, native Google Workspace integration, single deployment |
| Google Sheets as database | Sufficient for expected scale (~100 students, ~10 mentors), easily auditable by admin |
| Calendar Advanced API over CalendarApp | CalendarApp.createEvent().getId() returns IDs with @google.com suffix incompatible with the Calendar API; Calendar.Events.insert() with conferenceDataVersion: 1 correctly generates Meet links |
| Formatted date strings in Sheets | Human-readable for admin inspection; parsed back to Date objects for comparisons |
| Delayed triggers via PropertiesService | Allows scheduling mentor feedback emails 1 hour after session ends without external cron |
| 3-layer booking validation | Prevents all possible conflicts: same booking, student time overlap, mentor double-booking |
| Feedback gating for past sessions only | Students can freely book while upcoming sessions exist; only completed sessions require feedback |
| Vanilla JS over React/Vue | Runs inside Apps Script's HTML service without build tools; keeps deployment simple |

---

## Time Slot Rules

| Day | Available Hours (IST) |
|-----|----------------------|
| Weekdays (Mon-Fri) | 5:00 PM - 9:00 PM |
| Weekends (Sat-Sun) | 3:00 PM - 8:00 PM |

Sessions are 60 minutes each and must start at the top of the hour.

---

## Contact

**Developer:** Akshaya Nakhate
**Email:** akshaya.25008@ssb.scaler.com
**Admin:** akshayanakhate123@gmail.com
