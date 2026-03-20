package models

import (
	"context"
	"fmt"
	"time"
)

type CommandRunner interface {
	Run(ctx context.Context, operation string, command string, args ...string) (CommandResult, error)
}

type CommandResult struct {
	Operation string        `json:"operation"`
	Command   string        `json:"command"`
	Args      []string      `json:"args"`
	ExitCode  int           `json:"exitCode"`
	Output    string        `json:"output"`
	Mocked    bool          `json:"mocked"`
	Duration  time.Duration `json:"duration"`
}

type CommandError struct {
	Operation string
	Command   string
	Args      []string
	Output    string
	ExitCode  int
	Err       error
}

func (e *CommandError) Error() string {
	return fmt.Sprintf("%s failed: %v", e.Operation, e.Err)
}

func (e *CommandError) Unwrap() error {
	return e.Err
}
