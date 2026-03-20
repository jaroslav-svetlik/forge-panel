package services

import (
	"context"
	"errors"
	"path/filepath"
	"regexp"
	"strings"

	"forgepanel/internal/domains/models"
	"forgepanel/pkg/validate"

	"gorm.io/gorm"
)

var (
	ErrDuplicateDomain   = errors.New("domain already exists")
	ErrInvalidDomain     = errors.New("invalid domain")
	ErrInvalidPHPVersion = errors.New("invalid PHP version")
)

var phpVersionPattern = regexp.MustCompile(`^\d+\.\d+$`)

type DomainProvisioner interface {
	ProvisionDomain(ctx context.Context, domain models.Domain) error
}

type Service struct {
	db                    *gorm.DB
	provisioner           DomainProvisioner
	domainRootDir         string
	defaultWebServer      models.WebServer
	defaultDatabaseEngine models.DatabaseEngine
}

func NewService(
	db *gorm.DB,
	provisioner DomainProvisioner,
	domainRootDir string,
	defaultWebServer models.WebServer,
	defaultDatabaseEngine models.DatabaseEngine,
) *Service {
	return &Service{
		db:                    db,
		provisioner:           provisioner,
		domainRootDir:         domainRootDir,
		defaultWebServer:      sanitizeWebServer(defaultWebServer),
		defaultDatabaseEngine: sanitizeDatabaseEngine(defaultDatabaseEngine),
	}
}

func (s *Service) List(ctx context.Context) ([]models.Domain, error) {
	var domains []models.Domain
	err := s.db.WithContext(ctx).
		Order("created_at DESC").
		Find(&domains).
		Error

	return domains, err
}

func (s *Service) Create(ctx context.Context, request models.CreateDomainRequest) (models.Domain, error) {
	canonicalDomain, err := validate.CanonicalDomain(request.DomainName)
	if err != nil {
		return models.Domain{}, ErrInvalidDomain
	}

	phpVersion := strings.TrimSpace(request.PHPVersion)
	if phpVersion == "" {
		phpVersion = "8.2"
	}

	if !phpVersionPattern.MatchString(phpVersion) {
		return models.Domain{}, ErrInvalidPHPVersion
	}

	var existing models.Domain
	err = s.db.WithContext(ctx).Where("domain_name = ?", canonicalDomain).First(&existing).Error
	if err == nil {
		return models.Domain{}, ErrDuplicateDomain
	}

	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return models.Domain{}, err
	}

	domain := models.Domain{
		DomainName:     canonicalDomain,
		RootPath:       filepath.Join(s.domainRootDir, canonicalDomain),
		WebServer:      s.defaultWebServer,
		DatabaseEngine: s.defaultDatabaseEngine,
		PHPVersion:     phpVersion,
		SSLEnabled:     request.SSLEnabled,
		Status:         models.StatusPending,
	}

	if err := s.db.WithContext(ctx).Create(&domain).Error; err != nil {
		return models.Domain{}, err
	}

	if err := s.provisioner.ProvisionDomain(ctx, domain); err != nil {
		domain.Status = models.StatusFailed
		_ = s.db.WithContext(ctx).
			Model(&domain).
			Update("status", models.StatusFailed).
			Error
		return domain, err
	}

	domain.Status = models.StatusActive
	if err := s.db.WithContext(ctx).
		Model(&domain).
		Update("status", models.StatusActive).
		Error; err != nil {
		return domain, err
	}

	return domain, nil
}

func sanitizeWebServer(webServer models.WebServer) models.WebServer {
	switch webServer {
	case models.WebServerNginx, models.WebServerApache:
		return webServer
	default:
		return models.WebServerNginx
	}
}

func sanitizeDatabaseEngine(databaseEngine models.DatabaseEngine) models.DatabaseEngine {
	switch databaseEngine {
	case models.DatabaseEngineMySQL, models.DatabaseEngineMariaDB:
		return databaseEngine
	default:
		return models.DatabaseEngineMariaDB
	}
}
