package middleware

import (
	"strings"

	authservices "forgepanel/internal/auth/services"
	"forgepanel/pkg/httpx"

	"github.com/gofiber/fiber/v2"
)

func Protected(jwtManager *authservices.JWTManager) fiber.Handler {
	return func(c *fiber.Ctx) error {
		authorization := c.Get("Authorization")
		if authorization == "" {
			return httpx.Error(c, fiber.StatusUnauthorized, "missing authorization header", nil)
		}

		parts := strings.SplitN(authorization, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "bearer") {
			return httpx.Error(c, fiber.StatusUnauthorized, "invalid authorization header", nil)
		}

		claims, err := jwtManager.ParseToken(parts[1])
		if err != nil {
			return httpx.Error(c, fiber.StatusUnauthorized, "invalid or expired token", nil)
		}

		c.Locals("auth", claims)
		return c.Next()
	}
}
