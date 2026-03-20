package api

import (
	"forgepanel/internal/auth/handlers"
	authservices "forgepanel/internal/auth/services"
	"forgepanel/internal/config"
	dashboardhandlers "forgepanel/internal/dashboard/handlers"
	domainhandlers "forgepanel/internal/domains/handlers"
	"forgepanel/internal/middleware"
	systemhandlers "forgepanel/internal/system/handlers"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/recover"
)

type Dependencies struct {
	Config           config.Config
	JWTManager       *authservices.JWTManager
	AuthHandler      *handlers.Handler
	DomainHandler    *domainhandlers.Handler
	DashboardHandler *dashboardhandlers.Handler
	SystemHandler    *systemhandlers.Handler
}

func NewApp(deps Dependencies) *fiber.App {
	app := fiber.New(fiber.Config{
		AppName:      "ForgePanel",
		ServerHeader: "forgepanel",
	})

	app.Use(recover.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: deps.Config.CORSAllowOrigin,
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET,POST,OPTIONS",
	}))

	apiGroup := app.Group("/api")
	deps.SystemHandler.Register(apiGroup.Group("/system"))
	deps.AuthHandler.Register(apiGroup.Group("/auth"))

	protected := apiGroup.Group("", middleware.Protected(deps.JWTManager))
	deps.DashboardHandler.Register(protected.Group("/dashboard"))
	deps.DomainHandler.Register(protected.Group("/domains"))

	return app
}
