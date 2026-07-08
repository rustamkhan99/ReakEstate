<?php
namespace App\controllers;

use App\models\PaymentModel;
use App\models\BookingModel;
use App\models\InstallmentModel;
use App\models\DocumentModel;
use App\models\CompanyModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class PaymentController
{
    private PaymentModel $model;
    private BookingModel $bookingModel;
    private InstallmentModel $installModel;
    private DocumentModel $docModel;
    private CompanyModel $companyModel;

    public function __construct(private \PDO $pdo)
    {
        $this->model         = new PaymentModel($pdo);
        $this->bookingModel  = new BookingModel($pdo);
        $this->installModel  = new InstallmentModel($pdo);
        $this->docModel      = new DocumentModel($pdo);
        $this->companyModel  = new CompanyModel($pdo);
    }

    public function index(): void
    {
        AuthMiddleware::authenticate();
        $filters = array_filter([
            'booking_id'  => $_GET['booking_id'] ?? null,
            'customer_id' => $_GET['customer_id'] ?? null,
        ]);
        Response::success($this->model->getAll($filters));
    }

    public function create(): void
    {
        $user = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $errors = [];
        if (empty($data['booking_id']))   $errors['booking_id']   = 'Required';
        if (empty($data['amount_paid']))  $errors['amount_paid']  = 'Required';
        if (empty($data['payment_date'])) $errors['payment_date'] = 'Required';
        if (!empty($errors)) Response::validationError($errors);

        $booking = $this->bookingModel->findById((int)$data['booking_id']);
        if (!$booking) Response::notFound('Booking not found');

        $receiptNumber = $this->docModel->getNextNumberSafe('receipt');
        $data['receipt_number'] = $receiptNumber;

        // Auto-resolve installment
        if (empty($data['installment_id'])) {
            $next = $this->installModel->getNextDue((int)$data['booking_id']);
            if ($next) $data['installment_id'] = $next['id'];
        }

        $id = $this->model->create($data);

        // Mark installment paid/partial
        if (!empty($data['installment_id'])) {
            $inst = $this->installModel->findById((int)$data['installment_id']);
            if ($inst) {
                $status = (float)$data['amount_paid'] >= (float)$inst['amount'] ? 'paid' : 'partial';
                $this->installModel->updateStatus((int)$data['installment_id'], $status);
            }
        }

        $payment = $this->model->findById($id);
        Response::success($payment, 'Payment recorded', 201);
    }

    public function downloadReceipt(string $id): void
    {
        AuthMiddleware::authenticate();
        $payment = $this->model->findById((int)$id);
        if (!$payment) Response::notFound('Payment not found');
        $booking     = $this->bookingModel->findById((int)$payment['booking_id']);
        $company     = $this->companyModel->get();
        $totalPaid   = $this->bookingModel->getTotalPaid((int)$payment['booking_id']);
        $totalRemain = (float)$booking['full_price'] - $totalPaid;
        $html = $this->buildReceiptHtml($payment, $booking, $company, $totalPaid, $totalRemain);
        $this->streamPdf($html, 'Receipt_' . $payment['receipt_number']);
    }

    private function streamPdf(string $html, string $filename): void
    {
        if (!class_exists(\Dompdf\Dompdf::class)) {
            header('Content-Type: text/html');
            echo $html;
            exit;
        }
        $dompdf = new \Dompdf\Dompdf(['isRemoteEnabled' => true]);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A5', 'portrait');
        $dompdf->render();
        $dompdf->stream($filename . '.pdf', ['Attachment' => false]);
        exit;
    }

    private function buildReceiptHtml(array $p, array $b, ?array $c, float $totalPaid, float $totalRemain): string
    {
        $company = htmlspecialchars($c['name'] ?? 'Real Estate Company');
        $addr    = htmlspecialchars($c['address'] ?? '');
        return "<!DOCTYPE html><html><body style='font-family:Arial;padding:20px'>
        <div style='text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:15px'>
        <h2 style='margin:0'>$company</h2><p style='margin:3px 0'>$addr</p>
        </div>
        <h3 style='text-align:center;text-decoration:underline'>PAYMENT RECEIPT</h3>
        <table width='100%'><tr><td><b>Receipt No:</b> {$p['receipt_number']}</td><td align='right'><b>Date:</b> {$p['payment_date']}</td></tr></table>
        <hr>
        <table width='100%' cellpadding='5'>
        <tr><td><b>Customer:</b> {$p['customer_name']}</td><td><b>CNIC:</b> {$p['customer_cnic']}</td></tr>
        <tr><td><b>Project:</b> {$p['project_name']}</td><td><b>Plot:</b> {$p['block_name']} / {$p['plot_number']}</td></tr>
        </table>
        <br>
        <table border='1' cellpadding='8' width='100%' style='border-collapse:collapse'>
        <tr><td><b>Amount Paid</b></td><td align='right'><b>PKR " . number_format($p['amount_paid'], 2) . "</b></td></tr>
        <tr><td>Payment Mode</td><td>" . ucfirst(str_replace('_',' ',$p['payment_mode'])) . "</td></tr>
        " . (!empty($p['reference_number']) ? "<tr><td>Reference</td><td>{$p['reference_number']}</td></tr>" : '') . "
        <tr><td>Total Paid To Date</td><td align='right'>PKR " . number_format($totalPaid, 2) . "</td></tr>
        <tr><td>Remaining Balance</td><td align='right'>PKR " . number_format($totalRemain, 2) . "</td></tr>
        </table>
        <br><br><br>
        <table width='100%'><tr><td align='center'>___________________<br>Received By</td><td align='center'>___________________<br>Authorized Signatory</td></tr></table>
        </body></html>";
    }
}
