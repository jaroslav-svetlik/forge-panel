package handlers

import (
	"errors"

	"forgepanel/internal/domains/models"
	"forgepanel/internal/domains/services"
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
	router.Get("/", h.listDomains)
	router.Post("/", h.createDomain)
}

func (h *Handler) listDomains(c *fiber.Ctx) error {
	domains, err := h.service.List(c.UserContext())
	if err != nil {
		return httpx.Error(c, fiber.StatusInternalServerError, "failed to list domains", err.Error())
	}

	return httpx.JSON(c, fiber.StatusOK, domains)
}

func (h *Handler) createDomain(c *fiber.Ctx) error {
	var request models.CreateDomainRequest
	if err := c.BodyParser(&request); err != nil {
		return httpx.Error(c, fiber.StatusBadRequest, "invalid request body", nil)
	}

	domain, err := h.service.Create(c.UserContext(), request)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrInvalidDomain):
			return httpx.Error(c, fiber.StatusBadRequest, "invalid domain format", nil)
		case errors.Is(err, services.ErrInvalidPHPVersion):
			return httpx.Error(c, fiber.StatusBadRequest, "invalid PHP version", nil)
		case errors.Is(err, services.ErrDuplicateDomain):
			return httpx.Error(c, fiber.StatusConflict, "domain already exists", nil)
		default:
			if domain.ID != 0 {
				return httpx.Error(c, fiber.StatusInternalServerError, "domain provisioning failed", domain)
			}

			return httpx.Error(c, fiber.StatusInternalServerError, "failed to create domain", err.Error())
		}
	}

	return httpx.JSON(c, fiber.StatusCreated, domain)
}
