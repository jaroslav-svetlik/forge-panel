package services

import (
	"bufio"
	"context"
	"fmt"
	"math"
	"os"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"

	systemmodels "forgepanel/internal/system/models"
)

type cpuSample struct {
	idle  uint64
	total uint64
}

type StatsService struct {
	diskPath string
	mu       sync.Mutex
	previous *cpuSample
}

func NewStatsService(diskPath string) *StatsService {
	return &StatsService{diskPath: diskPath}
}

func (s *StatsService) Snapshot(ctx context.Context) systemmodels.SystemStats {
	stats := systemmodels.SystemStats{
		Available:   false,
		CPUCores:    runtime.NumCPU(),
		CollectedAt: time.Now(),
	}

	cpuUsage, err := s.readCPUUsage(ctx)
	if err != nil {
		stats.Message = err.Error()
		return stats
	}

	memoryUsage, err := readMemoryUsage()
	if err != nil {
		stats.Message = err.Error()
		return stats
	}

	diskUsage, err := readDiskUsage(s.diskPath)
	if err != nil {
		stats.Message = err.Error()
		return stats
	}

	stats.Available = true
	stats.CPUUsagePercent = cpuUsage
	stats.Memory = memoryUsage
	stats.Disk = diskUsage
	return stats
}

func (s *StatsService) readCPUUsage(ctx context.Context) (float64, error) {
	s.mu.Lock()
	previous := s.previous
	s.mu.Unlock()

	if previous == nil {
		first, err := readCPUSample()
		if err != nil {
			return 0, err
		}

		timer := time.NewTimer(200 * time.Millisecond)
		defer timer.Stop()

		select {
		case <-ctx.Done():
			return 0, ctx.Err()
		case <-timer.C:
		}

		second, err := readCPUSample()
		if err != nil {
			return 0, err
		}

		usage := calculateCPUUsage(first, second)
		s.mu.Lock()
		s.previous = &second
		s.mu.Unlock()
		return usage, nil
	}

	current, err := readCPUSample()
	if err != nil {
		return 0, err
	}

	usage := calculateCPUUsage(*previous, current)
	s.mu.Lock()
	s.previous = &current
	s.mu.Unlock()
	return usage, nil
}

func readCPUSample() (cpuSample, error) {
	file, err := os.Open("/proc/stat")
	if err != nil {
		return cpuSample{}, fmt.Errorf("system metrics require Ubuntu /proc access")
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	if !scanner.Scan() {
		return cpuSample{}, fmt.Errorf("unable to read cpu statistics")
	}

	fields := strings.Fields(scanner.Text())
	if len(fields) < 5 || fields[0] != "cpu" {
		return cpuSample{}, fmt.Errorf("unexpected cpu statistics format")
	}

	var values []uint64
	for _, field := range fields[1:] {
		value, err := strconv.ParseUint(field, 10, 64)
		if err != nil {
			return cpuSample{}, fmt.Errorf("parse cpu field %q: %w", field, err)
		}
		values = append(values, value)
	}

	var total uint64
	for _, value := range values {
		total += value
	}

	idle := values[3]
	if len(values) > 4 {
		idle += values[4]
	}

	if err := scanner.Err(); err != nil {
		return cpuSample{}, fmt.Errorf("read cpu statistics: %w", err)
	}

	return cpuSample{idle: idle, total: total}, nil
}

func calculateCPUUsage(previous cpuSample, current cpuSample) float64 {
	if current.total <= previous.total {
		return 0
	}

	totalDelta := current.total - previous.total
	idleDelta := current.idle - previous.idle
	usage := 100 * (1 - (float64(idleDelta) / float64(totalDelta)))
	return roundUsage(usage)
}

func readMemoryUsage() (systemmodels.UsageMetric, error) {
	file, err := os.Open("/proc/meminfo")
	if err != nil {
		return systemmodels.UsageMetric{}, fmt.Errorf("system metrics require Ubuntu /proc access")
	}
	defer file.Close()

	var total uint64
	var available uint64

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		fields := strings.Fields(scanner.Text())
		if len(fields) < 2 {
			continue
		}

		value, err := strconv.ParseUint(fields[1], 10, 64)
		if err != nil {
			return systemmodels.UsageMetric{}, fmt.Errorf("parse memory field %q: %w", fields[0], err)
		}

		switch fields[0] {
		case "MemTotal:":
			total = value * 1024
		case "MemAvailable:":
			available = value * 1024
		}
	}

	if err := scanner.Err(); err != nil {
		return systemmodels.UsageMetric{}, fmt.Errorf("read memory statistics: %w", err)
	}

	if total == 0 {
		return systemmodels.UsageMetric{}, fmt.Errorf("memory total unavailable")
	}

	used := total - available
	return systemmodels.UsageMetric{
		UsedBytes:    used,
		TotalBytes:   total,
		UsagePercent: roundUsage((float64(used) / float64(total)) * 100),
	}, nil
}

func readDiskUsage(path string) (systemmodels.UsageMetric, error) {
	stats := syscall.Statfs_t{}
	if err := syscall.Statfs(path, &stats); err != nil {
		return systemmodels.UsageMetric{}, fmt.Errorf("disk usage unavailable for %s: %w", path, err)
	}

	total := stats.Blocks * uint64(stats.Bsize)
	free := stats.Bfree * uint64(stats.Bsize)
	used := total - free

	if total == 0 {
		return systemmodels.UsageMetric{}, fmt.Errorf("disk total unavailable for %s", path)
	}

	return systemmodels.UsageMetric{
		UsedBytes:    used,
		TotalBytes:   total,
		UsagePercent: roundUsage((float64(used) / float64(total)) * 100),
	}, nil
}

func roundUsage(value float64) float64 {
	return math.Round(value*10) / 10
}
