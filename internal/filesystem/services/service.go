package services

import (
	"context"
	"fmt"
	"os"
	"path/filepath"

	filesystemmodels "forgepanel/internal/filesystem/models"
	systemmodels "forgepanel/internal/system/models"
)

type Service interface {
	CreateDirectory(ctx context.Context, path string) error
	SetPermissions(ctx context.Context, path string) error
	SetOwnership(ctx context.Context, path string) error
	EnsureDefaultIndex(ctx context.Context, rootPath string, domainName string) error
}

type FilesystemService struct {
	runner systemmodels.CommandRunner
	owner  string
	group  string
}

func NewService(runner systemmodels.CommandRunner, owner string, group string) *FilesystemService {
	return &FilesystemService{
		runner: runner,
		owner:  owner,
		group:  group,
	}
}

func (s *FilesystemService) CreateDirectory(ctx context.Context, path string) error {
	_, err := s.runner.Run(ctx, "create_directory", "install", "-d", "-m", filesystemmodels.DefaultDirectoryMode, path)
	return err
}

func (s *FilesystemService) SetPermissions(ctx context.Context, path string) error {
	_, err := s.runner.Run(ctx, "set_permissions", "chmod", filesystemmodels.DefaultDirectoryMode, path)
	return err
}

func (s *FilesystemService) SetOwnership(ctx context.Context, path string) error {
	if s.owner == "" || s.group == "" {
		return nil
	}

	_, err := s.runner.Run(ctx, "set_ownership", "chown", "-R", fmt.Sprintf("%s:%s", s.owner, s.group), path)
	return err
}

func (s *FilesystemService) EnsureDefaultIndex(ctx context.Context, rootPath string, domainName string) error {
	indexPath := filepath.Join(rootPath, "index.php")
	content := []byte(fmt.Sprintf(`<?php
http_response_code(200);
?><!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>%s</title>
    <style>
      body {
        margin: 0;
        font-family: system-ui, sans-serif;
        background: #f7f4ef;
        color: #111827;
        display: grid;
        place-items: center;
        min-height: 100vh;
      }
      main {
        width: min(720px, calc(100vw - 48px));
        border: 1px solid rgba(17, 24, 39, 0.08);
        background: rgba(255,255,255,0.88);
        border-radius: 24px;
        padding: 32px;
        box-shadow: 0 20px 60px rgba(15, 23, 32, 0.08);
      }
      h1 { margin: 0 0 12px; font-size: 2rem; }
      p { margin: 0; line-height: 1.7; color: #4b5563; }
      code { background: #f3f4f6; padding: 2px 6px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <main>
      <h1>%s</h1>
      <p>This domain was provisioned by ForgePanel. Replace <code>index.php</code> with your application.</p>
    </main>
  </body>
</html>
`, domainName, domainName))

	tmpFile, err := os.CreateTemp("", "forgepanel-index-*.php")
	if err != nil {
		return err
	}
	defer os.Remove(tmpFile.Name())

	if _, err := tmpFile.Write(content); err != nil {
		_ = tmpFile.Close()
		return err
	}

	if err := tmpFile.Close(); err != nil {
		return err
	}

	_, err = s.runner.Run(ctx, "write_default_index", "install", "-m", "0644", tmpFile.Name(), indexPath)
	return err
}
