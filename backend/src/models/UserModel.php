<?php
namespace App\models;

class UserModel
{
    public function __construct(private \PDO $pdo) {}

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        return $stmt->fetch() ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id,name,email,role,status,created_at FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function getAll(): array
    {
        return $this->pdo->query('SELECT id,name,email,role,status,created_at FROM users ORDER BY created_at DESC')->fetchAll();
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare('INSERT INTO users (name,email,password,role,status) VALUES (?,?,?,?,?)');
        $stmt->execute([$data['name'], $data['email'], password_hash($data['password'], PASSWORD_BCRYPT), $data['role'] ?? 'data_entry', $data['status'] ?? 'active']);
        return (int)$this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $fields = [];
        $values = [];
        foreach (['name','email','role','status'] as $f) {
            if (isset($data[$f])) { $fields[] = "$f = ?"; $values[] = $data[$f]; }
        }
        if (!empty($data['password'])) { $fields[] = 'password = ?'; $values[] = password_hash($data['password'], PASSWORD_BCRYPT); }
        if (empty($fields)) return false;
        $values[] = $id;
        $stmt = $this->pdo->prepare('UPDATE users SET ' . implode(',', $fields) . ' WHERE id = ?');
        return $stmt->execute($values);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->pdo->prepare('DELETE FROM users WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public function emailExists(string $email, int $excludeId = 0): bool
    {
        $stmt = $this->pdo->prepare('SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1');
        $stmt->execute([$email, $excludeId]);
        return (bool)$stmt->fetch();
    }
}
