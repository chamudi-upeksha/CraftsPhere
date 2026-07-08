# CraftSphere - Online Handcraft Marketplace

CraftSphere is a complete full-stack web application designed for Sri Lankan artisans to showcase and sell their handcrafts. It features a modern, earthy aesthetic using a React.js frontend and a robust Laravel backend.

## Tech Stack
- **Frontend**: React.js 18+, Vite, React Router v6, Axios, Tailwind CSS (Earthy Theme).
- **Backend**: Laravel 10+, PHP 8.x, MySQL 8.x, Laravel Sanctum for JWT Auth.
- **Roles Supported**: Buyer, Seller, Admin.

## Features
- **Public & Buyer:** Browse products, view artisan details, search/filter, compare products, manage cart, place orders, chat with AI assistant.
- **Seller:** Dashboard to track sales/orders, add/edit/delete products, manage stock, and update order statuses.
- **Admin:** Complete platform overview, manage users (ban/role update), moderate products and categories, and view all system orders.

## Getting Started

### 1. Database Setup (XAMPP)
1. Start Apache and MySQL in XAMPP.
2. Open phpMyAdmin (`http://localhost/phpmyadmin`).
3. Create a new database named `craftsphere`.

### 2. Backend (Laravel) Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies (if not done): `composer install`
3. Copy `.env.example` to `.env` and set database credentials:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=craftsphere
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Generate app key: `php artisan key:generate`
5. Run migrations and seed the database: `php artisan migrate --seed`
   - *This will create default Admin, Seller, and Buyer accounts, plus sample categories and products.*
6. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   *The API will be available at `http://localhost:8000/api`*

### 3. Frontend (React) Setup
1. Navigate to the `frontend` directory: `cd frontend`
2. Install Node dependencies (if you haven't yet, run `npm install` on your host machine).
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The app will be available at `http://localhost:5173`*

## Test Credentials
The database seeder (`DatabaseSeeder.php`) generates the following test accounts:
- **Admin**: admin@craftsphere.com / password
- **Seller**: seller@craftsphere.com / password
- **Buyer**: buyer@craftsphere.com / password

Enjoy exploring CraftSphere!
