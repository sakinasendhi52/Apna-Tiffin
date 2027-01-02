# 🍱 APNA-TIFFIN – Online Tiffin Service Management System

APNA-TIFFIN is a full-stack web application designed to simplify and manage online tiffin services. It connects customers with tiffin providers through a centralized platform where customers can browse food items, order meals, subscribe to meal plans, and manage their accounts.

The application provides separate dashboards for Customers, Providers, and Administrators, making food management, order processing, subscription handling, and platform administration easier and more organized.

---

## 🚀 Project Overview

APNA-TIFFIN is developed using the MERN stack and provides a complete online tiffin service management experience.

### Main User Roles

- **Customer:** Browse food items, place orders, manage subscriptions, and submit complaints.
- **Provider:** Manage food items, handle customer orders, manage subscription plans, and respond to complaints.
- **Admin:** Manage users, verify providers, moderate food items, and oversee orders and subscriptions.

---

## ✨ Features

### 👤 Customer Module

- Customer registration and login.
- Browse available food items.
- View food details.
- Search and explore food items.
- Add food items to cart.
- Manage cart items.
- Place food orders.
- View order history.
- Manage subscriptions.
- View subscription details.
- Manage delivery addresses.
- Add and manage favourite food items.
- Update customer profile.
- Submit complaints and support requests.
- View notifications.

### 🏪 Provider Module

- Provider registration and login.
- Provider dashboard.
- Manage food items.
- Add new food items.
- Update food item details.
- Delete food items.
- Hide and show food item availability.
- Upload food item images.
- View food moderation status.
- Manage customer orders.
- Manage subscription plans.
- Handle subscription requests.
- Manage provider profile.
- Submit and manage complaints.
- View notifications.

### 🛡️ Admin Module

- Admin dashboard.
- Manage customers and providers.
- Verify provider accounts.
- Manage food categories.
- Review and moderate food items.
- Manage orders.
- Manage subscriptions.
- Monitor platform activities.
- View notifications.

### 🔔 Notification System

- Notifications for relevant orders, complaints, and subscriptions.
- Notification bell integrated into user dashboards.
- Display unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Periodically check for updated notifications.

---

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router
- Lucide React Icons

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman

---

## 🏗️ Application Architecture

APNA-TIFFIN follows a client-server architecture.

```text
             APNA-TIFFIN
                  |
        ---------------------
        |                   |
      CLIENT              SERVER
        |                   |
      React             Node.js
        |               Express.js
        |                   |
      Axios              REST APIs
        |                   |
        -----------  --------
                    |
                 MongoDB
```

The React frontend communicates with the Express backend through REST APIs. MongoDB stores application data, which is managed using Mongoose.

---

## 📸 Application Screenshots

The following screenshots demonstrate the application's user interface and functionality.

### 🔐 Authentication

**Login Page**

![Login Page](client/public/screenshots/login.jpeg)

**Registration Page**

![Registration Page](client/public/screenshots/register.jpeg)

---

### 👤 Customer Dashboard and Features

**Home Page**

![Customer Home Page](client/public/screenshots/customer/home.jpeg)

**Customer Dashboard**

![Customer Dashboard](client/public/screenshots/customer/customer-dashboard.jpeg)

**Browse Food**

![Browse Food](client/public/screenshots/customer/browse-food.jpeg)

**Food Details**

![Food Details](client/public/screenshots/customer/food-details.jpeg)

**Subscription Plans**

![Subscription Plans](client/public/screenshots/customer/subscription-plans.jpeg)

**Shopping Cart**

![Shopping Cart](client/public/screenshots/customer/cart.jpeg)

**My Orders**

![My Orders](client/public/screenshots/customer/my-orders.jpeg)

**My Subscriptions**

![My Subscriptions](client/public/screenshots/customer/my-subscriptions.jpeg)

**Manage Addresses**

![Manage Addresses](client/public/screenshots/customer/manage-addresses.jpeg)

**My Profile**

![My Profile](client/public/screenshots/customer/my-profile.jpeg)

**My Favourite Food Items**

![My Favourite](client/public/screenshots/customer/my-favourite.jpeg)

**Help and Complaints**

![Help and Complaint](client/public/screenshots/customer/help-and-complaint.jpeg)

---

### 🏪 Provider Dashboard and Features

**Provider Dashboard**

![Provider Dashboard](client/public/screenshots/provider/provider-dashboard.jpeg)

**Manage Food Items**

![Provider Food Items](client/public/screenshots/provider/provider-food-items.jpeg)

**Manage Orders**

![Provider Orders](client/public/screenshots/provider/provider-orders.jpeg)

**Provider Profile**

![Provider Profile](client/public/screenshots/provider/provider-profile.jpeg)

**Subscription Plans**

![Provider Subscription Plans](client/public/screenshots/provider/provider-subscription-plans.jpeg)

**Subscription Requests**

![Provider Subscription Requests](client/public/screenshots/provider/provider-subscription-request.jpeg)

**Help and Complaints**

![Provider Help and Complaint](client/public/screenshots/provider/provider-help-and-complaint.jpeg)

---

### 🛡️ Admin Dashboard and Features

**Admin Dashboard**

![Admin Dashboard](client/public/screenshots/admin/admin-dashboard.jpeg)

**User Management**

![User Management](client/public/screenshots/admin/user-management.jpeg)

**Provider Verification**

![Provider Verification](client/public/screenshots/admin/provider-verification.jpeg)

**Food Categories**

![Food Categories](client/public/screenshots/admin/food-categories.jpeg)

**Food Moderation**

![Food Moderation](client/public/screenshots/admin/food-moderation.jpeg)

**Order Management**

![Order Management](client/public/screenshots/admin/order-management.jpeg)

**Subscription Management**

![Subscription Management](client/public/screenshots/admin/subscription-management.jpeg)

---

## 📂 Project Structure

```text
APNA-TIFFIN/
│
├── client/
│   ├── public/
│   │   └── screenshots/
│   │       ├── admin/
│   │       ├── customer/
│   │       ├── provider/
│   │       ├── login.jpeg
│   │       └── register.jpeg
│   │
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── context/
│       ├── assets/
│       └── ...
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   └── ...
│
└── README.md
```

---

## 🗄️ Database Models

The application uses MongoDB to store and manage data.

The main database collections include:

- Users
- Provider Profiles
- Food Categories
- Food Items
- Orders
- Subscriptions
- Subscription Plans
- Complaints
- Notifications
- Addresses and other related application data

---

## ⚙️ Installation and Setup

Follow these steps to run APNA-TIFFIN locally.

### 1. Clone the Repository

```bash
git clone https://github.com/sakinasendhi52/Apna-Tiffin.git
```

### 2. Navigate to the Project

```bash
cd Apna-Tiffin
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

Add the environment variables required by your backend configuration, including your MongoDB connection string and authentication secret.

### 5. Start the Backend

```bash
npm run dev
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 7. Configure Frontend Environment Variables

Create the frontend environment file if required by your project configuration and set the backend API URL.

### 8. Start the Frontend

```bash
npm run dev
```

The frontend and backend should now be running locally.

**Note:** The commands and environment variable names should match the scripts and configuration in your `client/package.json` and `server/package.json`.

---

## 🔄 Application Workflow

1. Customers register or log in to the application.
2. Customers browse available food items and subscription plans.
3. Customers add food items to their cart and place orders.
4. Customers can manage their subscriptions, addresses, and profile.
5. Providers manage their food items, orders, and subscription plans.
6. Administrators verify providers and manage platform activities.
7. Notifications help users stay informed about relevant activities.

---

## 📊 Sample Database Data

The project includes sample data for development and demonstration purposes.

| Collection / Data | Sample Count |
|---|---:|
| Customers | 20 |
| Providers | 10 |
| Provider Profiles | 10 |
| Food Categories | 10 |
| Subscription Plans | 80 |

---

## 🔑 Demo Credentials

Sample login credentials for demonstration:

| Role | Email | Password |
|---|---|---|
| Customer | customer01@apnatiffin.com | Apna@12345 |
| Provider | provider01@apnatiffin.com | Apna@12345 |

Admin access depends on the admin account configured in the database.

---

## 🎯 Project Objectives

- Develop a centralized online tiffin service platform.
- Simplify food ordering and subscription management.
- Provide separate interfaces for customers, providers, and administrators.
- Improve food and order management.
- Make provider verification and food moderation easier.
- Provide an organized complaint and notification system.

---

## 🔮 Future Enhancements

- Online payment gateway integration.
- Live order tracking.
- Improved analytics and reporting.
- Email and SMS notifications.
- Customer reviews and ratings.
- Enhanced search and filtering.
- Mobile application support.

---

## 📌 Project Information

**Project Name:** APNA-TIFFIN  
**Project Type:** Full Stack Web Application  
**Technology Stack:** MERN Stack  
**Frontend:** React.js  
**Backend:** Node.js and Express.js  
**Database:** MongoDB  

---

## 🔗 Project Links

**GitHub Repository:**  
https://github.com/sakinasendhi52/Apna-Tiffin

**Live Website:**  
Not available yet.

**Project Demonstration Video:**  
[Apna Tiffin Demonstration](https://drive.google.com/file/d/1-TdV3AsJIFLF5IMcuVouiFeqMlQ-mcMA/view?usp=sharing)

**Project Explanation Video:**  
[Apna Tiffin Explanation](https://drive.google.com/file/d/1Ob1hWeEx4somUyqaHW5R_YXrsZzF8Lxp/view?usp=sharing)

---

## 👩‍💻 Author

Developed as a full-stack web development project.

**APNA-TIFFIN – Making Tiffin Services Simple and Accessible!** 🍱
