package models

import "time"

type HealthStatus struct {
	Status    string    `json:"status"`
	Mode      string    `json:"mode"`
	MockMode  bool      `json:"mockMode"`
	Version   string    `json:"version"`
	Commit    string    `json:"commit"`
	Timestamp time.Time `json:"timestamp"`
}
