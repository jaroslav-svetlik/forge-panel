package services

import (
	"context"
	"strings"
	"time"

	"forgepanel/internal/dashboard/models"
	domainmodels "forgepanel/internal/domains/models"
	systemmodels "forgepanel/internal/system/models"

	"gorm.io/gorm"
)

type SystemStatsProvider interface {
	Snapshot(ctx context.Context) systemmodels.SystemStats
}

type Service struct {
	db          *gorm.DB
	mockMode    bool
	systemStats SystemStatsProvider
}

func NewService(db *gorm.DB, mockMode bool, systemStats SystemStatsProvider) *Service {
	return &Service{
		db:          db,
		mockMode:    mockMode,
		systemStats: systemStats,
	}
}

func (s *Service) Summary(ctx context.Context) (models.Summary, error) {
	var (
		totalDomains   int64
		activeDomains  int64
		pendingDomains int64
		failedDomains  int64
		recentDomains  []domainmodels.Domain
	)

	if err := s.db.WithContext(ctx).Model(&domainmodels.Domain{}).Count(&totalDomains).Error; err != nil {
		return models.Summary{}, err
	}

	if err := s.db.WithContext(ctx).Model(&domainmodels.Domain{}).Where("status = ?", domainmodels.StatusActive).Count(&activeDomains).Error; err != nil {
		return models.Summary{}, err
	}

	if err := s.db.WithContext(ctx).Model(&domainmodels.Domain{}).Where("status = ?", domainmodels.StatusPending).Count(&pendingDomains).Error; err != nil {
		return models.Summary{}, err
	}

	if err := s.db.WithContext(ctx).Model(&domainmodels.Domain{}).Where("status = ?", domainmodels.StatusFailed).Count(&failedDomains).Error; err != nil {
		return models.Summary{}, err
	}

	if err := s.db.WithContext(ctx).
		Order("created_at DESC").
		Limit(5).
		Find(&recentDomains).
		Error; err != nil {
		return models.Summary{}, err
	}

	previews := make([]models.DomainPreview, 0, len(recentDomains))
	for _, domain := range recentDomains {
		previews = append(previews, models.DomainPreview{
			ID:         domain.ID,
			DomainName: domain.DomainName,
			Status:     strings.ToLower(string(domain.Status)),
			CreatedAt:  domain.CreatedAt,
		})
	}

	systemMode := "live"
	if s.mockMode {
		systemMode = "mock"
	}

	var systemStats systemmodels.SystemStats
	if s.systemStats != nil {
		systemStats = s.systemStats.Snapshot(ctx)
	}

	return models.Summary{
		TotalDomains:   totalDomains,
		ActiveDomains:  activeDomains,
		PendingDomains: pendingDomains,
		FailedDomains:  failedDomains,
		SystemMode:     systemMode,
		SystemStats:    systemStats,
		RecentDomains:  previews,
		GeneratedAt:    time.Now(),
	}, nil
}
