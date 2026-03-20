package main

import (
	"context"
	"log/slog"
	"os"

	apacheservices "forgepanel/internal/apache/services"
	"forgepanel/internal/api"
	authhandlers "forgepanel/internal/auth/handlers"
	authservices "forgepanel/internal/auth/services"
	"forgepanel/internal/config"
	dashboardhandlers "forgepanel/internal/dashboard/handlers"
	dashboardservices "forgepanel/internal/dashboard/services"
	"forgepanel/internal/database"
	domainhandlers "forgepanel/internal/domains/handlers"
	domainmodels "forgepanel/internal/domains/models"
	domainservices "forgepanel/internal/domains/services"
	filesystemservices "forgepanel/internal/filesystem/services"
	nginxservices "forgepanel/internal/nginx/services"
	systemhandlers "forgepanel/internal/system/handlers"
	systemservices "forgepanel/internal/system/services"
)

func main() {
	logger := slog.New(slog.NewTextHandler(os.Stdout, nil))
	cfg := config.Load()

	db, err := database.Connect(cfg)
	if err != nil {
		logger.Error("database connection failed", "error", err)
		os.Exit(1)
	}

	if err := database.AutoMigrate(db); err != nil {
		logger.Error("database migration failed", "error", err)
		os.Exit(1)
	}

	jwtManager := authservices.NewJWTManager(cfg.JWTSecret, cfg.JWTExpiresIn)
	authService := authservices.NewService(db, jwtManager)

	if err := authService.EnsureDefaultAdmin(context.Background(), cfg.AdminEmail, cfg.AdminPassword); err != nil {
		logger.Error("admin bootstrap failed", "error", err)
		os.Exit(1)
	}

	commandRunner := systemservices.NewShellRunner(cfg.SystemCommandTimeout, cfg.SystemMockMode, cfg.SystemUseSudo, cfg.SystemSudoBinary)
	statsService := systemservices.NewStatsService(cfg.SystemStatsDiskPath)
	filesystemService := filesystemservices.NewService(commandRunner, cfg.WebRootOwner, cfg.WebRootGroup)
	nginxService := nginxservices.NewService(
		commandRunner,
		cfg.NginxSitesAvailablePath,
		cfg.NginxSitesEnabledPath,
		cfg.NginxBinary,
		cfg.SystemctlBinary,
		cfg.SystemMockMode,
	)
	apacheService := apacheservices.NewService(
		commandRunner,
		cfg.ApacheSitesAvailablePath,
		cfg.ApacheSitesEnabledPath,
		cfg.ApacheBinary,
		cfg.ApachectlBinary,
		cfg.A2enSiteBinary,
		cfg.SystemctlBinary,
		cfg.SystemMockMode,
	)
	provisioningService := systemservices.NewProvisioningService(filesystemService, map[domainmodels.WebServer]systemservices.WebServerService{
		domainmodels.WebServerNginx:  nginxService,
		domainmodels.WebServerApache: apacheService,
	})
	domainService := domainservices.NewService(
		db,
		provisioningService,
		cfg.DomainRootBasePath,
		domainmodels.WebServer(cfg.DefaultWebServer),
		domainmodels.DatabaseEngine(cfg.DefaultDatabaseEngine),
	)
	dashboardService := dashboardservices.NewService(db, cfg.SystemMockMode, statsService)
	healthService := systemservices.NewHealthService(cfg.SystemMockMode)

	app := api.NewApp(api.Dependencies{
		Config:           cfg,
		JWTManager:       jwtManager,
		AuthHandler:      authhandlers.NewHandler(authService),
		DomainHandler:    domainhandlers.NewHandler(domainService),
		DashboardHandler: dashboardhandlers.NewHandler(dashboardService),
		SystemHandler:    systemhandlers.NewHandler(healthService),
	})

	logger.Info("server starting", "address", cfg.ServerAddress, "mock_mode", cfg.SystemMockMode)

	if err := app.Listen(cfg.ServerAddress); err != nil {
		logger.Error("server stopped", "error", err)
		os.Exit(1)
	}
}
