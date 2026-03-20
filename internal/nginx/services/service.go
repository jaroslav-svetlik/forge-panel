package services

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"path/filepath"
	"text/template"

	domainmodels "forgepanel/internal/domains/models"
	nginxmodels "forgepanel/internal/nginx/models"
	systemmodels "forgepanel/internal/system/models"
)

const nginxTemplate = `server {
    listen 80;
    server_name {{ .DomainName }};

    root {{ .RootPath }};
    index index.php index.html index.htm;

    access_log /var/log/nginx/{{ .DomainName }}.access.log;
    error_log /var/log/nginx/{{ .DomainName }}.error.log;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php{{ .PHPVersion }}-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}`

type Service interface {
	GenerateConfig(ctx context.Context, domain domainmodels.Domain) (string, error)
	EnableSite(ctx context.Context, domain domainmodels.Domain) error
	TestConfig(ctx context.Context) error
	Reload(ctx context.Context) error
}

type NginxService struct {
	runner             systemmodels.CommandRunner
	sitesAvailablePath string
	sitesEnabledPath   string
	nginxBinary        string
	systemctlBinary    string
	mockMode           bool
}

func NewService(
	runner systemmodels.CommandRunner,
	sitesAvailablePath string,
	sitesEnabledPath string,
	nginxBinary string,
	systemctlBinary string,
	mockMode bool,
) *NginxService {
	return &NginxService{
		runner:             runner,
		sitesAvailablePath: sitesAvailablePath,
		sitesEnabledPath:   sitesEnabledPath,
		nginxBinary:        nginxBinary,
		systemctlBinary:    systemctlBinary,
		mockMode:           mockMode,
	}
}

func (s *NginxService) GenerateConfig(ctx context.Context, domain domainmodels.Domain) (string, error) {
	siteConfig := nginxmodels.SiteConfig{
		DomainName: domain.DomainName,
		RootPath:   domain.RootPath,
		PHPVersion: domain.PHPVersion,
		SSLEnabled: domain.SSLEnabled,
	}

	tpl, err := template.New("nginx-site").Parse(nginxTemplate)
	if err != nil {
		return "", err
	}

	var output bytes.Buffer
	if err := tpl.Execute(&output, siteConfig); err != nil {
		return "", err
	}

	configPath := filepath.Join(s.sitesAvailablePath, domain.DomainName)
	if s.mockMode {
		return configPath, nil
	}

	tmpFile, err := os.CreateTemp("", "forgepanel-nginx-*.conf")
	if err != nil {
		return "", fmt.Errorf("create temp nginx config: %w", err)
	}
	defer os.Remove(tmpFile.Name())

	if _, err := tmpFile.Write(output.Bytes()); err != nil {
		_ = tmpFile.Close()
		return "", fmt.Errorf("write temp nginx config: %w", err)
	}

	if err := tmpFile.Close(); err != nil {
		return "", fmt.Errorf("close temp nginx config: %w", err)
	}

	if _, err := s.runner.Run(ctx, "write_nginx_config", "install", "-m", "0644", tmpFile.Name(), configPath); err != nil {
		return "", fmt.Errorf("install nginx config: %w", err)
	}

	return configPath, nil
}

func (s *NginxService) EnableSite(ctx context.Context, domain domainmodels.Domain) error {
	sourcePath := filepath.Join(s.sitesAvailablePath, domain.DomainName)
	targetPath := filepath.Join(s.sitesEnabledPath, domain.DomainName)

	_, err := s.runner.Run(ctx, "enable_site", "ln", "-sfn", sourcePath, targetPath)
	return err
}

func (s *NginxService) TestConfig(ctx context.Context) error {
	_, err := s.runner.Run(ctx, "test_nginx_config", s.nginxBinary, "-t")
	return err
}

func (s *NginxService) Reload(ctx context.Context) error {
	_, err := s.runner.Run(ctx, "reload_nginx", s.systemctlBinary, "reload", "nginx")
	return err
}
