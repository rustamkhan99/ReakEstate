<?php
namespace App\controllers;

use App\middleware\AuthMiddleware;
use App\utils\Response;

class ReportController
{
    public function __construct(private \PDO $pdo) {}

    public function dashboard(): void
    {
        AuthMiddleware::authenticate();
        $data = [
            'total_projects'      => (int)$this->pdo->query('SELECT COUNT(*) FROM projects')->fetchColumn(),
            'total_customers'     => (int)$this->pdo->query('SELECT COUNT(*) FROM customers')->fetchColumn(),
            'plot_stats'          => $this->pdo->query("SELECT status, COUNT(*) as count FROM plots GROUP BY status")->fetchAll(),
            'revenue_total'       => (float)$this->pdo->query('SELECT COALESCE(SUM(amount_paid),0) FROM payments')->fetchColumn(),
            'revenue_month'       => (float)$this->pdo->query("SELECT COALESCE(SUM(amount_paid),0) FROM payments WHERE MONTH(payment_date)=MONTH(NOW()) AND YEAR(payment_date)=YEAR(NOW())")->fetchColumn(),
            'outstanding_balance' => (float)$this->pdo->query('SELECT COALESCE(SUM(remaining_amount),0) FROM bookings WHERE status=\'active\'')->fetchColumn(),
            'overdue_count'       => (int)$this->pdo->query("SELECT COUNT(*) FROM installments WHERE status='overdue'")->fetchColumn(),
            'overdue_amount'      => (float)$this->pdo->query("SELECT COALESCE(SUM(amount),0) FROM installments WHERE status='overdue'")->fetchColumn(),
            'recent_bookings'     => $this->pdo->query('SELECT bk.id,bk.sale_date,bk.full_price,c.full_name as customer_name,pl.plot_number,p.name as project_name FROM bookings bk JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN projects p ON pl.project_id=p.id ORDER BY bk.created_at DESC LIMIT 5')->fetchAll(),
            'upcoming_installments' => $this->pdo->query("SELECT i.*,c.full_name as customer_name,pl.plot_number FROM installments i JOIN bookings bk ON i.booking_id=bk.id JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id WHERE i.status IN ('pending','partial') AND i.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(),INTERVAL 7 DAY) ORDER BY i.due_date LIMIT 10")->fetchAll(),
        ];
        Response::success($data);
    }

    public function plots(): void
    {
        AuthMiddleware::authenticate();
        $sql = 'SELECT pl.*, b.name as block_name, p.name as project_name FROM plots pl JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE 1=1';
        $params = [];
        if (!empty($_GET['project_id'])) { $sql .= ' AND pl.project_id=?'; $params[] = $_GET['project_id']; }
        if (!empty($_GET['status']))     { $sql .= ' AND pl.status=?';      $params[] = $_GET['status']; }
        if (!empty($_GET['plot_type']))  { $sql .= ' AND pl.plot_type=?';   $params[] = $_GET['plot_type']; }
        $sql .= ' ORDER BY p.name,b.name,pl.plot_number';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        Response::success($stmt->fetchAll());
    }

    public function sales(): void
    {
        AuthMiddleware::authenticate();
        $sql = 'SELECT bk.*,c.full_name as customer_name,c.cnic as customer_cnic,pl.plot_number,b.name as block_name,p.name as project_name FROM bookings bk JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE 1=1';
        $params = [];
        if (!empty($_GET['from']))   { $sql .= ' AND bk.sale_date>=?'; $params[] = $_GET['from']; }
        if (!empty($_GET['to']))     { $sql .= ' AND bk.sale_date<=?'; $params[] = $_GET['to']; }
        if (!empty($_GET['status'])) { $sql .= ' AND bk.status=?';     $params[] = $_GET['status']; }
        $sql .= ' ORDER BY bk.sale_date DESC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        $total = array_sum(array_column($rows, 'full_price'));
        Response::success(['bookings' => $rows, 'total_revenue' => $total]);
    }

    public function ledger(string $customerId): void
    {
        AuthMiddleware::authenticate();
        $stmt = $this->pdo->prepare('SELECT * FROM customers WHERE id=? LIMIT 1');
        $stmt->execute([$customerId]);
        $customer = $stmt->fetch();
        if (!$customer) Response::notFound('Customer not found');
        $bookings = $this->pdo->prepare('SELECT bk.*,pl.plot_number,b.name as block_name,p.name as project_name FROM bookings bk JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE bk.customer_id=?');
        $bookings->execute([$customerId]);
        $bookingRows = $bookings->fetchAll();
        $payments = $this->pdo->prepare('SELECT py.* FROM payments py JOIN bookings bk ON py.booking_id=bk.id WHERE bk.customer_id=? ORDER BY py.payment_date DESC');
        $payments->execute([$customerId]);
        Response::success(['customer' => $customer, 'bookings' => $bookingRows, 'payments' => $payments->fetchAll()]);
    }

    public function installmentsDue(): void
    {
        AuthMiddleware::authenticate();
        $sql = "SELECT i.*,c.full_name as customer_name,c.phone_primary,pl.plot_number,b.name as block_name,p.name as project_name FROM installments i JOIN bookings bk ON i.booking_id=bk.id JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE i.status IN ('pending','partial','overdue')";
        if (!empty($_GET['overdue_only'])) $sql .= " AND i.due_date < CURDATE()";
        $sql .= ' ORDER BY i.due_date';
        Response::success($this->pdo->query($sql)->fetchAll());
    }

    public function revenue(): void
    {
        AuthMiddleware::authenticate();
        $monthly = $this->pdo->query("SELECT DATE_FORMAT(payment_date,'%Y-%m') as month, SUM(amount_paid) as collected FROM payments GROUP BY month ORDER BY month DESC LIMIT 24")->fetchAll();
        $yearly  = $this->pdo->query("SELECT YEAR(payment_date) as year, SUM(amount_paid) as collected FROM payments GROUP BY year ORDER BY year DESC")->fetchAll();
        $total   = (float)$this->pdo->query('SELECT COALESCE(SUM(amount_paid),0) FROM payments')->fetchColumn();
        $outstanding = (float)$this->pdo->query("SELECT COALESCE(SUM(remaining_amount) - (SELECT COALESCE(SUM(amount_paid),0) FROM payments py2 WHERE py2.booking_id=bk.id),0) FROM bookings bk WHERE bk.status='active'")->fetchColumn();
        Response::success(['monthly' => $monthly, 'yearly' => $yearly, 'total_collected' => $total, 'outstanding' => $outstanding]);
    }
}
