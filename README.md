# School Management API

A RESTful API built with **Node.js**, **Express.js**, and **MySQL** for managing school data, including proximity-based sorting using the Haversine formula.

---

## Project Structure

```
Node JS Assignment/
├──config/
│    ├──db.js                           # MySQL connection pool and table Creation
│──controllers/
│    ├──schoolController.js             # Business logic for schoo l APIs
├──middleware/
│   ├──schoolController.js             # Business logic for schoo l APIs
├──routes/
│   ├──schoolController.js             # Express router
├──models/
│   ├──schema.sql                      # MySQL schema setup
├── SchoolManagement.postman_collection.json
├── server.js                          # App entry point
├── .env                               # Local environment variables (git-ignored)
├── .env.example                       # Template for environment variables
└── package.json
```

---

## Prerequisites

- Node.js v18+
- MySQL 8+ 
- for hosting used https://www.freesqldatabase.com/ 

---

## Setup

### 1. Clone & install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your MySQL credentials:

```bash
cp .env.example .env
```

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=school_management
PORT=3000
DB_PORT=port_number
```

### 3. Set up the database

Run the provided SQL schema in your MySQL client:

```bash
mysql -u root -p < schema.sql
```

### 4. Start the server

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

---

## API Reference

### Health Check

```
GET /
```

**Response:**
```json
{ "status": "ok", "message": "School Management API is running." }
```

---

### Add School

```
POST /addSchool
Content-Type: application/json
```

**Request Body:**

| Field       | Type   | Required | Description                          |
|-------------|--------|----------|--------------------------------------|
| `name`      | string | ✅       | School name (non-empty)              |
| `address`   | string | ✅       | Full address (non-empty)             |
| `latitude`  | float  | ✅       | Latitude between -90 and 90          |
| `longitude` | float  | ✅       | Longitude between -180 and 180       |

**Example Request:**
```json
{
  "name": "Greenwood High School",
  "address": "123 Elm Street, Springfield, IL 62701",
  "latitude": 39.7817,
  "longitude": -89.6501
}
```

**Success Response (201):**
```json
{
  "message": "School added successfully.",
  "schoolId": 1
}
```

**Error Response (400):**
```json
{ "error": "name is required and must be a non-empty string." }
```

---

### List Schools (sorted by proximity)

```
GET /listSchools?latitude=<float>&longitude=<float>
```

**Query Parameters:**

| Parameter   | Type  | Required | Description                          |
|-------------|-------|----------|--------------------------------------|
| `latitude`  | float | ✅       | User's latitude between -90 and 90   |
| `longitude` | float | ✅       | User's longitude between -180 and 180|

**Example Request:**
```
GET /listSchools?latitude=40.7128&longitude=-74.0060
```

**Success Response (200):**
```json
{
  "userLocation": { "latitude": 40.7128, "longitude": -74.006 },
  "total": 2,
  "schools": [
    {
      "id": 2,
      "name": "Riverside Academy",
      "address": "456 Oak Avenue, Chicago, IL 60601",
      "latitude": 41.8781,
      "longitude": -87.6298,
      "distance_km": 1149.64
    },
    {
      "id": 1,
      "name": "Greenwood High School",
      "address": "123 Elm Street, Springfield, IL 62701",
      "latitude": 39.7817,
      "longitude": -89.6501,
      "distance_km": 1347.72
    }
  ]
}
```

---

## Postman Collection

Import `SchoolManagement.postman_collection.json` into Postman.

The collection includes:
- Health Check
- Add School (with example bodies and error responses)
- List Schools (with proximity sorting and validation examples)

Set the `baseUrl` collection variable to your server URL (default: `http://localhost:3000`).

---

## Distance Calculation

Schools are sorted using the **Haversine formula**, which calculates the great-circle distance between two points on Earth given their latitude and longitude. Distances are returned in kilometres.
