<?php
namespace App\controllers;

use App\models\ProjectModel;
use App\models\BlockModel;
use App\models\PlotModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class ProjectController
{
    private ProjectModel $model;
    private BlockModel $blockModel;
    private PlotModel $plotModel;

    public function __construct(private \PDO $pdo)
    {
        $this->model      = new ProjectModel($pdo);
        $this->blockModel = new BlockModel($pdo);
        $this->plotModel  = new PlotModel($pdo);
    }

    public function index(): void
    {
        AuthMiddleware::authenticate();
        Response::success($this->model->getAll());
    }

    public function show(string $id): void
    {
        AuthMiddleware::authenticate();
        $project = $this->model->findById((int)$id);
        if (!$project) Response::notFound('Project not found');
        $project['blocks'] = $this->blockModel->getByProject((int)$id);
        Response::success($project);
    }

    public function create(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = [];
        if (!empty($_POST)) { $data = $_POST; }
        else { $data = json_decode(file_get_contents('php://input'), true) ?? []; }
        if (empty($data['name'])) Response::validationError(['name' => 'Required']);
        if (!empty($_FILES['map_image']['tmp_name'])) {
            $ext  = pathinfo($_FILES['map_image']['name'], PATHINFO_EXTENSION);
            $name = 'map_' . time() . '.' . $ext;
            move_uploaded_file($_FILES['map_image']['tmp_name'], __DIR__ . '/../../public/uploads/maps/' . $name);
            $data['map_image'] = '/RealEstate/backend/public/uploads/maps/' . $name;
        }
        $id = $this->model->create($data);
        Response::success($this->model->findById($id), 'Project created', 201);
    }

    public function update(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!$this->model->findById((int)$id)) Response::notFound('Project not found');
        $this->model->update((int)$id, $data);
        Response::success($this->model->findById((int)$id), 'Project updated');
    }

    // Blocks
    public function getBlocks(string $projectId): void
    {
        AuthMiddleware::authenticate();
        Response::success($this->blockModel->getByProject((int)$projectId));
    }

    public function createBlock(string $projectId): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($data['name'])) Response::validationError(['name' => 'Required']);
        $data['project_id'] = (int)$projectId;
        $id = $this->blockModel->create($data);
        Response::success($this->blockModel->findById($id), 'Block created', 201);
    }

    public function updateBlock(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $this->blockModel->update((int)$id, $data);
        Response::success($this->blockModel->findById((int)$id), 'Block updated');
    }

    public function deleteBlock(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canDelete($user);
        $this->blockModel->delete((int)$id);
        Response::success([], 'Block deleted');
    }

    // Plots
    public function getPlotsByBlock(string $blockId): void
    {
        AuthMiddleware::authenticate();
        Response::success($this->plotModel->getByBlock((int)$blockId));
    }

    public function getPlotsByProject(string $projectId): void
    {
        AuthMiddleware::authenticate();
        $filters = [];
        if (!empty($_GET['status']))    $filters['status']    = $_GET['status'];
        if (!empty($_GET['block_id']))  $filters['block_id']  = $_GET['block_id'];
        if (!empty($_GET['plot_type'])) $filters['plot_type'] = $_GET['plot_type'];
        Response::success($this->plotModel->getByProject((int)$projectId, $filters));
    }

    public function createPlot(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $errors = [];
        if (empty($data['project_id']))  $errors['project_id']  = 'Required';
        if (empty($data['block_id']))    $errors['block_id']    = 'Required';
        if (empty($data['plot_number'])) $errors['plot_number'] = 'Required';
        if (!empty($errors)) Response::validationError($errors);
        $id = $this->plotModel->create($data);
        Response::success($this->plotModel->findById($id), 'Plot created', 201);
    }

    public function createBulkPlots(): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $errors = [];
        if (empty($data['project_id']))  $errors['project_id']  = 'Required';
        if (empty($data['block_id']))    $errors['block_id']    = 'Required';
        if (!isset($data['prefix']))     $errors['prefix']      = 'Required';
        if (!isset($data['from']) || !is_numeric($data['from'])) $errors['from'] = 'Required numeric';
        if (!isset($data['to'])   || !is_numeric($data['to']))   $errors['to']   = 'Required numeric';
        if (!empty($errors)) Response::validationError($errors);

        $from = (int)$data['from'];
        $to   = (int)$data['to'];
        if ($from > $to)  Response::error('From must be ≤ To', 400);
        if ($to - $from > 999) Response::error('Maximum 1000 plots per batch', 400);

        $padLength = max(strlen((string)$data['from']), strlen((string)$data['to']));

        $created = $this->plotModel->bulkCreate($data, $data['prefix'], $from, $to, $padLength);
        Response::success(['count' => count($created), 'plots' => $created], count($created) . ' plots created', 201);
    }

    public function updatePlot(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $this->plotModel->update((int)$id, $data);
        Response::success($this->plotModel->findById((int)$id), 'Plot updated');
    }
}
