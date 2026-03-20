package models

import "time"

type UsageMetric struct {
	UsedBytes    uint64  `json:"usedBytes"`
	TotalBytes   uint64  `json:"totalBytes"`
	UsagePercent float64 `json:"usagePercent"`
}

type SystemStats struct {
	Available       bool        `json:"available"`
	CPUCores        int         `json:"cpuCores"`
	CPUUsagePercent float64     `json:"cpuUsagePercent"`
	Memory          UsageMetric `json:"memory"`
	Disk            UsageMetric `json:"disk"`
	Message         string      `json:"message,omitempty"`
	CollectedAt     time.Time   `json:"collectedAt"`
}
