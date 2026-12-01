import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guard/auth.guard';
import { guestGuard } from './core/auth/guard/guest.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  // ================= Protected Routes (تتطلب تسجيل دخول) =================
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile.component').then(
        (m) => m.ProfileComponent
      ),
    children: [
      { path: '', redirectTo: 'addresses', pathMatch: 'full' },
      {
        path: 'addresses',
        loadComponent: () =>
          import('./features/profile/components/my-addresses/my-addresses.component').then(
            (m) => m.MyAddressesComponent
          ),
        title: 'My Addresses | FreshCart',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/profile/components/settings/settings.component').then(
            (m) => m.SettingsComponent
          ),
        title: 'Account Settings | FreshCart',
      },
    ],
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/cart/cart.component').then((m) => m.CartComponent),
    title: 'FreshCart - Cart',
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/wishlist/wishlist.component').then((m) => m.WishlistComponent),
    title: 'FreshCart - Wishlist',
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
    title: 'FreshCart - Checkout',
  },
  {
    path: 'orders',
    redirectTo: 'allorders',
    pathMatch: 'full',
  },
  {
    path: 'allorders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/allorders/allorders.component').then((m) => m.AllordersComponent),
    title: 'FreshCart - MYOrders',
  },

  // ================= Guest Routes (للزوار غير المسجلين فقط) =================
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent),
    title: 'FreshCart - Login',
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/register/register.component').then((m) => m.RegisterComponent),
    title: 'FreshCart - Register',
  },
  {
    path: 'forget-pass',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/forget-pass/forget-pass.component').then(
        (m) => m.ForgetPassComponent
      ),
    title: 'FreshCart - Forget Password',
  },

  // ================= Public Routes =================
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'FreshCart - Home',
  },
  {
    path: 'products',
    loadComponent: () => import('./features/shop/shop.component').then((m) => m.ShopComponent),
    title: 'FreshCart - Shop',
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
    title: 'FreshCart - Categories',
  },
  {
    path: 'brands',
    loadComponent: () => import('./features/brands/brands.component').then((m) => m.BrandsComponent),
    title: 'FreshCart - Brands',
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./features/product-details/product-details.component').then(
        (m) => m.ProductDetailsComponent
      ),
    title: 'FreshCart - Product Details',
  },
  {
    path: 'categories/:id',
    loadComponent: () =>
      import('./features/categories/components/supcatoncat/supcatoncat.component').then(
        (m) => m.SupcatoncatComponent
      ),
    title: 'Subcategories | FreshCart',
  },
  {
    path: 'search',
    loadComponent: () =>
      import('./features/search-results/search-results.component').then(
        (m) => m.SearchResultsComponent
      ),
    title: 'Search Results | FreshCart',
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/contactus/contactus.component').then(
        (m) => m.ContactusComponent
      ),
    title: 'Contact Us | FreshCart',
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./features/privacy-policy/privacy-policy.component').then(
        (m) => m.PrivacyPolicyComponent
      ),
    title: 'Privacy Policy | FreshCart',
  },
  {
    path: 'terms',
    loadComponent: () =>
      import('./features/terms-of-service/terms-of-service.component').then(
        (m) => m.TermsOfServiceComponent
      ),
    title: 'Terms of Service | FreshCart',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
    title: 'Page Not Found | FreshCart',
  }
];
