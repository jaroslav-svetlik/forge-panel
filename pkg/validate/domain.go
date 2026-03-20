package validate

import (
	"fmt"
	"regexp"
	"strings"
)

var domainPattern = regexp.MustCompile(`^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$`)

func CanonicalDomain(input string) (string, error) {
	domain := strings.ToLower(strings.TrimSpace(input))
	if domain == "" {
		return "", fmt.Errorf("domain is required")
	}

	if strings.Contains(domain, "/") || strings.Contains(domain, ":") || strings.Contains(domain, " ") {
		return "", fmt.Errorf("domain contains unsupported characters")
	}

	if len(domain) > 253 {
		return "", fmt.Errorf("domain is too long")
	}

	if !domainPattern.MatchString(domain) {
		return "", fmt.Errorf("invalid domain")
	}

	return domain, nil
}
