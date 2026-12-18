
# AGRITECH – Empowering Farmers Through Digital Technology

## Project Overview

AGRITECH is a web-based agricultural platform developed using the MERN stack. It provides a centralized system that connects farmers, customers, agricultural businesses, landowners, and administrators.

The platform simplifies agricultural activities through digital solutions for managing agricultural products, purchasing farm produce, leasing agricultural land, and accessing farming-related information.

## Key Features

- **Farmer Management:** Manage farmer profiles, add agricultural products, upload images, set prices and quantities, and manage customer orders.
- **Customer Marketplace:** Browse products, search and filter items, add products to the cart, and place orders.
- **Agricultural Business Accounts:** Separate role-based accounts for shops, juice businesses, and goshala.
- **Land Management:** Allow landowners to list agricultural properties with location, soil type, water availability, acreage, rental price, and images. Farmers can submit lease requests.
- **Agricultural Information Hub:** Access crop guides, weather information, market prices, farming tips, agricultural inputs, and government schemes.
- **Expert Queries and Complaints:** Submit agricultural-related questions and complaints.
- **Admin Dashboard:** Manage users, products, land listings, orders, agricultural information, queries, and complaints.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| File Uploads | Multer |

## Project Structure

```text
AGRITECH/
│
├── client/
│   └── vite-project/
│       └── Frontend application
│
├── server/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── uploads/
│   └── scripts/
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Setup Backend

```bash
cd AGRITECH/server
npm install
```

Create a `.env` file inside the server folder and configure:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/agritech
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open a new terminal:

```bash
cd AGRITECH/client/vite-project
npm install
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:5001
- Backend Health Check: http://localhost:5001/api/health

Ensure MongoDB is running before starting the backend.

## Project Objective

To develop a centralized digital platform that simplifies agricultural product management, connects farmers and customers, supports agricultural land leasing, and provides access to farming-related information.

## Conclusion

AGRITECH brings essential agricultural services into a single digital platform. It provides an organized way for agricultural stakeholders to manage products, orders, land listings, and farming information through technology.
