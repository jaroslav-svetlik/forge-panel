package handlers

import (
	"errors"

	"forgepanel/internal/auth/models"
	"forgepanel/internal/auth/services"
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
	router.Post("/login", h.login)
}

func (h *Handler) login(c *fiber.Ctx) error {
	var request models.LoginRequest
	if err := c.BodyParser(&request); err != nil {
		return httpx.Error(c, fiber.StatusBadRequest, "invalid request body", nil)
	}

	response, err := h.service.Login(c.UserContext(), request)
	if err != nil {
		if errors.Is(err, services.ErrInvalidCredentials) {
			return httpx.Error(c, fiber.StatusUnauthorized, "invalid email or password", nil)
		}

		return httpx.Error(c, fiber.StatusInternalServerError, "login failed", err.Error())
	}

	return httpx.JSON(c, fiber.StatusOK, response)
}
