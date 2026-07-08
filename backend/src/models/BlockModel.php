<?php
namespace App\models;

class BlockModel
{
    public function __construct(private \PDO $pdo) {}

    public function getByProject(int $projectId): array
    {
        $stmt = $this->pdo->prepare('SELECT b.*, (SELECT COUNT(*) FROM plots pl WHERE pl.block_id=b.id) as plot_count FROM blocks b WHERE b.project_id=? ORDER BY b.name');
        $stmt->execute([$projectId]);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM blocks WHERE id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare('INSERT INTO blocks (project_id,name,description,status) VALUES (?,?,?,?)');
        $stmt->execute([$data['project_id'],$data['name'],$data['description']??null,$data['status']??'active']);
        return (int)$this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->pdo->prepare('UPDATE blocks SET name=?,description=?,status=? WHERE id=?');
        return $stmt->execute([$data['name'],$data['description']??null,$data['status']??'active',$id]);
    }

    public function delete(int $id): bool
    {
        return $this->pdo->prepare('DELETE FROM blocks WHERE id=?')->execute([$id]);
    }
}
