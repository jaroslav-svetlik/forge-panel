package services

import (
	"context"
	"fmt"

	domainmodels "forgepanel/internal/domains/models"
	filesystemservices "forgepanel/internal/filesystem/services"
)

type DomainProvisioningService interface {
	ProvisionDomain(ctx context.Context, domain domainmodels.Domain) error
}

type ProvisioningService struct {
	filesystem filesystemservices.Service
	webServers map[domainmodels.WebServer]WebServerService
}

type WebServerService interface {
	GenerateConfig(ctx context.Context, domain domainmodels.Domain) (string, error)
	EnableSite(ctx context.Context, domain domainmodels.Domain) error
	TestConfig(ctx context.Context) error
	Reload(ctx context.Context) error
}

func NewProvisioningService(
	filesystem filesystemservices.Service,
	webServers map[domainmodels.WebServer]WebServerService,
) *ProvisioningService {
	return &ProvisioningService{
		filesystem: filesystem,
		webServers: webServers,
	}
}

func (s *ProvisioningService) ProvisionDomain(ctx context.Context, domain domainmodels.Domain) error {
	webServer, ok := s.webServers[domain.WebServer]
	if !ok {
		return fmt.Errorf("unsupported web server: %s", domain.WebServer)
	}

	if err := s.filesystem.CreateDirectory(ctx, domain.RootPath); err != nil {
		return fmt.Errorf("create root directory: %w", err)
	}

	if err := s.filesystem.EnsureDefaultIndex(ctx, domain.RootPath, domain.DomainName); err != nil {
		return fmt.Errorf("write default index: %w", err)
	}

	if err := s.filesystem.SetPermissions(ctx, domain.RootPath); err != nil {
		return fmt.Errorf("set root permissions: %w", err)
	}

	if err := s.filesystem.SetOwnership(ctx, domain.RootPath); err != nil {
		return fmt.Errorf("set root ownership: %w", err)
	}

	if _, err := webServer.GenerateConfig(ctx, domain); err != nil {
		return fmt.Errorf("generate %s config: %w", domain.WebServer, err)
	}

	if err := webServer.EnableSite(ctx, domain); err != nil {
		return fmt.Errorf("enable %s site: %w", domain.WebServer, err)
	}

	if err := webServer.TestConfig(ctx); err != nil {
		return fmt.Errorf("test %s config: %w", domain.WebServer, err)
	}

	if err := webServer.Reload(ctx); err != nil {
		return fmt.Errorf("reload %s: %w", domain.WebServer, err)
	}

	return nil
}
