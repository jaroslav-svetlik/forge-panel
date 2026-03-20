package config

import (
	"os"
	"strconv"
	"time"
)

type Config struct {
	ServerAddress            string
	DatabaseURL              string
	JWTSecret                string
	JWTExpiresIn             time.Duration
	AdminEmail               string
	AdminPassword            string
	SystemMockMode           bool
	SystemUseSudo            bool
	SystemCommandTimeout     time.Duration
	SystemSudoBinary         string
	SystemStatsDiskPath      string
	DomainRootBasePath       string
	DefaultWebServer         string
	DefaultDatabaseEngine    string
	WebRootOwner             string
	WebRootGroup             string
	NginxSitesAvailablePath  string
	NginxSitesEnabledPath    string
	NginxBinary              string
	ApacheSitesAvailablePath string
	ApacheSitesEnabledPath   string
	ApacheBinary             string
	ApachectlBinary          string
	A2enSiteBinary           string
	SystemctlBinary          string
	CORSAllowOrigin          string
}

func Load() Config {
	loadDotEnv()

	return Config{
		ServerAddress:            getEnv("SERVER_ADDRESS", ":52378"),
		DatabaseURL:              getEnv("DATABASE_URL", "postgres://panel:panel@localhost:5432/hosting_panel?sslmode=disable"),
		JWTSecret:                getEnv("JWT_SECRET", "replace-this-secret"),
		JWTExpiresIn:             getEnvDuration("JWT_EXPIRES_IN", 24*time.Hour),
		AdminEmail:               getEnv("ADMIN_EMAIL", "admin@localhost"),
		AdminPassword:            getEnv("ADMIN_PASSWORD", "ChangeMe123!"),
		SystemMockMode:           getEnvBool("SYSTEM_MOCK_MODE", true),
		SystemUseSudo:            getEnvBool("SYSTEM_USE_SUDO", false),
		SystemCommandTimeout:     getEnvDuration("SYSTEM_COMMAND_TIMEOUT", 10*time.Second),
		SystemSudoBinary:         getEnv("SYSTEM_SUDO_BINARY", "sudo"),
		SystemStatsDiskPath:      getEnv("SYSTEM_STATS_DISK_PATH", "/"),
		DomainRootBasePath:       getEnv("DOMAIN_ROOT_BASE_PATH", "/var/www"),
		DefaultWebServer:         getEnv("DEFAULT_WEB_SERVER", "nginx"),
		DefaultDatabaseEngine:    getEnv("DEFAULT_DATABASE_ENGINE", "mariadb"),
		WebRootOwner:             getEnv("WEB_ROOT_OWNER", "www-data"),
		WebRootGroup:             getEnv("WEB_ROOT_GROUP", "www-data"),
		NginxSitesAvailablePath:  getEnv("NGINX_SITES_AVAILABLE_PATH", "/etc/nginx/sites-available"),
		NginxSitesEnabledPath:    getEnv("NGINX_SITES_ENABLED_PATH", "/etc/nginx/sites-enabled"),
		NginxBinary:              getEnv("NGINX_BINARY", "nginx"),
		ApacheSitesAvailablePath: getEnv("APACHE_SITES_AVAILABLE_PATH", "/etc/apache2/sites-available"),
		ApacheSitesEnabledPath:   getEnv("APACHE_SITES_ENABLED_PATH", "/etc/apache2/sites-enabled"),
		ApacheBinary:             getEnv("APACHE_BINARY", "apache2"),
		ApachectlBinary:          getEnv("APACHECTL_BINARY", "apache2ctl"),
		A2enSiteBinary:           getEnv("A2ENSITE_BINARY", "a2ensite"),
		SystemctlBinary:          getEnv("SYSTEMCTL_BINARY", "systemctl"),
		CORSAllowOrigin:          getEnv("CORS_ALLOW_ORIGIN", "http://localhost:3000"),
	}
}

func getEnv(key string, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}

	return fallback
}

func getEnvBool(key string, fallback bool) bool {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}

	parsed, err := strconv.ParseBool(value)
	if err != nil {
		return fallback
	}

	return parsed
}

func getEnvDuration(key string, fallback time.Duration) time.Duration {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}

	parsed, err := time.ParseDuration(value)
	if err != nil {
		return fallback
	}

	return parsed
}
