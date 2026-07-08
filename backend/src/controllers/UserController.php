<?php
namespace App\controllers;

use App\models\UserModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class UserController
{
    private UserModel $model;

    public function __construct(private \PDO $pdo)
    {
        $this->model = new UserModel($pdo);
    }

    public function index(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::requireRole($user, ['admin', 'super_admin']);
        Response::success($this->model->getAll());
    }

    public function create(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::requireRole($user, ['admin', 'super_admin']);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $errors = [];
        if (empty($data['name']))     $errors['name']     = 'Required';
        if (empty($data['email']))    $errors['email']    = 'Required';
        if (empty($data['password'])) $errors['password'] = 'Required';
        if (!empty($errors)) Response::validationError($errors);
        if ($this->model->emailExists($data['email'])) Response::error('Email already exists', 409);
        $id = $this->model->create($data);
        Response::success($this->model->findById($id), 'User created', 201);
    }

    public function update(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::requireRole($user, ['admin', 'super_admin']);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!empty($data['email']) && $this->model->emailExists($data['email'], (int)$id)) {
            Response::error('Email already exists', 409);
        }
        $this->model->update((int)$id, $data);
        $updated = $this->model->findById((int)$id);
        if (!$updated) Response::notFound('User not found');
        Response::success($updated, 'User updated');
    }

    public function delete(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::requireRole($user, ['super_admin']);
        if ((int)$id === (int)($user['user_id'] ?? 0)) Response::error('Cannot delete own account', 400);
        if (!$this->model->findById((int)$id)) Response::notFound('User not found');
        $this->model->delete((int)$id);
        Response::success([], 'User deleted');
    }
}
