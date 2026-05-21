<?php
// server/config/jwt.php
// Minimal stateless JWT (HS256) — no external libraries required

class JWT {

    private static function base64UrlEncode(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string {
        $padding = strlen($data) % 4;
        if ($padding !== 0) {
            $data .= str_repeat('=', 4 - $padding);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }

    /**
     * Create a signed JWT token.
     *
     * @param array  $payload  Arbitrary claims; add 'exp' (Unix timestamp) for expiry.
     * @param string $secret   HMAC secret — load from env, never hard-code in production.
     */
    public static function create(array $payload, string $secret): string {
        $header    = self::base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload   = self::base64UrlEncode(json_encode($payload));
        $signature = self::base64UrlEncode(
            hash_hmac('sha256', "$header.$payload", $secret, true)
        );
        return "$header.$payload.$signature";
    }

    /**
     * Verify a JWT token and return its payload, or null on failure.
     * Verifies signature and checks 'exp' claim if present.
     *
     * @param string $token
     * @param string $secret
     * @return array|null  Decoded payload on success; null on any failure.
     */
    public static function verify(string $token, string $secret): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$header, $payload, $signature] = $parts;

        // Constant-time comparison prevents timing attacks
        $expected = self::base64UrlEncode(
            hash_hmac('sha256', "$header.$payload", $secret, true)
        );
        if (!hash_equals($expected, $signature)) {
            return null;
        }

        $data = json_decode(self::base64UrlDecode($payload), true);
        if (!is_array($data)) {
            return null;
        }

        // Check token expiry
        if (isset($data['exp']) && $data['exp'] < time()) {
            return null;
        }

        return $data;
    }
}
