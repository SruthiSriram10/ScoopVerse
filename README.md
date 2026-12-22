# 🍦 ScoopVerse

<p align="center"> A Smart & Interactive Ice Cream Shopping Platform </b> </p>

<p align="center">   <b>Discover. Customize. Experience.</b> </p>

<p align="center">   A full-stack web application that transforms traditional ice cream shopping into a personalized and interactive digital experience. </p>

<p align="center">   <img src="[https://img.shields.io/badge/Status-Under%20Development-ff69b4?style=for-the-badge](https://img.shields.io/badge/Status-Under%20Development-ff69b4?style=for-the-badge)" />   <img src="[https://img.shields.io/badge/Frontend-React.js-61DAFB?style=for-the-badge&logo=react&logoColor=black](https://img.shields.io/badge/Frontend-React.js-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)" />   <img src="[https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" />   <img src="[https://img.shields.io/badge/Database-MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white](https://img.shields.io/badge/Database-MySQL-4479A1?style=for-the-badge\&logo=mysql\&logoColor=white)" /> </p>

---

## 📌 About the Project

**ScoopVerse** is a smart ice cream shop management and shopping platform designed to provide customers with an engaging, customizable, and convenient shopping experience.

Unlike traditional online ice cream stores, ScoopVerse introduces interactive features such as personalized ice cream creation, mystery flavour challenges, recipe management, and intelligent inventory monitoring.

The platform also provides administrative tools for managing products, customer orders, inventory, and business analytics.

## ✨ Key Features

### 🛍️ Customer Experience

- Browse and explore a variety of ice cream flavours.
- View product details and pricing.
- Create personalized ice cream combinations.
- Manage shopping cart and orders.
- Save favourite ice cream recipes.

### 🎨 ScoopLab – Custom Ice Cream Creator

- Select preferred ice cream flavours.
- Add toppings, sauces, and custom combinations.
- Calculate prices dynamically.
- Create and save personalized recipes.

### 🎁 MysteryScoop – Flavour Discovery

- Explore surprise ice cream flavours.
- Participate in flavour discovery challenges.
- Share ratings and reviews.
- Encourage customer engagement through rewards.

### 📦 ScoopCycle – Smart Inventory Management

- Monitor ingredient and product availability.
- Track stock levels and inventory usage.
- Identify low-stock items.
- Monitor sales and potential product waste.

### 📊 Business Analytics

- Visualize sales and revenue.
- Monitor order statistics.
- Analyze product performance.
- Support better inventory and business decisions.

### 🔐 Authentication & Administration

- Customer registration and login.
- Secure password handling.
- Role-based access management.
- Administrative dashboard for shop management.

## 🛠️ Technology Stack

| Category           | Technologies               |
| ------------------ | -------------------------- |
| Frontend           | React.js, Vite, JavaScript |
| UI Development     | HTML5, CSS3                |
| Backend            | Node.js, Express.js        |
| Database           | MySQL                      |
| Authentication     | JWT, bcrypt                |
| API Communication  | REST APIs, Axios           |
| Routing            | React Router               |
| Data Visualization | Recharts                   |
| Version Control    | Git, GitHub                |
| Development Tools  | Visual Studio Code         |

## 🏗️ Project Architecture

```text
ScoopVerse/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── server.js
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SruthiSriram10/ScoopVerse.git
```

### 2. Navigate to the Project

```bash
cd ScoopVerse
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend development server will start at the local URL displayed in your terminal.

### 4. Backend Setup

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder and configure your database connection and authentication secret.

Example:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=scoopverse
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 5. Database Setup

1. Open MySQL Workbench.
2. Create a database named `scoopverse`.
3. Import or execute the SQL script from the `database` folder when available.
4. Configure the backend database credentials in `.env`.

## 🎨 UI Design

ScoopVerse follows a **Pastel Dream** design concept, combining:

- Soft pastel pink.
- Warm cream backgrounds.
- Lavender accents.
- Modern typography.
- Responsive layouts.
- Interactive user interface elements.

The design aims to create a delightful and visually engaging shopping experience.

## 🔮 Future Enhancements

- AI-powered flavour recommendations.
- Personalized customer suggestions.
- Online payment integration.
- Live order tracking.
- Advanced sales forecasting.
- Improved inventory and waste prediction.
- Customer loyalty and reward system.

## 👩‍💻 Developer

**Sruthi Sriram**

M.Sc. Software Systems | Full Stack Developer

- GitHub: [@SruthiSriram10](https://github.com/SruthiSriram10)
- LinkedIn: [Sruthi Sriram](https://linkedin.com/in/sruthisriram2004)

---

<p align="center">
&#x20; <b>Made with ❤️, creativity, and a scoop of innovation! 🍦</b>
</p>
