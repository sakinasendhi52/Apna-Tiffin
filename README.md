<div align="center">

# 🍱 APNA-TIFFIN

### Homemade Food Ordering & Tiffin Subscription Platform

**A full-stack food ordering and tiffin subscription platform connecting customers with homemade food providers. Browse homemade meals, discover providers, place food orders, subscribe to meal plans, track orders, and manage food businesses through dedicated customer, provider, and admin dashboards.**

</div>

---

## 📑 Table of Contents

- [Project Description](#-project-description)
- [How This Project is Made](#-how-this-project-is-made)
- [Features](#-features)
- [Technologies Used](#-technologies-used)
- [User Roles](#-user-roles)
- [How It Works](#-how-it-works)
- [Authentication and Authorization](#-authentication-and-authorization)
- [Customer Module](#-customer-module)
- [Provider Module](#-provider-module)
- [Admin Module](#-admin-module)
- [Food Management](#-food-management)
- [Order Management](#-order-management)
- [Subscription Management](#-subscription-management)
- [Complaint Management](#-complaint-management)
- [Notification System](#-notification-system)
- [CRUD Operations](#-crud-operations)
- [Project Flow](#-project-flow)
- [Project Structure](#-project-structure)
- [Dashboard Overview](#-dashboard-overview)
- [UI Design](#-ui-design)
- [Database Models](#-database-models)
- [Installation and Setup](#-installation-and-setup)
- [Environment Variables](#-environment-variables)
- [Sample Data](#-sample-data)
- [Screenshots](#-screenshots)
- [Demo](#-demo)
- [Author](#-author)

---

## 📌 Project Description

APNA-TIFFIN is a full-stack homemade food ordering and subscription management platform developed to connect customers with local homemade food providers.

The platform allows customers to discover homemade food, explore different food categories, browse providers, add food items to their cart, place orders, manage delivery addresses, save favourite food items, and subscribe to daily, weekly, or monthly tiffin plans.

The application provides three dedicated user roles:

- **Customer:** Can browse food, place orders, manage subscriptions, track deliveries, and submit complaints.
- **Provider:** Can manage food items, create subscription plans, process orders, and manage subscription requests.
- **Admin:** Can manage users, verify providers, moderate food items, manage categories, monitor orders, handle subscriptions, and resolve complaints.

The frontend is developed using **React and Tailwind CSS**, while the backend uses **Node.js and Express.js**. **MongoDB with Mongoose** is used for database management.

The application also includes authentication, email verification, OTP functionality, image uploading, role-based access control, and a notification system.

APNA-TIFFIN aims to provide a convenient digital platform for customers who prefer fresh homemade meals and for local food providers who want to manage their tiffin businesses online.

---

## 🚀 How This Project is Made

APNA-TIFFIN follows a full-stack MERN-style architecture.

### 🧱 Frontend Architecture

The frontend is developed using React with reusable components, layouts, pages, services, and utility files.

### Main Components

**Common Components**

- `Navbar.jsx` – Main application navigation.
- `Footer.jsx` – Application footer.
- `ComplaintsPage.jsx` – Complaint-related interface.
- `NotificationBell.jsx` – Displays notifications and unread counts.

**Customer Components**

- `AddressCard.jsx` – Displays saved customer addresses.
- `CustomerProfilePage.jsx` – Customer profile interface.
- `DashboardStatCard.jsx` – Displays dashboard statistics.
- `FoodCard.jsx` – Displays individual food items.
- `ManageAddressesPage.jsx` – Manages saved addresses.
- `OrderTrackingTimeline.jsx` – Displays order progress.

**Provider Components**

- `ProviderNavbar.jsx` – Provider navigation.

**Admin Components**

- `AdminSidebar.jsx` – Admin dashboard sidebar navigation.

### Main Layouts

- `AdminLayout.jsx`
- `CustomerLayout.jsx`
- `ProviderLayout.jsx`

Layouts provide separate dashboard structures for the three user roles.

### 🖥️ Backend Architecture

The backend follows a structured MVC-style architecture.

**Controllers** handle application logic and database operations.

**Models** define MongoDB schemas using Mongoose.

**Routes** define API endpoints and connect requests to controllers.

**Middleware** handles authentication, validation, and file uploads.

**Services** manage reusable operations such as email delivery, OTP, Cloudinary integration, and food image handling.

---

## ✨ Features

### General Features

- Full-stack homemade food ordering platform.
- Responsive user interface.
- Role-based authentication.
- Customer, provider, and admin dashboards.
- User registration and login.
- Email verification.
- OTP functionality.
- Forgot password functionality.
- Profile management.
- Address management.
- Food category management.
- Food item management.
- Food image uploading.
- Provider discovery.
- Food browsing.
- Shopping cart.
- Online subscription management.
- Order tracking.
- Favourite food items.
- Complaint management.
- Real-time-style notification updates through periodic polling.
- Unread notification counter.
- Mark notifications as read.
- Mark all notifications as read.
- Provider verification management.
- Food moderation.
- Admin management dashboard.

---

## 🔧 Technologies Used

### Frontend

- React
- JavaScript ES6+
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- JavaScript ES Modules
- REST API
- Mongoose

### Database

- MongoDB
- MongoDB Atlas

### Authentication and Security

- JSON Web Token (JWT)
- bcryptjs
- Express Validator
- Authentication Middleware
- Role-Based Authorization

### Image Management

- Cloudinary
- Multer
- Image Upload Middleware

### Email and OTP Services

- Nodemailer
- OTP Service
- Email Service

### Development Tools

- Vite
- npm
- Git
- GitHub
- Visual Studio Code
- Postman

---

## 👥 User Roles

APNA-TIFFIN provides three types of user accounts.

### 1. Customer

Customers can:

- Register and log in.
- Verify their email.
- Browse homemade food.
- Explore food categories.
- Discover food providers.
- View food item details.
- Add food items to their cart.
- Place orders.
- Manage delivery addresses.
- Track orders.
- Add food items to favourites.
- Browse subscription plans.
- Subscribe to meal plans.
- View subscription details.
- Submit complaints.
- Receive notifications.

### 2. Provider

Providers can:

- Register and create a business profile.
- Submit verification details.
- Manage their provider profile.
- Add food items.
- Edit food items.
- Manage available food items.
- Upload food images.
- Create subscription plans.
- Edit subscription plans.
- View incoming orders.
- Manage order requests.
- Update order status.
- View subscription requests.
- Manage subscription requests.
- Receive notifications.

### 3. Admin

Administrators can:

- Access the admin dashboard.
- View application statistics.
- Manage users.
- Manage providers.
- Verify provider accounts.
- Approve or reject provider verification requests.
- Manage food categories.
- Moderate food items.
- Manage orders.
- Manage subscriptions.
- Manage subscription requests.
- View and handle complaints.
- Monitor the platform.

---

## 🔄 How It Works

### 🏠 Home Page

The Home page acts as the main landing page of APNA-TIFFIN.

It introduces the platform and helps customers discover homemade food and available providers.

Users can navigate through the application to explore food, providers, and subscription options.

### 🔐 Authentication

Users can create accounts and log in based on their assigned roles.

The authentication module includes:

- Registration
- Login
- Email verification
- OTP verification
- Forgot password
- Password management

After successful authentication, users access the appropriate dashboard based on their role.

---

## 👤 Customer Module

The customer module provides all the functionality required for ordering homemade food and managing tiffin subscriptions.

### Customer Dashboard

The Customer Dashboard provides an overview of the customer's activities.

Customers can access their food orders, subscriptions, profile, addresses, and other account features.

### Browse Food

The food browsing functionality allows customers to:

- View available food items.
- Explore food categories.
- View food descriptions and prices.
- Check food details.
- Discover homemade food options.

### Discover Providers

Customers can discover available food providers and explore their business profiles.

Provider details help customers understand available food specialties and meal options.

### Food Details

The Food Details page displays information about a selected food item.

Customers can explore the food before adding it to their cart.

### Shopping Cart

The cart module allows customers to manage selected food items before checkout.

Customers can review their cart and proceed with the ordering process.

### Checkout

The checkout module handles the customer order process.

Customers can review their order details and delivery information before placing an order.

### Manage Addresses

Customers can manage multiple delivery addresses.

Address management includes:

- Adding addresses.
- Updating addresses.
- Managing saved addresses.
- Selecting delivery addresses.

### My Orders

Customers can view their previous and current orders.

The order tracking functionality provides information about the progress of an order.

### My Subscriptions

Customers can browse subscription plans and manage their meal subscriptions.

They can:

- Browse available plans.
- View plan details.
- Subscribe to meal plans.
- View subscription details.
- Manage existing subscriptions.
- Track subscription delivery information.

### My Favourites

Customers can save their favourite food items for easier access.

---

## 🏪 Provider Module

The provider module allows homemade food businesses to manage their food items, orders, and subscriptions.

### Provider Dashboard

The Provider Dashboard provides an overview of the provider's business activities.

### Provider Profile

Providers can manage their business information, including:

- Business name.
- Business description.
- Food specialties.
- Experience.
- Food type.
- Business location.
- Delivery availability.
- Pickup availability.

### Food Item Management

Providers can manage their food listings.

Functionalities include:

- Add food items.
- Edit food items.
- Upload food images.
- Manage food information.
- Maintain food availability.

### Subscription Plan Management

Providers can create and manage their own tiffin subscription plans.

Plan information includes:

- Plan name.
- Plan description.
- Subscription type.
- Meal type.
- Food type.
- Duration.
- Price.
- Available days.
- Delivery options.
- Pickup options.
- Maximum subscribers.

### Order Management

Providers can view incoming customer orders and manage the order process.

They can accept or reject orders and update order statuses.

### Subscription Requests

Providers can view customer subscription requests and manage their subscription-related activities.

---

## 🛠️ Admin Module

The admin module provides centralized management of the entire APNA-TIFFIN platform.

### Admin Dashboard

The dashboard displays important application information and provides access to different administrative modules.

### User Management

Administrators can manage customer and provider accounts.

### Provider Verification

Administrators can review provider verification requests.

The verification module supports provider verification statuses:

- Not Submitted
- Pending
- Approved
- Rejected

### Food Category Management

Administrators can manage food categories available on the platform.

They can manage category information and category availability.

### Food Moderation

Administrators can review and moderate food items submitted by providers.

### Order Management

Administrators can view and manage platform orders.

### Subscription Management

Administrators can monitor subscriptions and subscription-related activities.

### Complaint Management

Administrators can view customer and provider complaints and update complaint statuses.

---

## 🍛 Food Management

APNA-TIFFIN provides food category and food item management functionality.

### Food Categories

Categories help customers discover food according to their preferences.

Examples include:

- Gujarati Food
- Punjabi Food
- South Indian
- North Indian
- Jain Food
- Healthy Meals
- Vegan Food
- Non-Veg Food
- Breakfast
- Lunch
- Dinner
- Snacks
- Chinese Food
- Desserts
- Daily Tiffin

### Food Items

Food items are managed by providers and can be moderated by administrators.

Food management includes:

- Food name.
- Food description.
- Food price.
- Food category.
- Food type.
- Food image.
- Availability information.

---

## 📦 Order Management

The order management module handles the food ordering process between customers and providers.

### Order Process

1. Customer browses available food items.
2. Customer selects food items.
3. Selected items are added to the cart.
4. Customer proceeds to checkout.
5. Customer places the order.
6. Provider receives the order notification.
7. Provider accepts or rejects the order.
8. Customer receives an order decision notification.
9. Provider updates the order status.
10. Customer can track the order.

### Order Tracking

Customers can view order progress through the order tracking interface.

Order-related notifications help customers stay informed about changes.

---

## 📅 Subscription Management

Subscription management is one of the major features of APNA-TIFFIN.

It allows customers to subscribe to homemade meals for different durations.

### Subscription Types

- Daily Subscription
- Weekly Subscription
- Monthly Subscription
- Custom Subscription

### Meal Types

- Breakfast
- Lunch
- Dinner
- Snacks
- All Meals

### Food Types

- Vegetarian
- Non-Vegetarian
- Vegan
- Jain

### Subscription Features

- Browse subscription plans.
- View subscription details.
- Create subscription requests.
- Provider subscription management.
- Admin subscription management.
- Subscription status management.
- Pause subscription.
- Resume subscription.
- Cancel subscription.
- Skip subscription meals.
- Update subscription delivery status.

The subscription system allows providers to create flexible meal plans and customers to select plans according to their requirements.

---

## 📩 Complaint Management

APNA-TIFFIN includes a complaint management system to handle customer and provider concerns.

Users can submit complaints related to their platform activities.

### Complaint Features

- Submit complaints.
- View submitted complaints.
- View complaint details.
- Track complaint status.
- Admin complaint management.
- Update complaint status.
- Notification when a complaint is submitted.
- Notification when a complaint is updated.

This module helps maintain communication between customers, providers, and administrators.

---

## 🔔 Notification System

APNA-TIFFIN includes a notification system for customers, providers, and administrators.

The notification bell is integrated into all three dashboards.

### Notification Features

- Display notifications.
- Show unread notification count.
- View notification messages.
- Mark individual notifications as read.
- Mark all notifications as read.
- Automatically refresh notifications periodically.
- Navigate to related pages using notification links.

### Notification Types

- Order Notifications
- Subscription Notifications
- Complaint Notifications
- Verification Notifications
- Payment Notifications
- System Notifications
- General Notifications

### Notification Flow

Examples:

1. Customer places an order → Provider receives a notification.
2. Provider accepts or rejects an order → Customer receives a notification.
3. Provider updates order status → Customer receives a notification.
4. Customer submits a complaint → Admin receives a notification.
5. Admin updates a complaint → Customer or provider receives a notification.
6. Customer creates a subscription request → Provider and admin receive notifications.
7. Customer pauses or cancels a subscription → Provider receives a notification.

---

## 🔄 CRUD Operations

The application demonstrates CRUD operations across different modules.

| Operation | Purpose |
|---|---|
| Create | Register users, add food items, create categories and subscription plans |
| Read | Retrieve users, food items, providers, orders and subscriptions |
| Update | Edit profiles, update food items, change order statuses and manage subscriptions |
| Delete | Remove or delete supported application records |

Axios is used to communicate with the backend REST APIs.

---

## 📂 Project Flow

```text
                         APNA-TIFFIN
                              |
              +---------------+---------------+
              |               |               |
           Customer         Provider          Admin
              |               |               |
       +------+------+   +----+------+   +----+------+
       |      |      |   |           |   |           |
      Food  Orders  Subs Food      Orders Users    Manage
      Browse       Plans Manage   Manage  Manage  Categories
       |      |      |   |           |   |           |
       |   Checkout  |   |       Subscriptions      |
       |      |      |   |           |          Provider
       |   Tracking  |   |       Notifications   Verification
       |             |   |                       |
       +-------------+---+-----------------------+
                              |
                        Notifications
                              |
                         MongoDB Atlas
```

---

## 🛣️ Application Pages

The following pages are organized according to the actual frontend folder structure.

### Authentication Pages

- `LoginPage.jsx`
- `RegisterPage.jsx`
- `ForgotPasswordPage.jsx`
- `VerifyEmailPage.jsx`

### Customer Pages

- `HomePage.jsx`
- `CustomerDashboardPage.jsx`
- `BrowseFoodPage.jsx`
- `FoodDetailsPage.jsx`
- `DiscoverProvidersPage.jsx`
- `ProviderDetailsPage.jsx`
- `CartPage.jsx`
- `CartCheckoutPage.jsx`
- `CheckoutPage.jsx`
- `OrderConfirmationPage.jsx`
- `MyOrdersPage.jsx`
- `ManageAddressesPage.jsx`
- `MyFavoritesPage.jsx`
- `BrowseSubscriptionPlansPage.jsx`
- `SubscriptionPlanDetailsPage.jsx`
- `SubscriptionCheckoutPage.jsx`
- `SubscriptionConfirmationPage.jsx`
- `MySubscriptionsPage.jsx`
- `MySubscriptionDetailsPage.jsx`
- `CustomerProfilePage.jsx`

### Provider Pages

- `ProviderDashboardPage.jsx`
- `ProviderProfilePage.jsx`
- `ProviderFoodItemsPage.jsx`
- `AddFoodItemPage.jsx`
- `EditFoodItemPage.jsx`
- `ProviderOrdersPage.jsx`
- `ProviderSubscriptionPlansPage.jsx`
- `CreateSubscriptionPlanPage.jsx`
- `EditSubscriptionPlanPage.jsx`
- `ProviderSubscriptionRequestsPage.jsx`

### Admin Pages

- `AdminDashboardPage.jsx`
- `AdminUsersPage.jsx`
- `AdminVerificationsPage.jsx`
- `AdminCategoriesPage.jsx`
- `AdminCategoryManagementPage.jsx`
- `AdminFoodModerationPage.jsx`
- `AdminOrdersPage.jsx`
- `AdminSubscriptionsPage.jsx`
- `AdminComplaintsPage.jsx`

---

## 📁 Project Structure

```text
APNA-TIFFIN/
│
├── client/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   └── AdminSidebar.jsx
│   │   │   │
│   │   │   ├── common/
│   │   │   │   ├── ComplaintsPage.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── NotificationBell.jsx
│   │   │   │
│   │   │   ├── customer/
│   │   │   │   ├── AddressCard.jsx
│   │   │   │   ├── CustomerProfilePage.jsx
│   │   │   │   ├── DashboardStatCard.jsx
│   │   │   │   ├── FoodCard.jsx
│   │   │   │   ├── ManageAddressesPage.jsx
│   │   │   │   └── OrderTrackingTimeline.jsx
│   │   │   │
│   │   │   ├── provider/
│   │   │   │   └── ProviderNavbar.jsx
│   │   │   │
│   │   │   └── layouts/
│   │   │       ├── AdminLayout.jsx
│   │   │       ├── CustomerLayout.jsx
│   │   │       └── ProviderLayout.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminCategoriesPage.jsx
│   │   │   │   ├── AdminCategoryManagementPage.jsx
│   │   │   │   ├── AdminComplaintsPage.jsx
│   │   │   │   ├── AdminDashboardPage.jsx
│   │   │   │   ├── AdminFoodModerationPage.jsx
│   │   │   │   ├── AdminOrdersPage.jsx
│   │   │   │   ├── AdminSubscriptionsPage.jsx
│   │   │   │   ├── AdminUsersPage.jsx
│   │   │   │   └── AdminVerificationsPage.jsx
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── ForgotPasswordPage.jsx
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── RegisterPage.jsx
│   │   │   │   └── VerifyEmailPage.jsx
│   │   │   │
│   │   │   ├── customer/
│   │   │   │   ├── BrowseFoodPage.jsx
│   │   │   │   ├── BrowseSubscriptionPlansPage.jsx
│   │   │   │   ├── CartCheckoutPage.jsx
│   │   │   │   ├── CartPage.jsx
│   │   │   │   ├── CheckoutPage.jsx
│   │   │   │   ├── CustomerDashboardPage.jsx
│   │   │   │   ├── CustomerProfilePage.jsx
│   │   │   │   ├── DiscoverProvidersPage.jsx
│   │   │   │   ├── FoodDetailsPage.jsx
│   │   │   │   ├── HomePage.jsx
│   │   │   │   ├── ManageAddressesPage.jsx
│   │   │   │   ├── MyFavoritesPage.jsx
│   │   │   │   ├── MyOrdersPage.jsx
│   │   │   │   ├── MySubscriptionDetailsPage.jsx
│   │   │   │   ├── MySubscriptionsPage.jsx
│   │   │   │   ├── OrderConfirmationPage.jsx
│   │   │   │   ├── ProviderDetailsPage.jsx
│   │   │   │   ├── SubscriptionCheckoutPage.jsx
│   │   │   │   ├── SubscriptionConfirmationPage.jsx
│   │   │   │   └── SubscriptionPlanDetailsPage.jsx
│   │   │   │
│   │   │   └── provider/
│   │   │       ├── AddFoodItemPage.jsx
│   │   │       ├── CreateSubscriptionPlanPage.jsx
│   │   │       ├── EditFoodItemPage.jsx
│   │   │       ├── EditSubscriptionPlanPage.jsx
│   │   │       ├── ProviderDashboardPage.jsx
│   │   │       ├── ProviderFoodItemsPage.jsx
│   │   │       ├── ProviderOrdersPage.jsx
│   │   │       ├── ProviderProfilePage.jsx
│   │   │       ├── ProviderSubscriptionPlansPage.jsx
│   │   │       └── ProviderSubscriptionRequestsPage.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── utils/
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   │
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── addressController.js
│   │   ├── adminComplaintController.js
│   │   ├── adminController.js
│   │   ├── adminDashboardController.js
│   │   ├── adminFoodItemController.js
│   │   ├── adminOrderController.js
│   │   ├── adminSubscriptionController.js
│   │   ├── adminUserController.js
│   │   ├── adminVerificationController.js
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── complaintController.js
│   │   ├── favoriteController.js
│   │   ├── foodCategoryController.js
│   │   ├── foodItemController.js
│   │   ├── notificationController.js
│   │   ├── orderController.js
│   │   ├── providerController.js
│   │   ├── providerDashboardController.js
│   │   ├── providerFoodController.js
│   │   ├── providerManagementController.js
│   │   ├── providerSubscriptionPlanController.js
│   │   ├── publicFoodController.js
│   │   ├── publicSubscriptionPlanController.js
│   │   ├── subscriptionController.js
│   │   ├── subscriptionPlanController.js
│   │   ├── userController.js
│   │   └── verificationController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── authValidation.js
│   │   ├── foodImageUploadMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Complaint.js
│   │   ├── Favorite.js
│   │   ├── FoodCategory.js
│   │   ├── FoodItem.js
│   │   ├── Notification.js
│   │   ├── Order.js
│   │   ├── OTP.js
│   │   ├── ProviderProfile.js
│   │   ├── Subscription.js
│   │   ├── SubscriptionPlan.js
│   │   ├── User.js
│   │   └── Verification.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── complaintRoutes.js
│   │   ├── favoriteRoutes.js
│   │   ├── foodRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── publicFoodRoutes.js
│   │   ├── publicSubscriptionPlanRoutes.js
│   │   ├── subscriptionRoutes.js
│   │   ├── userRouter.js
│   │   └── verificationRoutes.js
│   │
│   ├── scripts/
│   │   ├── createAdmin.js
│   │   ├── migrateFoodItemModeration.js
│   │   ├── testEmail.js
│   │   ├── testOTP.js
│   │   └── testUser.js
│   │
│   ├── services/
│   │   ├── cloudinaryService.js
│   │   ├── emailService.js
│   │   ├── foodImageService.js
│   │   └── otpService.js
│   │
│   ├── utils/
│   │   └── notificationService.js
│   │
│   ├── .env
│   ├── package.json
│   ├── seedData.js
│   └── server.js
│
└── README.md
```

---

## 📊 Dashboard Overview

APNA-TIFFIN provides three separate dashboards.

### Customer Dashboard

Customers can access:

- Food browsing.
- Provider discovery.
- Cart and checkout.
- Order management.
- Subscription management.
- Favourite food items.
- Address management.
- Notifications.
- Profile management.

### Provider Dashboard

Providers can access:

- Business profile.
- Food item management.
- Subscription plan management.
- Order management.
- Subscription requests.
- Notifications.

### Admin Dashboard

Administrators can access:

- User management.
- Provider verification.
- Food category management.
- Food moderation.
- Order management.
- Subscription management.
- Complaint management.
- Dashboard statistics.
- Notifications.

---

## 🎨 UI Design

The application uses a responsive interface designed to provide a convenient experience across different devices.

### Design Highlights

- Responsive layouts.
- Reusable React components.
- Separate dashboard layouts.
- Organized navigation.
- Food cards.
- Dashboard statistics.
- Interactive buttons.
- Notification dropdown.
- Form-based data management.
- Consistent application styling.
- Tailwind CSS utility classes.
- Lucide icons.

The interface is designed to make food browsing, ordering, subscription management, and business administration straightforward.

---

## 🗄️ Database Models

MongoDB is used to store application data.

Mongoose schemas define the structure and relationships between collections.

| Model | Purpose |
|---|---|
| User | Stores customer, provider, and admin accounts |
| ProviderProfile | Stores provider business information |
| FoodCategory | Stores food categories |
| FoodItem | Stores food item information |
| Cart | Stores customer cart information |
| Order | Stores customer orders |
| SubscriptionPlan | Stores provider subscription plans |
| Subscription | Stores customer subscription records |
| Complaint | Stores customer and provider complaints |
| Favorite | Stores customer favourite food items |
| Notification | Stores user notifications |
| OTP | Stores OTP-related information |
| Verification | Stores provider verification information |

---

## 💻 Installation and Setup

Follow these steps to run APNA-TIFFIN locally.

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Atlas account or MongoDB database
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd APNA-TIFFIN
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files in the client and server folders.

Configure your MongoDB connection, authentication, email, Cloudinary, and frontend API settings according to the variables used by your application.

### 5. Start the Backend

Inside the server folder:

```bash
npm run dev
```

### 6. Start the Frontend

Inside the client folder:

```bash
npm run dev
```

### 7. Open the Application

Open the local URL displayed by Vite in your browser.

The frontend and backend should both be running for the application to work correctly.

---

## 🔐 Environment Variables

The backend requires environment configuration for database connectivity and external services.

Example configuration:

### Server `.env`

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
```

### Client `.env`

```env
VITE_API_URL=your_backend_api_url
```

**Note:** These are example variable names. Match them with the exact variable names referenced in your existing configuration files before running the application.

Never upload real credentials, database passwords, API secrets, or private environment files to GitHub.

---

## 🌱 Sample Data

APNA-TIFFIN includes a database seed script to populate the application with sample records.

File:

`server/seedData.js`

The script inserts sample:

- Customer accounts.
- Provider accounts.
- Provider profiles.
- Food categories.
- Subscription plans.

### Sample Database Records

| Data | Records Added |
|---|---:|
| Customers | 20 |
| Providers | 10 |
| Provider Profiles | 10 |
| Food Categories | 10 |
| Subscription Plans | 80 |

### Run Seed Script

```bash
cd server
npm run seed
```

### Demo Login Credentials

All sample accounts created by the seed script use the same demo password:

```text
Apna@12345
```

Example customer:

```text
Email: customer01@apnatiffin.com
Password: Apna@12345
```

Example provider:

```text
Email: provider01@apnatiffin.com
Password: Apna@12345
```

An existing administrator account is required for the seed script to create food categories.

**Note:** These are demonstration accounts and should not be used for real customer data.

---

## 📸 Screenshots

Add your actual application screenshots in this section.

Suggested screenshots:

### Home Page

<!-- Add Home Page screenshot here -->

### Customer Dashboard

<!-- Add Customer Dashboard screenshot here -->

### Food Browsing Page

<!-- Add Food Browsing screenshot here -->

### Food Details Page

<!-- Add Food Details screenshot here -->

### Provider Dashboard

<!-- Add Provider Dashboard screenshot here -->

### Provider Food Management

<!-- Add Provider Food Management screenshot here -->

### Subscription Plans

<!-- Add Subscription Plans screenshot here -->

### Admin Dashboard

<!-- Add Admin Dashboard screenshot here -->

### Admin Provider Verification

<!-- Add Provider Verification screenshot here -->

### Admin Food Category Management

<!-- Add Category Management screenshot here -->

### Notification System

<!-- Add Notification screenshot here -->

---

## 🎬 Demo

| Resource | Link |
|---|---|
| 🌐 Live Website | Add your deployed website URL |
| 💻 GitHub Repository | Add your GitHub repository URL |
| 🎥 Project Demonstration | Add your project demonstration video |
| 📄 Project Documentation | Add your project report URL |

---

## 👩‍💻 Author

<div align="center">

**APNA-TIFFIN**

Homemade Food Ordering & Tiffin Subscription Platform

Developed as a Full Stack Web Development Project.

⭐ Thank you for visiting this repository!

</div>
