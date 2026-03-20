package services

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"path/filepath"
	"text/template"

	domainmodels "forgepanel/internal/domains/models"
	systemmodels "forgepanel/internal/system/models"
)

const apacheTemplate = `<VirtualHost *:80>
    ServerName {{ .DomainName }}
    DocumentRoot {{ .RootPath }}
    DirectoryIndex index.php index.html index.htm

    ErrorLog ${APACHE_LOG_DIR}/{{ .DomainName }}.error.log
    CustomLog ${APACHE_LOG_DIR}/{{ .DomainName }}.access.log combined

    <Directory {{ .RootPath }}>
        AllowOverride All
        Require all granted
        Options FollowSymLinks
    </Directory>

    <FilesMatch \.php$>
        SetHandler "proxy:unix:/run/php/php{{ .PHPVersion }}-fpm.sock|fcgi://localhost/"
    </FilesMatch>
</VirtualHost>
`

type Service interface {
	GenerateConfig(ctx context.Context, domain domainmodels.Domain) (string, error)
	EnableSite(ctx context.Context, domain domainmodels.Domain) error
	TestConfig(ctx context.Context) error
	Reload(ctx context.Context) error
}

type ApacheService struct {
	runner             systemmodels.CommandRunner
	sitesAvailablePath string
	sitesEnabledPath   string
	apacheBinary       string
	apachectlBinary    string
	a2enSiteBinary     string
	systemctlBinary    string
	mockMode           bool
}

func NewService(
	runner systemmodels.CommandRunner,
	sitesAvailablePath string,
	sitesEnabledPath string,
	apacheBinary string,
	apachectlBinary string,
	a2enSiteBinary string,
	systemctlBinary string,
	mockMode bool,
) *ApacheService {
	return &ApacheService{
		runner:             runner,
		sitesAvailablePath: sitesAvailablePath,
		sitesEnabledPath:   sitesEnabledPath,
		apacheBinary:       apacheBinary,
		apachectlBinary:    apachectlBinary,
		a2enSiteBinary:     a2enSiteBinary,
		systemctlBinary:    systemctlBinary,
		mockMode:           mockMode,
	}
}

func (s *ApacheService) GenerateConfig(ctx context.Context, domain domainmodels.Domain) (string, error) {
	tpl, err := template.New("apache-site").Parse(apacheTemplate)
	if err != nil {
		return "", err
	}

	var output bytes.Buffer
	if err := tpl.Execute(&output, domain); err != nil {
		return "", err
	}

	configPath := filepath.Join(s.sitesAvailablePath, apacheConfigName(domain))
	if s.mockMode {
		return configPath, nil
	}

	tmpFile, err := os.CreateTemp("", "forgepanel-apache-*.conf")
	if err != nil {
		return "", fmt.Errorf("create temp apache config: %w", err)
	}
	defer os.Remove(tmpFile.Name())

	if _, err := tmpFile.Write(output.Bytes()); err != nil {
		_ = tmpFile.Close()
		return "", fmt.Errorf("write temp apache config: %w", err)
	}

	if err := tmpFile.Close(); err != nil {
		return "", fmt.Errorf("close temp apache config: %w", err)
	}

	if _, err := s.runner.Run(ctx, "write_apache_config", "install", "-m", "0644", tmpFile.Name(), configPath); err != nil {
		return "", fmt.Errorf("install apache config: %w", err)
	}

	return configPath, nil
}

func (s *ApacheService) EnableSite(ctx context.Context, domain domainmodels.Domain) error {
	if s.mockMode {
		targetPath := filepath.Join(s.sitesEnabledPath, apacheConfigName(domain))
		_, err := s.runner.Run(ctx, "enable_apache_site", "ln", "-sfn", filepath.Join(s.sitesAvailablePath, apacheConfigName(domain)), targetPath)
		return err
	}

	_, err := s.runner.Run(ctx, "enable_apache_site", s.a2enSiteBinary, apacheConfigName(domain))
	return err
}

func (s *ApacheService) TestConfig(ctx context.Context) error {
	command := s.apachectlBinary
	args := []string{"configtest"}
	if s.mockMode && s.apacheBinary != "" {
		command = s.apacheBinary
		args = []string{"-t"}
	}

	_, err := s.runner.Run(ctx, "test_apache_config", command, args...)
	return err
}

func (s *ApacheService) Reload(ctx context.Context) error {
	_, err := s.runner.Run(ctx, "reload_apache", s.systemctlBinary, "reload", "apache2")
	return err
}

func apacheConfigName(domain domainmodels.Domain) string {
	return domain.DomainName + ".conf"
}
