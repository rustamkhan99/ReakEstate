<?php
namespace App\controllers;

use App\models\UserModel;
use App\utils\JwtHandler;
use App\utils\Response;

class AuthController
{
    private UserModel $userModel;
    private JwtHandler $jwt;

    public function __construct(private \PDO $pdo)
    {
        $this->userModel = new UserModel($pdo);
        $this->jwt       = new JwtHandler();
    }

    public function login(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($data['email']) || empty($data['password'])) {
            Response::validationError(['email' => 'Required', 'password' => 'Required']);
        }
        $user = $this->userModel->findByEmail($data['email']);
        if (!$user || !password_verify($data['password'], $user['password'])) {
            Response::unauthorized('Invalid email or password');
        }
        if ($user['status'] !== 'active') {
            Response::unauthorized('Account is inactive');
        }
        $token = $this->jwt->encode([
            'user_id' => $user['id'],
            'email'   => $user['email'],
            'name'    => $user['name'],
            'role'    => $user['role'],
        ]);
        unset($user['password']);
        Response::success(['token' => $token, 'user' => $user], 'Login successful');
    }

    public function register(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $errors = [];
        if (empty($data['name']))     $errors['name']     = 'Required';
        if (empty($data['email']))    $errors['email']    = 'Required';
        if (empty($data['password'])) $errors['password'] = 'Required';
        if (!empty($errors)) Response::validationError($errors);

        if ($this->userModel->emailExists($data['email'])) {
            Response::error('Email already registered', 409);
        }
        // First user becomes super_admin
        $count = (int)$this->pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $data['role'] = $count === 0 ? 'super_admin' : ($data['role'] ?? 'data_entry');

        $id   = $this->userModel->create($data);
        $user = $this->userModel->findById($id);
        $token = $this->jwt->encode([
            'user_id' => $user['id'],
            'email'   => $user['email'],
            'name'    => $user['name'],
            'role'    => $user['role'],
        ]);
        Response::success(['token' => $token, 'user' => $user], 'Registration successful', 201);
    }

    public function logout(): void
    {
        Response::success([], 'Logged out successfully');
    }
}
