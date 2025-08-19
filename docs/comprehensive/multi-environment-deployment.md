# FARMANESIA-EVO Multi-Environment Deployment

This document outlines the deployment process for FARMANESIA-EVO across different environments, including both automated CI/CD pipelines and manual deployment procedures.

## Table of Contents

- [Deployment Environments](#deployment-environments)
- [CI/CD Pipeline](#cicd-pipeline)
- [Manual Deployment Process](#manual-deployment-process)
- [Environment Configuration](#environment-configuration)
- [Deployment Verification](#deployment-verification)
- [Rollback Procedures](#rollback-procedures)
- [Security Considerations](#security-considerations)

## Deployment Environments

FARMANESIA-EVO supports multiple deployment environments:

| Environment | Description | URL | Deployment Method |
|-------------|-------------|-----|------------------|
| Development | For ongoing development and testing | https://dev.farmanesia.id | Automated via GitHub Actions |
| Staging | For client review and UAT | https://staging.farmanesia.id | Manual or semi-automated |
| Production | Live environment for end-users | https://farmanesia.id | Automated via GitHub Actions + Manual verification |
| Local | For local development | http://localhost:7072 | Manual |

## CI/CD Pipeline

### GitHub Actions Workflow

The CI/CD pipeline is implemented using GitHub Actions and is defined in `.github/workflows/ci-cd.yml`. The pipeline consists of the following stages:

1. **Lint and Test**: Runs code quality checks and automated tests
2. **Build**: Compiles and packages the application
3. **Deploy to Development**: Automatically deploys to the development environment when changes are pushed to the `development` branch
4. **Deploy to Production**: Automatically deploys to the production environment when changes are pushed to the `main` branch

### Deployment Flow

```
Code Push → Lint & Test → Build → Deploy to Environment
```

### Branch Strategy

- `development` branch: Deploys to development environment
- `main` branch: Deploys to production environment
- Feature branches: No automatic deployment, must be merged to `development` or `main`

## Manual Deployment Process

### Production Deployment Script

For production deployments that require additional control or server-side configurations, we provide a manual deployment script:

```bash
./scripts/deploy-production.sh
```

This script performs the following actions:

1. Backs up current configuration
2. Pulls the latest changes from the repository
3. Loads environment variables
4. Builds and starts Docker containers
5. Checks container health
6. Sets up SSL certificates
7. Runs final checks
8. Cleans up temporary resources

### Error Handling and Rollback

The production deployment script includes built-in error handling and automatic rollback capabilities:

- If any step fails, the script attempts to restore from backup
- Detailed logs are maintained for debugging
- Health checks verify the deployment was successful

## Environment Configuration

### Environment Variables

Each environment requires specific configuration through environment variables:

- Development: `.env.development`
- Staging: `.env.staging`
- Production: `.env.production`

Critical configurations include:

- Database connection details
- API URLs
- JWT secrets
- Feature flags

### Netlify Configuration

For frontend deployments via Netlify, the following configurations are required:

- `netlify.toml`: Defines build settings and redirects
- GitHub secrets: `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`

## Deployment Verification

### Automated Checks

The deployment process includes automated verification:

1. Container health checks
2. API endpoint verification
3. Database connection tests

### Manual Verification Checklist

After deployment, perform these manual checks:

- [ ] Login functionality works
- [ ] Critical workflows function correctly (e.g., sales process, inventory management)
- [ ] Database migrations completed successfully
- [ ] Frontend assets load correctly
- [ ] Third-party integrations function as expected

## Rollback Procedures

### Automatic Rollback

The production deployment script includes automatic rollback functionality if the deployment fails.

### Manual Rollback

To manually roll back a deployment:

1. For Netlify (frontend):
   ```
   Access the Netlify dashboard and revert to a previous deploy
   ```

2. For server deployments:
   ```bash
   # Restore from backup
   cp ./backup/deployments/docker-compose.backup.yml docker-compose.production.yml
   cp ./backup/deployments/.env.backup .env.production
   docker-compose -f docker-compose.production.yml up -d
   ```

## Security Considerations

### Secrets Management

- GitHub secrets are used for sensitive credentials
- Environment-specific variables are stored in environment files not committed to the repository
- Production credentials are managed separately from development credentials

### SSL Configuration

SSL certificates are automatically managed through Let's Encrypt/Certbot and are renewed regularly.

### Access Control

- Production deployment requires specific access permissions
- Database access is restricted by environment
- Deployment logs are retained for audit purposes

## Conclusion

This multi-environment deployment strategy ensures consistent, reliable deployments across all environments while maintaining appropriate separation between development, staging, and production systems.
