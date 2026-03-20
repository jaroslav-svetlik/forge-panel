package services

import (
	"time"

	systemmodels "forgepanel/internal/system/models"
	"forgepanel/pkg/version"
)

type HealthService struct {
	mockMode bool
}

func NewHealthService(mockMode bool) *HealthService {
	return &HealthService{mockMode: mockMode}
}

func (s *HealthService) Status() systemmodels.HealthStatus {
	mode := "live"
	if s.mockMode {
		mode = "mock"
	}

	return systemmodels.HealthStatus{
		Status:    "ok",
		Mode:      mode,
		MockMode:  s.mockMode,
		Version:   version.Current,
		Commit:    version.Commit,
		Timestamp: time.Now(),
	}
}
