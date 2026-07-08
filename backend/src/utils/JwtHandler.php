<?php
namespace App\utils;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class JwtHandler
{
    private string $secret;
    private int $expire;
    private string $algorithm;
    private string $issuer;

    public function __construct()
    {
        $config = require __DIR__ . '/../config/jwt.php';
        $this->secret    = $config['secret'];
        $this->expire    = $config['expire'];
        $this->algorithm = $config['algorithm'];
        $this->issuer    = $config['issuer'];
    }

    public function encode(array $payload): string
    {
        $payload['iat'] = time();
        $payload['exp'] = time() + $this->expire;
        $payload['iss'] = $this->issuer;
        return JWT::encode($payload, $this->secret, $this->algorithm);
    }

    public function decode(string $token): object
    {
        try {
            return JWT::decode($token, new Key($this->secret, $this->algorithm));
        } catch (\Exception $e) {
            throw new \Exception('Invalid token: ' . $e->getMessage());
        }
    }
}
