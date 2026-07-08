<?php
namespace App\models;

class ProjectModel
{
    public function __construct(private \PDO $pdo) {}

    public function getAll(): array
    {
        return $this->pdo->query('SELECT p.*, (SELECT COUNT(*) FROM blocks b WHERE b.project_id=p.id) as block_count, (SELECT COUNT(*) FROM plots pl WHERE pl.project_id=p.id) as plot_count FROM projects p ORDER BY p.created_at DESC')->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM projects WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare('INSERT INTO projects (name,location,total_area,area_unit,city,description,status,start_date,map_image) VALUES (?,?,?,?,?,?,?,?,?)');
        $stmt->execute([$data['name'],$data['location']??null,$data['total_area']??null,$data['area_unit']??'marla',$data['city']??null,$data['description']??null,$data['status']??'planning',$data['start_date']??null,$data['map_image']??null]);
        return (int)$this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $fields = [];
        $values = [];
        foreach (['name','location','total_area','area_unit','city','description','status','start_date','map_image'] as $f) {
            if (array_key_exists($f, $data)) { $fields[] = "$f=?"; $values[] = $data[$f]; }
        }
        if (empty($fields)) return false;
        $values[] = $id;
        return $this->pdo->prepare('UPDATE projects SET '.implode(',', $fields).' WHERE id=?')->execute($values);
    }
}
