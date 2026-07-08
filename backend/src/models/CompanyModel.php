<?php
namespace App\models;

class CompanyModel
{
    public function __construct(private \PDO $pdo) {}

    public function get(): ?array
    {
        return $this->pdo->query('SELECT * FROM company_settings LIMIT 1')->fetch() ?: null;
    }

    public function save(array $data): bool
    {
        $existing = $this->get();
        $fields = ['name','registration_number','ntn','strn','address','city','province','country','phone','phone_alternate','email','website','tagline'];
        if (!empty($data['logo'])) $fields[] = 'logo';

        if ($existing) {
            $sets = array_map(fn($f) => "$f = ?", array_filter($fields, fn($f) => isset($data[$f])));
            $vals = array_values(array_filter(array_map(fn($f) => $data[$f] ?? null, $fields), fn($v) => $v !== null));
            if (empty($sets)) return true;
            $vals[] = $existing['id'];
            $stmt = $this->pdo->prepare('UPDATE company_settings SET ' . implode(',', $sets) . ' WHERE id = ?');
            return $stmt->execute($vals);
        }

        $colFields = array_filter($fields, fn($f) => isset($data[$f]));
        $cols = implode(',', $colFields);
        $placeholders = implode(',', array_fill(0, count($colFields), '?'));
        $vals = array_values(array_map(fn($f) => $data[$f], $colFields));
        $stmt = $this->pdo->prepare("INSERT INTO company_settings ($cols) VALUES ($placeholders)");
        return $stmt->execute($vals);
    }
}
