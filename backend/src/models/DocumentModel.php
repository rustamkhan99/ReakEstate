<?php
namespace App\models;

class DocumentModel
{
    public function __construct(private \PDO $pdo) {}

    public function getNextNumber(string $type): string
    {
        $year = (int)date('Y');
        $this->pdo->exec("INSERT IGNORE INTO document_counters (counter_type,year,last_number) VALUES ('$type',$year,0)");
        $this->pdo->prepare("UPDATE document_counters SET last_number=last_number+1, year=? WHERE counter_type=?")->execute([$year, $type]);
        $num = (int)$this->pdo->prepare("SELECT last_number FROM document_counters WHERE counter_type=?")->execute([$type]) ? $this->pdo->query("SELECT last_number FROM document_counters WHERE counter_type='$type' LIMIT 1")->fetchColumn() : 1;
        $prefix = match($type) { 'temp_file' => 'TF', 'builder_file' => 'BF', 'receipt' => 'REC', default => 'DOC' };
        return "$prefix-$year-" . str_pad($num, 4, '0', STR_PAD_LEFT);
    }

    public function getNextNumberSafe(string $type): string
    {
        $year = (int)date('Y');
        $this->pdo->beginTransaction();
        $stmt = $this->pdo->prepare('SELECT last_number FROM document_counters WHERE counter_type=? FOR UPDATE');
        $stmt->execute([$type]);
        $row = $stmt->fetch();
        $next = ($row ? (int)$row['last_number'] : 0) + 1;
        if ($row) {
            $this->pdo->prepare('UPDATE document_counters SET last_number=?, year=? WHERE counter_type=?')->execute([$next, $year, $type]);
        } else {
            $this->pdo->prepare('INSERT INTO document_counters (counter_type,year,last_number) VALUES (?,?,?)')->execute([$type, $year, $next]);
        }
        $this->pdo->commit();
        $prefix = match($type) { 'temp_file' => 'TF', 'builder_file' => 'BF', 'receipt' => 'REC', default => 'DOC' };
        return "$prefix-$year-" . str_pad($next, 4, '0', STR_PAD_LEFT);
    }

    // Temporary Files
    public function getTempFile(int $bookingId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM temporary_files WHERE booking_id=? LIMIT 1');
        $stmt->execute([$bookingId]);
        return $stmt->fetch() ?: null;
    }

    public function createTempFile(int $bookingId, string $fileNumber, string $issueDate): int
    {
        $stmt = $this->pdo->prepare("INSERT INTO temporary_files (booking_id,file_number,issue_date,status) VALUES (?,?,?,'issued')");
        $stmt->execute([$bookingId, $fileNumber, $issueDate]);
        return (int)$this->pdo->lastInsertId();
    }

    public function updateTempFilePdf(int $id, string $path): void
    {
        $this->pdo->prepare('UPDATE temporary_files SET pdf_path=? WHERE id=?')->execute([$path, $id]);
    }

    // Builder Files
    public function getBuilderFile(int $bookingId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM builder_files WHERE booking_id=? LIMIT 1');
        $stmt->execute([$bookingId]);
        return $stmt->fetch() ?: null;
    }

    public function createBuilderFile(int $bookingId, int $tempFileId, string $fileNumber, string $issueDate): int
    {
        $stmt = $this->pdo->prepare("INSERT INTO builder_files (booking_id,temporary_file_id,file_number,issue_date,status) VALUES (?,?,?,?,'issued')");
        $stmt->execute([$bookingId, $tempFileId, $fileNumber, $issueDate]);
        return (int)$this->pdo->lastInsertId();
    }

    public function updateBuilderFilePdf(int $id, string $path): void
    {
        $this->pdo->prepare('UPDATE builder_files SET pdf_path=? WHERE id=?')->execute([$path, $id]);
    }
}
