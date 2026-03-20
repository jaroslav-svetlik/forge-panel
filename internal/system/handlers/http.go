package handlers

import (
	"forgepanel/internal/system/services"
	"forgepanel/pkg/httpx"

	"github.com/gofiber/fiber/v2"
)

type Handler struct {
	service *services.HealthService
}

func NewHandler(service *services.HealthService) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Register(router fiber.Router) {
	router.Get("/health", h.health)
}

func (h *Handler) health(c *fiber.Ctx) error {
	return httpx.JSON(c, fiber.StatusOK, h.service.Status())
}
