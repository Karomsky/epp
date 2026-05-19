# EPP Project

## Overview
This is a lightweight, monolithic web application built to manage and track Places, Events, Persons, and their Attendance. The project uses a vanilla HTML/CSS/JS frontend served by a local Node.js/Express backend, with data persistence handled by an SQLite database.

## Technology Stack & Architecture
*   **Backend:** Node.js server using **Express.js** (`server.js`). It serves both the REST API endpoints and the static frontend files.
*   **Database:** A local **SQLite** database (`database.sqlite`) managing the application's relational data.
*   **Frontend:** A vanilla web application consisting of plain **HTML, CSS (`styles.css`), and JavaScript**. It is straightforward and avoids complex build steps or frameworks.

## Data Models (SQLite Tables)
*   **Places (`places`):** Tracks location details like `venue`, `lat/lon`, `address` components, and associated photos.
*   **Events (`events`):** Tracks `startTime`, `activities`, `topic`, `notes`, and links to a specific `place` (foreign key).
*   **Persons (`persons`):** Tracks individual members, their `cfo`, `groupId`, `status`, and `photoId`.
*   **Attendance (`attendance`):** A junction table that maps a `personId` to an event `sessionId` to log historical presence.

## Project Structure
The frontend and backend reside in the same root directory. 

### Key Files & Pages:
*   `server.js`: The main Express server application and API router.
*   `database.sqlite`: The local SQLite database file.
*   `styles.css`: The global stylesheet.
*   `updateNav.js`: A utility script used to keep the navigation menu consistent across all screens.

### Frontend Views:
*   **Events:** `index.html` (main dashboard/list), `event-form.html` (creation/editing), and `event-details.html`.
*   **Persons:** `person.html` (list), `person-form.html`, `person-details.html`, and `person-attendance.html` for tracking history.
*   **Places:** `place.html` (list), `place-form.html`, and `place-details.html`.
*   **Misc:** `doktrina.html` (doctrinal notes or resources).

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation & Running
1. Open a terminal in the project root directory.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. Open your browser and navigate to `http://localhost:3000` to view the application.
