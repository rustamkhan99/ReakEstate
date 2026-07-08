<?php
use App\core\Router;
use App\controllers\AuthController;
use App\controllers\UserController;
use App\controllers\CompanyController;
use App\controllers\ProjectController;
use App\controllers\CustomerController;
use App\controllers\BookingController;
use App\controllers\DocumentController;
use App\controllers\PaymentController;
use App\controllers\ReportController;

$router = new Router();

// Auth
$router->post('/api/auth/login',    fn() => (new AuthController($pdo))->login());
$router->post('/api/auth/register', fn() => (new AuthController($pdo))->register());
$router->post('/api/auth/logout',   fn() => (new AuthController($pdo))->logout());

// Company Settings
$router->get('/api/settings/company',  fn() => (new CompanyController($pdo))->get());
$router->post('/api/settings/company', fn() => (new CompanyController($pdo))->save());

// Users
$router->get('/api/users',         fn() => (new UserController($pdo))->index());
$router->post('/api/users',        fn() => (new UserController($pdo))->create());
$router->put('/api/users/{id}',    fn(string $id) => (new UserController($pdo))->update($id));
$router->delete('/api/users/{id}', fn(string $id) => (new UserController($pdo))->delete($id));

// Projects
$router->get('/api/projects',        fn() => (new ProjectController($pdo))->index());
$router->post('/api/projects',       fn() => (new ProjectController($pdo))->create());
$router->get('/api/projects/{id}',   fn(string $id) => (new ProjectController($pdo))->show($id));
$router->put('/api/projects/{id}',   fn(string $id) => (new ProjectController($pdo))->update($id));

// Blocks
$router->get('/api/projects/{id}/blocks',    fn(string $id) => (new ProjectController($pdo))->getBlocks($id));
$router->post('/api/projects/{id}/blocks',   fn(string $id) => (new ProjectController($pdo))->createBlock($id));
$router->put('/api/blocks/{id}',             fn(string $id) => (new ProjectController($pdo))->updateBlock($id));
$router->delete('/api/blocks/{id}',          fn(string $id) => (new ProjectController($pdo))->deleteBlock($id));

// Plots
$router->get('/api/blocks/{id}/plots',     fn(string $id) => (new ProjectController($pdo))->getPlotsByBlock($id));
$router->get('/api/projects/{id}/plots',   fn(string $id) => (new ProjectController($pdo))->getPlotsByProject($id));
$router->post('/api/plots',               fn() => (new ProjectController($pdo))->createPlot());
$router->post('/api/plots/bulk',          fn() => (new ProjectController($pdo))->createBulkPlots());
$router->put('/api/plots/{id}',            fn(string $id) => (new ProjectController($pdo))->updatePlot($id));

// Customers
$router->get('/api/customers',        fn() => (new CustomerController($pdo))->index());
$router->post('/api/customers',       fn() => (new CustomerController($pdo))->create());
$router->get('/api/customers/{id}',   fn(string $id) => (new CustomerController($pdo))->show($id));
$router->put('/api/customers/{id}',   fn(string $id) => (new CustomerController($pdo))->update($id));

// Bookings
$router->get('/api/bookings',                fn() => (new BookingController($pdo))->index());
$router->post('/api/bookings',               fn() => (new BookingController($pdo))->create());
$router->get('/api/bookings/{id}',           fn(string $id) => (new BookingController($pdo))->show($id));
$router->put('/api/bookings/{id}',           fn(string $id) => (new BookingController($pdo))->update($id));
$router->get('/api/bookings/{id}/installments', fn(string $id) => (new BookingController($pdo))->getInstallments($id));

// Documents
$router->post('/api/bookings/{id}/temporary-file',          fn(string $id) => (new DocumentController($pdo))->issueTempFile($id));
$router->get('/api/bookings/{id}/temporary-file/download',  fn(string $id) => (new DocumentController($pdo))->downloadTempFile($id));
$router->post('/api/bookings/{id}/builder-file',            fn(string $id) => (new DocumentController($pdo))->issueBuilderFile($id));
$router->get('/api/bookings/{id}/builder-file/download',    fn(string $id) => (new DocumentController($pdo))->downloadBuilderFile($id));

// Payments
$router->get('/api/payments',                     fn() => (new PaymentController($pdo))->index());
$router->post('/api/payments',                    fn() => (new PaymentController($pdo))->create());
$router->get('/api/payments/{id}/receipt/download', fn(string $id) => (new PaymentController($pdo))->downloadReceipt($id));

// Reports
$router->get('/api/reports/dashboard',           fn() => (new ReportController($pdo))->dashboard());
$router->get('/api/reports/plots',               fn() => (new ReportController($pdo))->plots());
$router->get('/api/reports/sales',               fn() => (new ReportController($pdo))->sales());
$router->get('/api/reports/ledger/{customer_id}',fn(string $customer_id) => (new ReportController($pdo))->ledger($customer_id));
$router->get('/api/reports/installments-due',    fn() => (new ReportController($pdo))->installmentsDue());
$router->get('/api/reports/revenue',             fn() => (new ReportController($pdo))->revenue());

$router->resolve();
