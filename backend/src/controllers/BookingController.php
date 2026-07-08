<?php
namespace App\controllers;

use App\models\BookingModel;
use App\models\PlotModel;
use App\models\InstallmentModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class BookingController
{
    private BookingModel $model;
    private PlotModel $plotModel;

    public function __construct(private \PDO $pdo)
    {
        $this->model     = new BookingModel($pdo);
        $this->plotModel = new PlotModel($pdo);
    }

    public function index(): void
    {
        AuthMiddleware::authenticate();
        $filters = array_filter([
            'status'      => $_GET['status'] ?? null,
            'customer_id' => $_GET['customer_id'] ?? null,
            'project_id'  => $_GET['project_id'] ?? null,
        ]);
        Response::success($this->model->getAll($filters));
    }

    public function show(string $id): void
    {
        AuthMiddleware::authenticate();
        $booking = $this->model->findById((int)$id);
        if (!$booking) Response::notFound('Booking not found');
        $booking['total_paid']    = $this->model->getTotalPaid((int)$id);
        $booking['installments']  = (new InstallmentModel($this->pdo))->getByBooking((int)$id);
        Response::success($booking);
    }

    public function create(): void
    {
        $user = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $errors = [];
        if (empty($data['plot_id']))     $errors['plot_id']     = 'Required';
        if (empty($data['customer_id'])) $errors['customer_id'] = 'Required';
        if (empty($data['sale_date']))   $errors['sale_date']   = 'Required';
        if (empty($data['full_price']))  $errors['full_price']  = 'Required';
        if (!empty($errors)) Response::validationError($errors);

        $plot = $this->plotModel->findById((int)$data['plot_id']);
        if (!$plot) Response::notFound('Plot not found');
        if ($plot['status'] !== 'available') Response::error('Plot is not available', 400);

        // Calculate financials
        $advance   = (float)($data['advance_amount'] ?? 0);
        $remaining = (float)$data['full_price'] - $advance;
        $months    = (int)($data['installment_months'] ?? 0);
        $data['remaining_amount']  = $remaining;
        $data['total_installments'] = $months;
        $data['monthly_amount']    = $months > 0 ? round($remaining / $months, 2) : 0;
        $data['created_by']        = $user['user_id'] ?? null;

        $this->pdo->beginTransaction();
        try {
            $id = $this->model->create($data);
            $this->model->generateInstallments($id, array_merge($data, ['sale_date' => $data['sale_date']]));
            $this->plotModel->updateStatus((int)$data['plot_id'], 'booked');
            $this->pdo->commit();
        } catch (\Exception $e) {
            $this->pdo->rollBack();
            Response::serverError('Failed to create booking: ' . $e->getMessage());
        }

        $booking = $this->model->findById($id);
        Response::success($booking, 'Booking created', 201);
    }

    public function update(string $id): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $this->model->update((int)$id, $data);
        Response::success($this->model->findById((int)$id), 'Booking updated');
    }

    public function getInstallments(string $bookingId): void
    {
        AuthMiddleware::authenticate();
        $installmentModel = new InstallmentModel($this->pdo);
        Response::success($installmentModel->getByBooking((int)$bookingId));
    }
}
