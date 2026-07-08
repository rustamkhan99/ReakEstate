<?php
namespace App\controllers;

use App\models\CompanyModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class CompanyController
{
    private CompanyModel $model;

    public function __construct(private \PDO $pdo)
    {
        $this->model = new CompanyModel($pdo);
    }

    public function get(): void
    {
        AuthMiddleware::authenticate();
        $company = $this->model->get();
        Response::success($company ?? (object)[]);
    }

    public function save(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::requireRole($user, ['admin', 'super_admin']);

        $data = [];
        // Handle multipart form data or JSON
        if (!empty($_POST)) {
            $data = $_POST;
        } else {
            $data = json_decode(file_get_contents('php://input'), true) ?? [];
        }

        // Handle logo upload
        if (!empty($_FILES['logo']['tmp_name'])) {
            $ext  = pathinfo($_FILES['logo']['name'], PATHINFO_EXTENSION);
            $name = 'logo_' . time() . '.' . $ext;
            $dest = __DIR__ . '/../../public/uploads/logos/' . $name;
            if (move_uploaded_file($_FILES['logo']['tmp_name'], $dest)) {
                $data['logo'] = '/RealEstate/backend/public/uploads/logos/' . $name;
            }
        }

        if (empty($data['name'])) Response::validationError(['name' => 'Company name required']);
        $this->model->save($data);
        Response::success($this->model->get(), 'Company settings saved');
    }
}
