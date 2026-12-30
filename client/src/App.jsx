import { BrowserRouter, Routes, Route } from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";
import ProviderLayout from "./layouts/ProviderLayout";
import ComplaintsPage from "./components/common/ComplaintsPage";

// Authentication Pages
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import LoginPage from "./pages/auth/LoginPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";

// Customer Pages
import HomePage from "./pages/customer/HomePage";
import BrowseFoodPage from "./pages/customer/BrowseFoodPage";
import FoodDetailsPage from "./pages/customer/FoodDetailsPage";
import CustomerProfilePage from "./pages/customer/CustomerProfilePage";
import ManageAddressesPage from "./pages/customer/ManageAddressesPage";
import CustomerDashboardPage from "./pages/customer/CustomerDashboardPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import OrderConfirmationPage from "./pages/customer/OrderConfirmationPage";
import MyOrdersPage from "./pages/customer/MyOrdersPage";
import DiscoverProvidersPage from "./pages/customer/DiscoverProvidersPage";
import MyFavoritesPage from "./pages/customer/MyFavoritesPage";
import BrowseSubscriptionPlansPage from "./pages/customer/BrowseSubscriptionPlansPage";
import SubscriptionPlanDetailsPage from "./pages/customer/SubscriptionPlanDetailsPage";
import SubscriptionCheckoutPage from "./pages/customer/SubscriptionCheckoutPage";
import SubscriptionConfirmationPage from "./pages/customer/SubscriptionConfirmationPage";
import MySubscriptionsPage from "./pages/customer/MySubscriptionsPage";
import MySubscriptionDetailsPage from "./pages/customer/MySubscriptionDetailsPage";
import CartPage from "./pages/customer/CartPage";
import CartCheckoutPage from "./pages/customer/CartCheckoutPage";
import ProviderDetailsPage from "./pages/customer/ProviderDetailsPage";

// Provider Pages
import ProviderDashboardPage from "./pages/provider/ProviderDashboardPage";
import ProviderProfilePage from "./pages/provider/ProviderProfilePage";
import ProviderSubscriptionPlansPage from "./pages/provider/ProviderSubscriptionPlansPage";
import CreateSubscriptionPlanPage from "./pages/provider/CreateSubscriptionPlanPage";
import EditSubscriptionPlanPage from "./pages/provider/EditSubscriptionPlanPage";
import ProviderSubscriptionRequestsPage from "./pages/provider/ProviderSubscriptionRequestsPage";
import ProviderFoodItemsPage from "./pages/provider/ProviderFoodItemsPage";
import AddFoodItemPage from "./pages/provider/AddFoodItemPage";
import EditFoodItemPage from "./pages/provider/EditFoodItemPage";
import ProviderOrdersPage from "./pages/provider/ProviderOrdersPage";

// Admin Pages
import AdminLayout from "./layouts/AdminLayout";
import AdminFoodModerationPage from "./pages/admin/AdminFoodModerationPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminSubscriptionsPage from "./pages/admin/AdminSubscriptionsPage";
import AdminComplaintsPage from "./pages/admin/AdminComplaintsPage";
import AdminVerificationsPage from "./pages/admin/AdminVerificationsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Layout and Pages */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse-food" element={<BrowseFoodPage />} />

          <Route path="/cart" element={<CartPage />} />
          <Route path="/cart/checkout" element={<CartCheckoutPage />} />

          <Route
            path="/food/:foodItemId"
            element={<FoodDetailsPage />}
          />

          <Route path="/profile" element={<CustomerProfilePage />} />

          <Route
            path="/profile/addresses"
            element={<ManageAddressesPage />}
          />

          <Route
            path="/customer/dashboard"
            element={<CustomerDashboardPage />}
          />

          <Route
            path="/checkout/:foodItemId"
            element={<CheckoutPage />}
          />

          <Route
            path="/orders/:orderId"
            element={<OrderConfirmationPage />}
          />

          <Route path="/my-orders" element={<MyOrdersPage />} />

          <Route
            path="/discover-providers"
            element={<DiscoverProvidersPage />}
          />

          <Route path="/favorites" element={<MyFavoritesPage />} />

          <Route
            path="/subscription-plans"
            element={<BrowseSubscriptionPlansPage />}
          />

          <Route
            path="/subscription-plans/:planId"
            element={<SubscriptionPlanDetailsPage />}
          />

          <Route
            path="/subscription-checkout/:planId"
            element={<SubscriptionCheckoutPage />}
          />

          <Route
            path="/subscription-confirmation/:subscriptionId"
            element={<SubscriptionConfirmationPage />}
          />

          <Route
            path="/my-subscriptions"
            element={<MySubscriptionsPage />}
          />

          <Route
            path="/my-subscriptions/:subscriptionId"
            element={<MySubscriptionDetailsPage />}
          />

          <Route path="complaints" element={<ComplaintsPage />} />
        </Route>

        {/* Authentication Routes */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/providers/:providerId"
          element={<ProviderDetailsPage />}
        />

        {/* Provider Layout and Pages */}
        <Route path="/provider" element={<ProviderLayout />}>
          <Route
            path="dashboard"
            element={<ProviderDashboardPage />}
          />

          <Route
            path="profile"
            element={<ProviderProfilePage />}
          />

          <Route
            path="subscription-plans"
            element={<ProviderSubscriptionPlansPage />}
          />

          <Route
            path="subscription-plans/new"
            element={<CreateSubscriptionPlanPage />}
          />

          <Route
            path="subscription-plans/:planId/edit"
            element={<EditSubscriptionPlanPage />}
          />

          <Route
            path="subscription-requests"
            element={<ProviderSubscriptionRequestsPage />}
          />

          <Route
            path="food-items"
            element={<ProviderFoodItemsPage />}
          />

          <Route
            path="food-items/new"
            element={<AddFoodItemPage />}
          />

          <Route
            path="food-items/:foodItemId/edit"
            element={<EditFoodItemPage />}
          />

          {/* Food Orders and Subscription Deliveries */}
          <Route
            path="orders"
            element={<ProviderOrdersPage />}
          />

          <Route path="complaints" element={<ComplaintsPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route
            path="dashboard"
            element={<AdminDashboardPage />}
          />

          <Route
            path="food-items"
            element={<AdminFoodModerationPage />}
          />

          <Route path="users" element={<AdminUsersPage />} />

          <Route path="categories" element={<AdminCategoriesPage />} />

          <Route path="orders" element={<AdminOrdersPage />} />

          <Route
            path="subscriptions"
            element={<AdminSubscriptionsPage />}
          />

          <Route
            path="complaints"
            element={<AdminComplaintsPage />}
          />

          <Route
            path="verifications"
            element={<AdminVerificationsPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;