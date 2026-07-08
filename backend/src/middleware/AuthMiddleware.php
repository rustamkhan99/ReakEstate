<?php
namespace App\middleware;

use App\utils\JwtHandler;
use App\utils\Response;

class AuthMiddleware
{
    public static function authenticate(): array
    {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if (!preg_match('/Bearer\s+(\S+)/', $authHeader, $matches)) {
            Response::unauthorized('Missing or invalid authorization token');
        }
        try {
            $jwt     = new JwtHandler();
            $decoded = $jwt->decode($matches[1]);
            return (array) $decoded;
        } catch (\Exception $e) {
            Response::unauthorized('Invalid or expired token');
        }
    }

    public static function requireRole(array $user, array $allowedRoles): void
    {
        if (!in_array($user['role'] ?? '', $allowedRoles)) {
            Response::forbidden('Insufficient permissions');
        }
    }

    public static function canDelete(array $user): void
    {
        self::requireRole($user, ['admin', 'super_admin']);
    }

    public static function canEdit(array $user): void
    {
        self::requireRole($user, ['manager', 'admin', 'super_admin']);
    }
}
