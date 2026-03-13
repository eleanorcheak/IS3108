# CineVillage Cinema Admin Dashboard

## Author

**Name:** Eleanor Cheak  
**Student Number:** A0300307Y

---

A Node.js cinema administration dashboard built with Express, EJS, Bootstrap, and MongoDB.

This project allows staff to manage:

- halls
- movies
- screening schedules
- admin login sessions

It is designed as a simple server-rendered web app suitable for coursework and small team handoff.

## Tech Stack

- Node.js
- Express.js
- EJS
- MongoDB
- Bootstrap 5
- Multer (poster uploads)
- Express Session
- Bcrypt

## Features

### 1. Admin authentication

- Staff login page
- Session-based authentication
- Protected admin routes

### 2. Hall management

- Create, edit, preview, and delete halls
- Store hall name, rows, columns, and status
- Interactive seat layout editor
- Support for:
  - normal seats
  - wheelchair seats
  - inactive / removed seats
- Hall preview page with seating layout visualization

### 3. Movie management

- Create, edit, view, and delete movies
- Upload poster images
- Store genre, synopsis, cast, subtitles, language, and duration

### 4. Screening management

- Create, edit, view, and delete screenings
- Prevent overlapping screenings in the same hall
- Prevent screening creation in the past
- Dashboard and screening list views for schedule overview

### 5. Dashboard

- Total active movies
- Today's screening count
- Upcoming screenings summary

---

## Project Structure

```text
Assignment 1/
├── index.js
├── createAdmin.js
├── package.json
├── README.md
├── lib/
│   └── database.js
├── public/
│   └── css/
│       └── theme.css
├── uploads/
└── views/
    ├── dashboard.ejs
    ├── login.ejs
    ├── main.ejs
    ├── sidebar.ejs
    ├── halls/
    ├── movies/
    └── screenings/
```

---

## Database Details and Deployment Instructions

### Database Configuration

This project requires a local MongoDB instance. No external database service is needed.

- **Connection URI:** `mongodb://localhost:27017`
- **Database name:** `cinevillage`
- **Collections** (created automatically on first use):
  - `admins`
  - `halls`
  - `movies`
  - `screenings`

### Prerequisites

Make sure the following are installed:

- Node.js 18+
- npm
- MongoDB Community Server (running locally on the default port `27017`)

### Deployment Steps

1. **Start MongoDB** — ensure the MongoDB service is running on `localhost:27017`.

2. **Install dependencies** — from the project root:

   ```bash
   npm install
   ```

3. **Start the server:**

   ```bash
   npm run server
   ```

   This runs `nodemon index.js`. The app will be available at `http://localhost:3000`.

4. **Default admin account** — on first startup the app automatically creates a default admin if one does not already exist:

   ```text
   Username: admin
   Password: admin3108
   ```

5. **Poster uploads** — uploaded movie poster images are stored in the `uploads/` folder, which is served statically by Express. Ensure this folder exists (it is included in the project).

---

## Main Routes

### Public

- `/` - landing page
- `/login` - admin login

### Admin dashboard

- `/admin/dashboard`

### Hall management

- `/admin/halls`
- `/admin/halls/create`
- `/admin/halls/:id`
- `/admin/halls/:id/edit`
- `/admin/halls/:id/delete`

### Movie management

- `/admin/movies`
- `/admin/movies/create`
- `/admin/movies/:id`
- `/admin/movies/:id/edit`
- `/admin/movies/:id/delete`

### Screening management

- `/admin/screenings`
- `/admin/screenings/create`
- `/admin/screenings/:id`
- `/admin/screenings/:id/edit`
- `/admin/screenings/:id/delete`

---

## Hall Seat Model

Each hall stores a rectangular base layout using:

- `rows`
- `cols`

Additional seat arrays are used to customize the layout:

- `wheelchairSeats`: array of seat codes such as `A1`, `B3`
- `inactiveSeats`: array of seat codes removed from the active layout

This allows non-rectangular hall shapes while keeping the underlying hall dimensions simple.

---

## Extra Features

The following features go beyond the core assignment requirements:

### 1. Interactive Seat Layout Editor

When creating or editing a hall, staff can interactively click individual seats in the rendered grid to toggle their type:

- **Normal seat** — standard bookable seat
- **Wheelchair seat** — marked distinctly for accessibility
- **Inactive / removed seat** — excluded from the layout entirely

This allows non-rectangular hall shapes (e.g. a curved row or a blocked-off section) without needing to change the hall's row/column dimensions.

### 2. Hall Preview Page

Each hall has a dedicated preview page that visualises the full seating layout, showing normal, wheelchair, and inactive seats using colour-coded icons. Staff can review the exact layout before assigning screenings.

### 3. Movie Poster Uploads

When creating or editing a movie, staff can upload a poster image (handled by Multer). The poster is stored in the `uploads/` directory and displayed throughout the app on movie detail and screening pages.

### 4. Block Screenings for Halls Under Maintenance

If a hall's status is set to "Under Maintenance", the system prevents any new screenings from being created for that hall. Existing screenings are retained but clearly flagged.

### 5. Prevent Screenings in the Past

When creating a new screening, the system validates that the selected date and time is not in the past, preventing the scheduling of screenings that have already occurred.

### 6. Movie Deletion Guard

A movie cannot be deleted if it has any future screenings associated with it. Staff must remove or reassign those screenings first, preventing accidental data loss.

---

## Notes for Another Developer / Marker

- This project uses server-rendered EJS views rather than a frontend framework.
- Styling is handled with Bootstrap and a custom dark cinema theme in [public/css/theme.css](public/css/theme.css).
- MongoDB access is centralized in [lib/database.js](lib/database.js).
- Main route/controller logic is in [index.js](index.js).
- Poster uploads are handled with Multer.
- Authentication is session-based and intentionally simple for coursework use.

---

## Troubleshooting

### MongoDB connection error

Make sure MongoDB is running locally on port `27017`.

### Login does not work

Check that the `admins` collection exists and contains the default admin.

### Poster images not showing

Make sure uploaded files exist in the `uploads` folder.

### Port already in use

Change the port value in [index.js](index.js) if `3000` is occupied.

---

## Possible Improvements

Some possible next steps if this project is extended:

- stronger validation and error handling
- environment variable support for secrets and database URL
- better admin user management
- automated tests
- seat pricing / seat booking support
- image cleanup when posters are replaced or deleted

---

## Author Notes

This project is intended as a practical cinema admin dashboard for academic use. The codebase aims to stay readable, simple, and easy to demo or extend.
