# Zero Broken Deploys

> **PlatformCon 2026 Workshop**  
> Building Multi-Platform GitOps with Automated Quality Gates

## The Problem

Broken deployments cost time, money, and trust. Whether you're shipping APIs, web apps, mobile apps, or background workers—one bad deploy can bring everything down.

## The Solution

A **multi-platform GitOps system** with **automated quality gates** at every stage. If any gate fails, the deployment stops. Zero broken deploys.

```
┌──────────────────────────────────────────────────────────────┐
│                    ZERO BROKEN DEPLOYS                       │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  📝 Code Push                                                │
│       │                                                      │
│       ▼                                                      │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐      │
│  │ 🔍 CI Gate  │───▶│ 🛡️ Pre-    │───▶│ ✅ Post-    │      │
│  │ Unit Tests  │    │   Deploy    │    │   Deploy    │      │
│  │ Integration │    │ Contracts   │    │ Smoke Tests │      │
│  └─────────────┘    └─────────────┘    └─────────────┘      │
│                                              │               │
│                                              ▼               │
│                     ┌─────────────────────────────────┐     │
│                     │        📊 CANARY GATE           │     │
│                     │   20% traffic → Metrics check   │     │
│                     │                                 │     │
│                     │   ✅ Pass → 🚀 Ship It!         │     │
│                     │   ❌ Fail → 🔙 Auto Rollback    │     │
│                     └─────────────────────────────────┘     │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Four Quality Gates

| Gate | What It Catches | On Failure |
|------|-----------------|------------|
| **🔍 CI Gate** | Bugs, linting errors, test failures | Block merge |
| **🛡️ Pre-Deploy** | Contract breaks, security issues | Block deployment |
| **✅ Post-Deploy** | Runtime failures, misconfigurations | Alert team |
| **📊 Canary** | Performance issues, errors under load | Auto rollback |

## Multi-Platform Support

One system for your entire application portfolio:

| Platform | Languages | Example Apps |
|----------|-----------|--------------|
| **🔌 APIs** | Node.js, Python, Go, Java | `demo-api`, `demo-python-api`, `demo-go-api`, `demo-java-api` |
| **🌐 Web** | React, TypeScript | `demo-ui` |
| **📱 Mobile** | React Native, Flutter | `demo-mobile-rn`, `demo-mobile-flutter` |
| **⚙️ Workers** | Any language | Background processors |
| **⏰ CronJobs** | Any language | Scheduled batch jobs |

## Repository Structure

```
gitops/
├── README.md                    # This file
├── SUBMISSION.md                # PlatformCon CFP
├── docs/
│   └── ARCHITECTURE.md          # Detailed diagrams
│
├── apps/                        # Multi-platform demo apps
│   ├── demo-api/                # Node.js API
│   ├── demo-python-api/         # Python FastAPI
│   ├── demo-go-api/             # Go API
│   ├── demo-java-api/           # Java Spring Boot
│   ├── demo-ui/                 # React Web
│   ├── demo-mobile-rn/          # React Native
│   └── demo-mobile-flutter/     # Flutter
│
├── workflows/                   # CI quality gates
│   ├── ci.yaml                  # Node.js
│   ├── ci-python.yaml           # Python
│   ├── ci-go.yaml               # Go
│   ├── ci-java.yaml             # Java
│   ├── ci-ui.yaml               # React
│   ├── ci-mobile-rn.yaml        # React Native
│   └── ci-mobile-flutter.yaml   # Flutter
│
├── base/                        # Kustomize templates
│   └── platforms/               # Platform-specific
│       ├── api/
│       ├── web/
│       ├── worker/
│       └── cronjob/
│
├── argocd/                      # GitOps configs
│   ├── application-*.yaml       # ArgoCD apps
│   ├── rollout.yaml             # Canary strategy
│   └── analysis-template.yaml   # Quality gates
│
└── tests/                       # Shared test suites
    ├── smoke/
    ├── contract/
    └── load/
```

## Quick Start

### 1. Clone

```bash
git clone https://github.com/platformcon/zero-broken-deploys.git
cd zero-broken-deploys/gitops
```

### 2. Run Any App

```bash
# Node.js API
cd apps/demo-api && npm install && npm run dev

# Python API
cd apps/demo-python-api && pip install -r requirements.txt && uvicorn main:app --reload

# Go API
cd apps/demo-go-api && go run main.go

# Java API
cd apps/demo-java-api && mvn spring-boot:run

# React Web
cd apps/demo-ui && npm install && npm run dev
```

### 3. Deploy to Kubernetes

```bash
kubectl apply -f argocd/application-dev.yaml
```

## Platform Contract

All apps must implement:

| Endpoint | Purpose | Required |
|----------|---------|----------|
| `GET /health` | Liveness probe | ✅ |
| `GET /health/ready` | Readiness probe | ✅ |
| `GET /metrics` | Prometheus metrics | Optional |

## Quality Gates Flow

```mermaid
flowchart LR
    subgraph Gate1["🔍 CI Gate"]
        A[Unit Tests]
        B[Integration]
    end
    
    subgraph Gate2["🛡️ Pre-Deploy"]
        C[Contracts]
    end
    
    subgraph Gate3["✅ Post-Deploy"]
        D[Smoke Tests]
    end
    
    subgraph Gate4["📊 Canary"]
        E[Metrics]
        F{Pass?}
    end
    
    Gate1 --> Gate2 --> Gate3 --> Gate4
    F -->|Yes| G[🚀 Ship]
    F -->|No| H[🔙 Rollback]

    style Gate1 fill:#c8e6c9
    style Gate2 fill:#fff9c4
    style Gate3 fill:#bbdefb
    style Gate4 fill:#f8bbd9
```

## Environment Promotion

```mermaid
flowchart LR
    DEV["Development<br/>Auto Deploy"] --> STG["Staging<br/>+ Smoke Tests"]
    STG --> PROD["Production<br/>Canary + Approval"]
```

## Resources

- [ArgoCD](https://argo-cd.readthedocs.io/)
- [Argo Rollouts](https://argoproj.github.io/argo-rollouts/)
- [Pact Contract Testing](https://docs.pact.io/)
- [k6 Load Testing](https://k6.io/)

## License

MIT License - See [LICENSE](LICENSE)

---

**Zero Broken Deploys** • PlatformCon 2026
