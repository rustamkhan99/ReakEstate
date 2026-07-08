<?php
namespace App\models;

class BookingModel
{
    public function __construct(private \PDO $pdo) {}

    public function getAll(array $filters = []): array
    {
        $sql = 'SELECT bk.*, c.full_name as customer_name, c.cnic as customer_cnic, pl.plot_number, b.name as block_name, p.name as project_name FROM bookings bk JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE 1=1';
        $params = [];
        if (!empty($filters['status']))      { $sql .= ' AND bk.status=?';      $params[] = $filters['status']; }
        if (!empty($filters['customer_id'])) { $sql .= ' AND bk.customer_id=?'; $params[] = $filters['customer_id']; }
        if (!empty($filters['project_id']))  { $sql .= ' AND p.id=?';           $params[] = $filters['project_id']; }
        $sql .= ' ORDER BY bk.created_at DESC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT bk.*, c.full_name as customer_name, c.cnic as customer_cnic, c.phone_primary as customer_phone, c.father_husband_name, pl.plot_number, pl.size, pl.size_unit, pl.plot_type, pl.corner_plot, b.name as block_name, p.name as project_name, p.location as project_location FROM bookings bk JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE bk.id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare('INSERT INTO bookings (plot_id,customer_id,sale_date,full_price,advance_amount,advance_mode,advance_reference,remaining_amount,installment_months,total_installments,monthly_amount,sale_agent,remarks,status,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
        $stmt->execute([$data['plot_id'],$data['customer_id'],$data['sale_date'],$data['full_price'],$data['advance_amount']??0,$data['advance_mode']??'cash',$data['advance_reference']??null,$data['remaining_amount']??0,$data['installment_months']??0,$data['total_installments']??0,$data['monthly_amount']??0,$data['sale_agent']??null,$data['remarks']??null,'active',$data['created_by']??null]);
        return (int)$this->pdo->lastInsertId();
    }

    public function generateInstallments(int $bookingId, array $booking): void
    {
        if ((int)$booking['total_installments'] <= 0) return;
        $stmt = $this->pdo->prepare('INSERT INTO installments (booking_id,installment_number,due_date,amount,status) VALUES (?,?,?,?,?)');
        $startDate = new \DateTime($booking['sale_date']);
        $startDate->modify('+1 month');
        for ($i = 1; $i <= (int)$booking['total_installments']; $i++) {
            $stmt->execute([$bookingId, $i, $startDate->format('Y-m-d'), $booking['monthly_amount'], 'pending']);
            $startDate->modify('+1 month');
        }
    }

    public function update(int $id, array $data): bool
    {
        $fields = []; $values = [];
        foreach (['status','remarks','sale_agent'] as $f) {
            if (array_key_exists($f, $data)) { $fields[] = "$f=?"; $values[] = $data[$f]; }
        }
        if (empty($fields)) return false;
        $values[] = $id;
        return $this->pdo->prepare('UPDATE bookings SET '.implode(',', $fields).' WHERE id=?')->execute($values);
    }

    public function getTotalPaid(int $bookingId): float
    {
        $stmt = $this->pdo->prepare('SELECT COALESCE(SUM(amount_paid),0) FROM payments WHERE booking_id=?');
        $stmt->execute([$bookingId]);
        return (float)$stmt->fetchColumn();
    }
}
