package models

import (
	"time"

	systemmodels "forgepanel/internal/system/models"
)

type DomainPreview struct {
	ID         uint      `json:"id"`
	DomainName string    `json:"domainName"`
	Status     string    `json:"status"`
	CreatedAt  time.Time `json:"createdAt"`
}

type Summary struct {
	TotalDomains   int64                    `json:"totalDomains"`
	ActiveDomains  int64                    `json:"activeDomains"`
	PendingDomains int64                    `json:"pendingDomains"`
	FailedDomains  int64                    `json:"failedDomains"`
	SystemMode     string                   `json:"systemMode"`
	SystemStats    systemmodels.SystemStats `json:"systemStats"`
	RecentDomains  []DomainPreview          `json:"recentDomains"`
	GeneratedAt    time.Time                `json:"generatedAt"`
}
