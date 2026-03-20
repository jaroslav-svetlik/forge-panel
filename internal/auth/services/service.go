package services

import (
	"context"
	"errors"
	"strings"

	"forgepanel/internal/auth/models"

	"gorm.io/gorm"
)

var ErrInvalidCredentials = errors.New("invalid credentials")

type Service struct {
	db         *gorm.DB
	jwtManager *JWTManager
}

func NewService(db *gorm.DB, jwtManager *JWTManager) *Service {
	return &Service{
		db:         db,
		jwtManager: jwtManager,
	}
}

func (s *Service) EnsureDefaultAdmin(ctx context.Context, email string, password string) error {
	var totalUsers int64
	if err := s.db.WithContext(ctx).Model(&models.User{}).Count(&totalUsers).Error; err != nil {
		return err
	}

	if totalUsers > 0 {
		return nil
	}

	passwordHash, err := HashPassword(password)
	if err != nil {
		return err
	}

	admin := models.User{
		Email:        strings.ToLower(strings.TrimSpace(email)),
		PasswordHash: passwordHash,
		Role:         "admin",
	}

	return s.db.WithContext(ctx).Create(&admin).Error
}

func (s *Service) Login(ctx context.Context, request models.LoginRequest) (models.LoginResponse, error) {
	email := strings.ToLower(strings.TrimSpace(request.Email))
	password := strings.TrimSpace(request.Password)

	if email == "" || password == "" {
		return models.LoginResponse{}, ErrInvalidCredentials
	}

	var user models.User
	if err := s.db.WithContext(ctx).Where("email = ?", email).First(&user).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return models.LoginResponse{}, ErrInvalidCredentials
		}

		return models.LoginResponse{}, err
	}

	if err := ComparePassword(user.PasswordHash, password); err != nil {
		return models.LoginResponse{}, ErrInvalidCredentials
	}

	token, err := s.jwtManager.GenerateToken(user)
	if err != nil {
		return models.LoginResponse{}, err
	}

	return models.LoginResponse{
		Token: token,
		User:  user.Public(),
	}, nil
}
