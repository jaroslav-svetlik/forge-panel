package database

import (
	"forgepanel/internal/auth/models"
	"forgepanel/internal/config"
	domainmodels "forgepanel/internal/domains/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func Connect(cfg config.Config) (*gorm.DB, error) {
	return gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
}

func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&models.User{},
		&domainmodels.Domain{},
	)
}
