package handlers

import (
	"forgepanel/internal/dashboard/services"
	"forgepanel/pkg/httpx"

	"github.com/gofiber/fiber/v2"
)

type Handler struct {
	service *services.Service
}

func NewHandler(service *services.Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Register(router fiber.Router) {
	router.Get("/", h.summary)
}

func (h *Handler) summary(c *fiber.Ctx) error {
	summary, err := h.service.Summary(c.UserContext())
	if err != nil {
		return httpx.Error(c, fiber.StatusInternalServerError, "failed to load dashboard", err.Error())
	}

	return httpx.JSON(c, fiber.StatusOK, summary)
}
