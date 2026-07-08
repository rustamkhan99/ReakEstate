<?php
namespace App\models;

class PlotModel
{
    public function __construct(private \PDO $pdo) {}

    public function getByBlock(int $blockId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM plots WHERE block_id=? ORDER BY plot_number');
        $stmt->execute([$blockId]);
        return $stmt->fetchAll();
    }

    public function getByProject(int $projectId, array $filters = []): array
    {
        $sql = 'SELECT pl.*, b.name as block_name FROM plots pl JOIN blocks b ON pl.block_id=b.id WHERE pl.project_id=?';
        $params = [$projectId];
        if (!empty($filters['status']))    { $sql .= ' AND pl.status=?';    $params[] = $filters['status']; }
        if (!empty($filters['block_id']))  { $sql .= ' AND pl.block_id=?';  $params[] = $filters['block_id']; }
        if (!empty($filters['plot_type'])) { $sql .= ' AND pl.plot_type=?'; $params[] = $filters['plot_type']; }
        $sql .= ' ORDER BY b.name, pl.plot_number';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT pl.*, b.name as block_name, p.name as project_name FROM plots pl JOIN blocks b ON pl.block_id=b.id JOIN projects p ON pl.project_id=p.id WHERE pl.id=? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function create(array $data): int
    {
        $type = $data['plot_type'] ?? 'residential';
        $status = in_array($type, ['park','mosque','road']) ? 'reserved' : ($data['status'] ?? 'available');
        $stmt = $this->pdo->prepare('INSERT INTO plots (project_id,block_id,plot_number,plot_type,size,size_unit,dimensions,corner_plot,status,full_price,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
        $stmt->execute([$data['project_id'],$data['block_id'],$data['plot_number'],$type,$data['size']??null,$data['size_unit']??'marla',$data['dimensions']??null,(int)($data['corner_plot']??0),$status,$data['full_price']??0,$data['notes']??null]);
        return (int)$this->pdo->lastInsertId();
    }

    public function bulkCreate(array $common, string $prefix, int $from, int $to, int $padLength): array
    {
        $type   = $common['plot_type'] ?? 'residential';
        $status = in_array($type, ['park','mosque','road']) ? 'reserved' : 'available';
        $stmt   = $this->pdo->prepare('INSERT INTO plots (project_id,block_id,plot_number,plot_type,size,size_unit,dimensions,corner_plot,status,full_price,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
        $created = [];
        for ($i = $from; $i <= $to; $i++) {
            $plotNumber = $prefix . str_pad($i, $padLength, '0', STR_PAD_LEFT);
            $stmt->execute([
                $common['project_id'],
                $common['block_id'],
                $plotNumber,
                $type,
                $common['size'] ?? null,
                $common['size_unit'] ?? 'marla',
                $common['dimensions'] ?? null,
                0,
                $status,
                $common['full_price'] ?? 0,
                $common['notes'] ?? null,
            ]);
            $created[] = $plotNumber;
        }
        return $created;
    }

    public function update(int $id, array $data): bool
    {
        $fields = []; $values = [];
        foreach (['plot_number','plot_type','size','size_unit','dimensions','corner_plot','status','full_price','notes'] as $f) {
            if (array_key_exists($f, $data)) { $fields[] = "$f=?"; $values[] = $data[$f]; }
        }
        if (empty($fields)) return false;
        $values[] = $id;
        return $this->pdo->prepare('UPDATE plots SET '.implode(',', $fields).' WHERE id=?')->execute($values);
    }

    public function updateStatus(int $id, string $status): bool
    {
        return $this->pdo->prepare('UPDATE plots SET status=? WHERE id=?')->execute([$status, $id]);
    }
}
