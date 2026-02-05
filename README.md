# DocMgr - Professional Document Management System

DocMgr is a robust, web-based document management solution designed to help individuals and organizations organize, secure, and access their digital files efficiently. Built with a modern React frontend and a reliable PHP/MySQL backend, it offers a seamless user experience with a sleek **Indigo & Slate** design theme.

![DocMgr Dashboard](https://via.placeholder.com/800x400?text=DocMgr+Dashboard+Preview)

## ✨ Features

*   **Secure Authentication**: User registration and login system with email verification support.
*   **Intuitive Dashboard**: A clean, responsive card-based layout with glass-morphic elements.
*   **Smart Search & Filtering**: 
    *   Instantly filter documents by Name or Description.
    *   **Keyword Filtering**: Filter by specific tags/keywords assigned during upload.
*   **Document Management**: 
    *   **Upload & Scan**: Upload files or capture physical documents directly using your device's camera.
    *   **Tagging**: Add keywords (e.g., "tax, 2024, finance") for easy retrieval.
    *   **Categorization**: Auto-categorization by file type (PDF, Images, Archives).
*   **Advanced User Profiles**: 
    *   **Profile Photo**: Upload and update your profile picture with real-time preview.
    *   **Structured Address**: Select Province, City, and Barangay from dropdowns.
    *   **Professional Info**: Detailed employment tracking including Nature of Work, Company Name, and Tenure.
*   **Responsive Design**: Fully optimized for desktops, tablets, and mobile devices using a modern `Inter` font system.

---

## 🛠️ Tech Stack

### Frontend (Client-Side)
*   **React (v19)**: A powerful JavaScript library for building user interfaces with a component-based architecture.
*   **TypeScript**: Adds static typing to JavaScript, enhancing code quality and developer productivity.
*   **Vite**: A next-generation frontend tool providing a blazing fast development server and optimized builds.
*   **React Bootstrap**: Combines the popular Bootstrap CSS framework with React components for responsive, professional UI elements.
*   **React Router DOM**: Handles client-side routing, enabling navigation between pages (Dashboard, Profile, Login) without page reloads.

### Backend (Server-Side)
*   **PHP**: The core server-side scripting language processing API requests, handling business logic, and communicating with the database.
*   **MySQL**: A relational database management system storing user data, profiles, and document metadata securely.
*   **Apache**: The web server software (via XAMPP) that hosts the PHP application and serves the API.

---

## 📖 User Manual

### 1. Getting Started
*   **Register**: Click "Sign Up" on the login screen. Enter your email and password.
*   **Login**: Use your credentials to access the secure dashboard.

### 2. Dashboard
*   **Viewing Files**: Your documents are displayed as cards with visual badges for keywords.
*   **Searching**: Use the search bar at the top to find specific documents by name, content, or tag.
*   **Status**: Check the "Public" or "Private" badge to see file visibility.

### 3. Uploading Documents
*   Click the **"Upload New"** button on the top right.
*   **Mode Selection**: Toggle between "Upload File" and "Scan Document".
*   **Metadata**: Enter document name, description, and **keywords** (comma-separated).
*   **Scan**: If scanning, use the camera interface to capture the image.
*   Click **Upload Document**.

### 4. Managing Profile
*   Navigate to the **Profile** tab via the top navigation bar.
*   **Photo**: Click the camera icon overlay on your avatar to upload a new photo.
*   **Address**: Select your Province, City/Town, and Barangay from the lists.
*   **Employment**: Update your Nature of Work and Company Details (if employed) to keep your professional record current.

---

## 💻 Local Installation Guide

### Prerequisites
*   **XAMPP** (or any PHP/MySQL stack) installed.
*   **Node.js** (v18 or higher) installed.

### Step 1: Backend Setup
1.  Start **Apache** and **MySQL** in XAMPP Control Panel.
2.  Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
3.  Create a new database named `docmgr_db`.
4.  Import the database schema:
    *   Go to the **Import** tab.
    *   Select the file `api/database.sql`.
    *   Click **Go**.
5.  Ensure the `api` folder is accessible at `http://localhost/docmgr/api`. (This repository should be cloned into `htdocs/docmgr`).
    *   *Note: Ensure `uploads/` folder exists and is writable.*

### Step 2: Frontend Setup
1.  Open a terminal and navigate to the web folder:
    ```bash
    cd docmgr-web
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open your browser to the URL shown (usually `http://localhost:5173`).

---

## ☁️ Installation Guide (cPanel)

### Step 1: Prepare the Build (On Local Machine)
Since standard cPanel hosting often lacks terminal access, you must **build the app on your computer** before uploading.

1.  Open `docmgr-web/src/config.ts` and update the `API_URL` to your production domain:
    ```ts
    // Example
    export const API_URL = "https://yourdomain.com/docmgr/api"; 
    ```
2.  Run the build command:
    ```bash
    npm run build
    ```
    This will create a `dist` folder.

### Step 2: Upload Files
1.  **Backend**: Upload the contents of the `api` folder to `public_html/docmgr/api`.
    *   Create `uploads/` directory inside `api` and set permissions to 755 or 777.
2.  **Frontend**: Upload the contents of the `docmgr-web/dist` folder to `public_html/docmgr` (or valid subfolder).
3.  **Database**:
    *   Create a MySQL Database and User in cPanel.
    *   Import `api/database.sql`.
    *   Update `api/config.php` with the new DB credentials.

### Step 3: Configure Redirects (Important)
Since React is a Single Page Application (SPA), you need to tell the server to redirect all requests to `index.html`.
Create a `.htaccess` file in the frontend folder:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /docmgr/index.html [L]
</IfModule>
```
*(Adjust the path `/docmgr/index.html` based on where you uploaded the frontend).*
