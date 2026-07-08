<?php
namespace App\models;

class CustomerModel
{
    public function __construct(private \PDO $pdo) {}

    public function getAll(string $search = ''): array
    {
        if ($search) {
            $s = "%$search%";
            $stmt = $this->pdo->prepare('SELECT * FROM customers WHERE full_name LIKE ? OR cnic LIKE ? OR phone_primary LIKE ? ORDER BY full_name');
            $stmt->execute([$s,$s,$s]);
        } else {
            $stmt = $this->pdo->query('SELECT * FROM customers ORDER BY full_name');
        }
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM customers WHERE id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function findByCnic(string $cnic): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM customers WHERE cnic=? LIMIT 1');
        $stmt->execute([$cnic]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $cols = ['full_name','father_husband_name','cnic','dob','phone_primary','phone_alternate','email','address','city','nominee_name','nominee_cnic','nominee_relation','photo','cnic_front','cnic_back'];
        $present = array_filter($cols, fn($c) => isset($data[$c]));
        $stmt = $this->pdo->prepare('INSERT INTO customers ('.implode(',', $present).') VALUES ('.implode(',', array_fill(0, count($present), '?')).')');
        $stmt->execute(array_values(array_map(fn($c) => $data[$c], $present)));
        return (int)$this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $cols = ['full_name','father_husband_name','cnic','dob','phone_primary','phone_alternate','email','address','city','nominee_name','nominee_cnic','nominee_relation','photo','cnic_front','cnic_back'];
        $fields = []; $values = [];
        foreach ($cols as $c) {
            if (array_key_exists($c, $data)) { $fields[] = "$c=?"; $values[] = $data[$c]; }
        }
        if (empty($fields)) return false;
        $values[] = $id;
        return $this->pdo->prepare('UPDATE customers SET '.implode(',', $fields).' WHERE id=?')->execute($values);
    }

    public function cnicExists(string $cnic, int $excludeId = 0): bool
    {
        $stmt = $this->pdo->prepare('SELECT id FROM customers WHERE cnic=? AND id!=? LIMIT 1');
        $stmt->execute([$cnic, $excludeId]);
        return (bool)$stmt->fetch();
    }
}
