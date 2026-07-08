<?php
namespace App\models;

class InstallmentModel
{
    public function __construct(private \PDO $pdo) {}

    public function getByBooking(int $bookingId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM installments WHERE booking_id=? ORDER BY installment_number');
        $stmt->execute([$bookingId]);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM installments WHERE id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function getNextDue(int $bookingId): ?array
    {
        $stmt = $this->pdo->prepare("SELECT * FROM installments WHERE booking_id=? AND status IN ('pending','partial','overdue') ORDER BY installment_number LIMIT 1");
        $stmt->execute([$bookingId]);
        return $stmt->fetch() ?: null;
    }

    public function updateStatus(int $id, string $status): bool
    {
        return $this->pdo->prepare('UPDATE installments SET status=? WHERE id=?')->execute([$status, $id]);
    }

    public function markOverdue(): void
    {
        $this->pdo->exec("UPDATE installments SET status='overdue' WHERE status='pending' AND due_date < CURDATE()");
    }
}
