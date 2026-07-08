<?php
namespace App\core;

use App\utils\Response;

class Router
{
    private array $routes = [];
    private string $requestMethod;
    private string $requestUri;

    public function __construct()
    {
        $this->requestMethod = $_SERVER['REQUEST_METHOD'];
        $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $scriptDir = dirname($_SERVER['SCRIPT_NAME']);
        if ($scriptDir !== '/' && strpos($uri, $scriptDir) === 0) {
            $uri = substr($uri, strlen($scriptDir));
        }
        $this->requestUri = $uri ?: '/';
    }

    public function get(string $path, callable $callback): void    { $this->addRoute('GET',    $path, $callback); }
    public function post(string $path, callable $callback): void   { $this->addRoute('POST',   $path, $callback); }
    public function put(string $path, callable $callback): void    { $this->addRoute('PUT',    $path, $callback); }
    public function delete(string $path, callable $callback): void { $this->addRoute('DELETE', $path, $callback); }

    private function addRoute(string $method, string $path, callable $callback): void
    {
        $pattern = preg_replace('/\{([a-zA-Z0-9_]+)\}/', '(?P<$1>[^/]+)', $path);
        $pattern = '#^' . $pattern . '/?$#';
        $this->routes[] = ['method' => $method, 'pattern' => $pattern, 'callback' => $callback];
    }

    public function resolve(): void
    {
        foreach ($this->routes as $route) {
            if ($route['method'] === $this->requestMethod && preg_match($route['pattern'], $this->requestUri, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
                call_user_func_array($route['callback'], $params);
                return;
            }
        }
        Response::notFound('Route not found');
    }
}
