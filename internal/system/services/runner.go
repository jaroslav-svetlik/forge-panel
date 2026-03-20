package services

import (
	"context"
	"errors"
	"os/exec"
	"time"

	systemmodels "forgepanel/internal/system/models"
)

type ShellRunner struct {
	timeout  time.Duration
	mockMode bool
	useSudo  bool
	sudoBin  string
}

func NewShellRunner(timeout time.Duration, mockMode bool, useSudo bool, sudoBin string) *ShellRunner {
	return &ShellRunner{
		timeout:  timeout,
		mockMode: mockMode,
		useSudo:  useSudo,
		sudoBin:  sudoBin,
	}
}

func (r *ShellRunner) Run(ctx context.Context, operation string, command string, args ...string) (systemmodels.CommandResult, error) {
	startedAt := time.Now()
	if r.mockMode {
		return systemmodels.CommandResult{
			Operation: operation,
			Command:   command,
			Args:      args,
			ExitCode:  0,
			Mocked:    true,
			Output:    "mock mode enabled",
			Duration:  time.Since(startedAt),
		}, nil
	}

	commandContext, cancel := context.WithTimeout(ctx, r.timeout)
	defer cancel()

	executable := command
	execArgs := args

	if r.useSudo && command != r.sudoBin {
		executable = r.sudoBin
		execArgs = append([]string{"-n", "--", command}, args...)
	}

	cmd := exec.CommandContext(commandContext, executable, execArgs...)
	output, err := cmd.CombinedOutput()
	if err != nil {
		exitCode := -1
		var exitError *exec.ExitError
		if errors.As(err, &exitError) {
			exitCode = exitError.ExitCode()
		}

		return systemmodels.CommandResult{}, &systemmodels.CommandError{
			Operation: operation,
			Command:   executable,
			Args:      execArgs,
			Output:    string(output),
			ExitCode:  exitCode,
			Err:       err,
		}
	}

	return systemmodels.CommandResult{
		Operation: operation,
		Command:   executable,
		Args:      execArgs,
		ExitCode:  0,
		Output:    string(output),
		Mocked:    false,
		Duration:  time.Since(startedAt),
	}, nil
}
