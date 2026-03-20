package models

import "time"

type Status string

const (
	StatusPending Status = "pending"
	StatusActive  Status = "active"
	StatusFailed  Status = "failed"
)

type WebServer string

const (
	WebServerNginx  WebServer = "nginx"
	WebServerApache WebServer = "apache"
)

type DatabaseEngine string

const (
	DatabaseEngineMySQL   DatabaseEngine = "mysql"
	DatabaseEngineMariaDB DatabaseEngine = "mariadb"
)

type Domain struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	DomainName     string         `gorm:"size:255;uniqueIndex;not null" json:"domainName"`
	RootPath       string         `gorm:"size:255;not null" json:"rootPath"`
	WebServer      WebServer      `gorm:"size:32;not null;default:'nginx'" json:"webServer"`
	DatabaseEngine DatabaseEngine `gorm:"size:32;not null;default:'mariadb'" json:"databaseEngine"`
	PHPVersion     string         `gorm:"size:32;not null" json:"phpVersion"`
	SSLEnabled     bool           `gorm:"not null;default:false" json:"sslEnabled"`
	Status         Status         `gorm:"size:32;not null;default:'pending'" json:"status"`
	CreatedAt      time.Time      `json:"createdAt"`
	UpdatedAt      time.Time      `json:"updatedAt"`
}

type CreateDomainRequest struct {
	DomainName string `json:"domainName"`
	PHPVersion string `json:"phpVersion"`
	SSLEnabled bool   `json:"sslEnabled"`
}
