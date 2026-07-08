<?php
namespace App\utils;

class Response
{
    public static function success($data = [], string $message = 'Success', int $statusCode = 200): void
    {
        http_response_code($statusCode);
        echo json_encode(['success' => true, 'message' => $message, 'data' => $data]);
        exit;
    }

    public static function error(string $message = 'Error', int $statusCode = 400, $errors = null): void
    {
        http_response_code($statusCode);
        $r = ['success' => false, 'message' => $message];
        if ($errors !== null) $r['errors'] = $errors;
        echo json_encode($r);
        exit;
    }

    public static function validationError(array $errors): void { self::error('Validation failed', 422, $errors); }
    public static function notFound(string $message = 'Resource not found'): void { self::error($message, 404); }
    public static function unauthorized(string $message = 'Unauthorized'): void   { self::error($message, 401); }
    public static function forbidden(string $message = 'Forbidden'): void          { self::error($message, 403); }
    public static function serverError(string $message = 'Server error'): void    { self::error($message, 500); }
}
