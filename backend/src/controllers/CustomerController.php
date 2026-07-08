<?php
namespace App\controllers;

use App\models\CustomerModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class CustomerController
{
    private CustomerModel $model;

    public function __construct(private \PDO $pdo)
    {
        $this->model = new CustomerModel($pdo);
    }

    public function index(): void
    {
        AuthMiddleware::authenticate();
        $search = $_GET['search'] ?? '';
        Response::success($this->model->getAll($search));
    }

    public function show(string $id): void
    {
        AuthMiddleware::authenticate();
        $customer = $this->model->findById((int)$id);
        if (!$customer) Response::notFound('Customer not found');
        Response::success($customer);
    }

    public function create(): void
    {
        AuthMiddleware::authenticate();
        $data = !empty($_POST) ? $_POST : (json_decode(file_get_contents('php://input'), true) ?? []);
        $errors = [];
        if (empty($data['full_name'])) $errors['full_name'] = 'Required';
        if (empty($data['cnic']))      $errors['cnic']      = 'Required';
        if (!empty($errors)) Response::validationError($errors);
        if ($this->model->cnicExists($data['cnic'])) Response::error('CNIC already registered', 409);

        foreach (['photo','cnic_front','cnic_back'] as $file) {
            if (!empty($_FILES[$file]['tmp_name'])) {
                $ext  = pathinfo($_FILES[$file]['name'], PATHINFO_EXTENSION);
                $name = $file . '_' . time() . rand(100,999) . '.' . $ext;
                $dir  = $file === 'photo' ? 'photos' : 'cnic';
                move_uploaded_file($_FILES[$file]['tmp_name'], __DIR__ . '/../../public/uploads/' . $dir . '/' . $name);
                $data[$file] = '/RealEstate/backend/public/uploads/' . $dir . '/' . $name;
            }
        }
        $id = $this->model->create($data);
        Response::success($this->model->findById($id), 'Customer created', 201);
    }

    public function update(string $id): void
    {
        AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!empty($data['cnic']) && $this->model->cnicExists($data['cnic'], (int)$id)) Response::error('CNIC already registered', 409);
        $this->model->update((int)$id, $data);
        $customer = $this->model->findById((int)$id);
        if (!$customer) Response::notFound('Customer not found');
        Response::success($customer, 'Customer updated');
    }
}
