<?php
return [
    'secret'    => $_ENV['JWT_SECRET'] ?? 'change_this_secret',
    'expire'    => (int)($_ENV['JWT_EXPIRE'] ?? 86400),
    'algorithm' => 'HS256',
    'issuer'    => 'real_estate_api',
];
