# Mobile Platform

Mobile apps (iOS, Android, React Native, Flutter) have different deployment patterns than containerized apps.

## Deployment Strategies

### 1. App Store Distribution
- iOS: Apple App Store
- Android: Google Play Store

### 2. Enterprise Distribution
- iOS: Enterprise certificates
- Android: Enterprise MDM

### 3. Beta Testing
- iOS: TestFlight
- Android: Firebase App Distribution

## CI/CD Pipeline Components

```yaml
# Mobile CI typically includes:
jobs:
  test:
    - Unit tests
    - Integration tests
    - UI tests (Detox, XCTest, Espresso)
  
  build:
    - Debug builds (for testing)
    - Release builds (for distribution)
  
  distribute:
    - Upload to TestFlight
    - Upload to Play Console
    - Upload to Firebase
```

## GitOps for Mobile

While mobile apps don't run in Kubernetes, GitOps principles still apply:

1. **Configuration as Code**
   - Feature flags via remote config
   - API endpoints per environment
   - Analytics configuration

2. **Environment Management**
   - Development API endpoints
   - Staging API endpoints
   - Production API endpoints

3. **Versioning**
   - Semantic versioning
   - Build numbers
   - Release channels

## Integration with Backend

Mobile apps connect to the APIs deployed via GitOps:

```
┌─────────────┐     ┌─────────────┐
│  Mobile App │────▶│  API (K8s)  │
│ (App Store) │     │  (GitOps)   │
└─────────────┘     └─────────────┘
```

## CI Workflows

See:
- `workflows/ci-mobile-rn.yaml` - React Native
- `workflows/ci-mobile-flutter.yaml` - Flutter

