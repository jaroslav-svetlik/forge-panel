package httpx

import "github.com/gofiber/fiber/v2"

type errorResponse struct {
	Error   string `json:"error"`
	Details any    `json:"details,omitempty"`
}

func JSON(c *fiber.Ctx, status int, payload any) error {
	return c.Status(status).JSON(payload)
}

func Error(c *fiber.Ctx, status int, message string, details any) error {
	return c.Status(status).JSON(errorResponse{
		Error:   message,
		Details: details,
	})
}
