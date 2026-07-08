<?php
namespace App\controllers;

use App\models\BookingModel;
use App\models\DocumentModel;
use App\models\PlotModel;
use App\models\InstallmentModel;
use App\models\CompanyModel;
use App\middleware\AuthMiddleware;
use App\utils\Response;

class DocumentController
{
    private BookingModel $bookingModel;
    private DocumentModel $docModel;
    private PlotModel $plotModel;
    private InstallmentModel $installModel;
    private CompanyModel $companyModel;

    public function __construct(private \PDO $pdo)
    {
        $this->bookingModel  = new BookingModel($pdo);
        $this->docModel      = new DocumentModel($pdo);
        $this->plotModel     = new PlotModel($pdo);
        $this->installModel  = new InstallmentModel($pdo);
        $this->companyModel  = new CompanyModel($pdo);
    }

    public function issueTempFile(string $bookingId): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);

        $booking = $this->bookingModel->findById((int)$bookingId);
        if (!$booking) Response::notFound('Booking not found');
        if ($this->docModel->getTempFile((int)$bookingId)) Response::error('Temporary file already issued', 400);

        $fileNumber = $this->docModel->getNextNumberSafe('temp_file');
        $issueDate  = date('Y-m-d');
        $id = $this->docModel->createTempFile((int)$bookingId, $fileNumber, $issueDate);

        $tf = $this->docModel->getTempFile((int)$bookingId);
        Response::success($tf, 'Temporary file issued', 201);
    }

    public function downloadTempFile(string $bookingId): void
    {
        AuthMiddleware::authenticate();
        $tf = $this->docModel->getTempFile((int)$bookingId);
        if (!$tf) Response::notFound('Temporary file not found');
        $booking  = $this->bookingModel->findById((int)$bookingId);
        $company  = $this->companyModel->get();
        $this->streamPdf($this->buildTempFileHtml($booking, $tf, $company), 'Temporary_File_' . $tf['file_number']);
    }

    public function issueBuilderFile(string $bookingId): void
    {
        $user = AuthMiddleware::authenticate();
        AuthMiddleware::canEdit($user);
        $booking = $this->bookingModel->findById((int)$bookingId);
        if (!$booking) Response::notFound('Booking not found');
        $tf = $this->docModel->getTempFile((int)$bookingId);
        if (!$tf) Response::error('Temporary file must be issued first', 400);
        if ($this->docModel->getBuilderFile((int)$bookingId)) Response::error('Builder file already issued', 400);

        $fileNumber = $this->docModel->getNextNumberSafe('builder_file');
        $issueDate  = date('Y-m-d');
        $id = $this->docModel->createBuilderFile((int)$bookingId, (int)$tf['id'], $fileNumber, $issueDate);
        $this->plotModel->updateStatus((int)$booking['plot_id'], 'sold');
        // Mark booking completed if all paid
        $bf = $this->docModel->getBuilderFile((int)$bookingId);
        Response::success($bf, 'Builder file issued', 201);
    }

    public function downloadBuilderFile(string $bookingId): void
    {
        AuthMiddleware::authenticate();
        $bf = $this->docModel->getBuilderFile((int)$bookingId);
        if (!$bf) Response::notFound('Builder file not found');
        $booking      = $this->bookingModel->findById((int)$bookingId);
        $company      = $this->companyModel->get();
        $installments = $this->installModel->getByBooking((int)$bookingId);
        $this->streamPdf($this->buildBuilderFileHtml($booking, $bf, $company, $installments), 'Builder_File_' . $bf['file_number']);
    }

    private function streamPdf(string $html, string $filename): void
    {
        if (!class_exists(\Dompdf\Dompdf::class)) {
            // Fallback: serve HTML
            header('Content-Type: text/html');
            echo $html;
            exit;
        }
        $dompdf = new \Dompdf\Dompdf(['isRemoteEnabled' => true]);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();
        $dompdf->stream($filename . '.pdf', ['Attachment' => false]);
        exit;
    }

    private function letterhead(?array $company): string
    {
        $name  = htmlspecialchars($company['name'] ?? 'Real Estate Company');
        $addr  = htmlspecialchars($company['address'] ?? '');
        $phone = htmlspecialchars($company['phone'] ?? '');
        $ntn   = htmlspecialchars($company['ntn'] ?? '');
        return "<div style='text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:20px'>
            <h2 style='margin:0'>$name</h2>
            <p style='margin:4px 0'>$addr | Phone: $phone | NTN: $ntn</p>
        </div>";
    }

    private function buildTempFileHtml(array $b, array $tf, ?array $c): string
    {
        $lh = $this->letterhead($c);
        return "<!DOCTYPE html><html><body style='font-family:Arial;padding:30px'>$lh
        <h3 style='text-align:center;text-decoration:underline'>TEMPORARY ALLOTMENT LETTER</h3>
        <table width='100%'><tr><td><b>File No:</b> {$tf['file_number']}</td><td align='right'><b>Date:</b> {$tf['issue_date']}</td></tr></table>
        <hr><h4>Customer Details</h4>
        <table width='100%'>
        <tr><td><b>Name:</b> {$b['customer_name']}</td><td><b>Father/Husband:</b> {$b['father_husband_name']}</td></tr>
        <tr><td><b>CNIC:</b> {$b['customer_cnic']}</td><td><b>Phone:</b> {$b['customer_phone']}</td></tr>
        </table>
        <h4>Plot Details</h4>
        <table width='100%'>
        <tr><td><b>Project:</b> {$b['project_name']}</td><td><b>Block:</b> {$b['block_name']}</td><td><b>Plot No:</b> {$b['plot_number']}</td></tr>
        <tr><td><b>Size:</b> {$b['size']} {$b['size_unit']}</td><td><b>Type:</b> {$b['plot_type']}</td><td></td></tr>
        </table>
        <h4>Financial Summary</h4>
        <table border='1' cellpadding='8' width='100%' style='border-collapse:collapse'>
        <tr><td>Full Price</td><td align='right'>PKR " . number_format($b['full_price'], 2) . "</td></tr>
        <tr><td>Advance Paid</td><td align='right'>PKR " . number_format($b['advance_amount'], 2) . "</td></tr>
        <tr><td>Remaining Balance</td><td align='right'>PKR " . number_format($b['remaining_amount'], 2) . "</td></tr>
        <tr><td>Monthly Installment ({$b['total_installments']} months)</td><td align='right'>PKR " . number_format($b['monthly_amount'], 2) . "</td></tr>
        </table>
        <br><br><br>
        <table width='100%'><tr><td align='center'>___________________<br>Authorized Signatory</td><td align='center'>___________________<br>Company Seal</td></tr></table>
        </body></html>";
    }

    private function buildBuilderFileHtml(array $b, array $bf, ?array $c, array $installments): string
    {
        $lh = $this->letterhead($c);
        $rows = '';
        foreach ($installments as $inst) {
            $status = ucfirst($inst['status']);
            $rows .= "<tr><td>{$inst['installment_number']}</td><td>{$inst['due_date']}</td><td align='right'>PKR " . number_format($inst['amount'], 2) . "</td><td>$status</td></tr>";
        }
        return "<!DOCTYPE html><html><body style='font-family:Arial;padding:30px'>$lh
        <h3 style='text-align:center;text-decoration:underline'>BUILDER ALLOTMENT FILE</h3>
        <table width='100%'><tr><td><b>File No:</b> {$bf['file_number']}</td><td align='right'><b>Date:</b> {$bf['issue_date']}</td></tr></table>
        <hr><table width='100%'>
        <tr><td><b>Customer:</b> {$b['customer_name']}</td><td><b>CNIC:</b> {$b['customer_cnic']}</td></tr>
        <tr><td><b>Project:</b> {$b['project_name']}</td><td><b>Block / Plot:</b> {$b['block_name']} / {$b['plot_number']}</td></tr>
        <tr><td><b>Full Price:</b> PKR " . number_format($b['full_price'], 2) . "</td><td><b>Advance:</b> PKR " . number_format($b['advance_amount'], 2) . "</td></tr>
        </table>
        <h4>Installment Schedule</h4>
        <table border='1' cellpadding='8' width='100%' style='border-collapse:collapse'>
        <tr style='background:#eee'><th>#</th><th>Due Date</th><th>Amount</th><th>Status</th></tr>
        $rows
        </table>
        <br><br><br>
        <table width='100%'><tr><td align='center'>___________________<br>Authorized Signatory</td><td align='center'>___________________<br>Company Seal</td></tr></table>
        </body></html>";
    }
}
