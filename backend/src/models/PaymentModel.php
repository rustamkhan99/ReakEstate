<?php
namespace App\models;

class PaymentModel
{
    public function __construct(private \PDO $pdo) {}

    public function getAll(array $filters = []): array
    {
        $sql = 'SELECT py.*, c.full_name as customer_name, pl.plot_number, b.name as block_name, p.name as project_name FROM payments py JOIN bookings bk ON py.booking_id=bk.id JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE 1=1';
        $params = [];
        if (!empty($filters['booking_id']))  { $sql .= ' AND py.booking_id=?';  $params[] = $filters['booking_id']; }
        if (!empty($filters['customer_id'])) { $sql .= ' AND bk.customer_id=?'; $params[] = $filters['customer_id']; }
        $sql .= ' ORDER BY py.created_at DESC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT py.*, c.full_name as customer_name, c.cnic as customer_cnic, pl.plot_number, b.name as block_name, p.name as project_name FROM payments py JOIN bookings bk ON py.booking_id=bk.id JOIN customers c ON bk.customer_id=c.id JOIN plots pl ON bk.plot_id=pl.id JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE py.id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare('INSERT INTO payments (booking_id,installment_id,payment_date,amount_paid,payment_mode,reference_number,late_fee,received_by,remarks,receipt_number) VALUES (?,?,?,?,?,?,?,?,?,?)');
        $stmt->execute([$data['booking_id'],$data['installment_id']??null,$data['payment_date'],floatval($data['amount_paid']),$data['payment_mode']??'cash',$data['reference_number']??null,$data['late_fee']??0,$data['received_by']??null,$data['remarks']??null,$data['receipt_number']]);
        return (int)$this->pdo->lastInsertId();
    }

    public function updateReceiptPdf(int $id, string $path): void
    {
        $this->pdo->prepare('UPDATE payments SET receipt_pdf_path=? WHERE id=?')->execute([$path, $id]);
    }
}
