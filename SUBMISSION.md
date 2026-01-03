# PlatformCon 2026 - Call for Proposals Submission

## Workshop Details

---

### Title
**Zero Broken Deploys: Building Multi-Platform GitOps with Automated Quality Gates**

*(80 characters)*

---

### Theme
**Theme 1: The Platform Stack**
*Focus: Technical foundation for bulletproof deployments across all platform types*

---

### Format
**Live Workshop**
- Duration: 2 hours
- Virtual, streamed
- Hands-on, led by practitioners

---

### Description
*(250 characters max)*

Eliminate deployment failures forever. Build a multi-platform GitOps system with automated quality gates that catch issues before they reach production—whether you're shipping APIs, web apps, mobile apps, or background workers.

---

### Abstract
*(800 characters max)*

**Broken deployments cost time, money, and trust.** In this workshop, you'll learn how to make them a thing of the past.

We'll build a multi-platform GitOps system with **automated quality gates at every stage**—from commit to production. Using ArgoCD, Argo Rollouts, and GitHub Actions, you'll implement a deployment pipeline that catches failures before users ever see them.

Key takeaways:

- **Eliminating deployment failures** with layered quality gates (CI, pre-deploy, post-deploy, canary)

- **Supporting all platform types** (APIs, web apps, mobile, workers, cron jobs) in one unified system

- **Implementing progressive delivery** with canary deployments and real-time analysis

- **Automatic rollbacks** that protect production when any quality gate fails

- **Polyglot support** for Node.js, Python, Go, Java, React, and Flutter

Walk away with a production-ready platform that you can adapt immediately.

---

## The Zero Broken Deploys Architecture

```mermaid
flowchart TB
    subgraph ZeroBroken["🛡️ ZERO BROKEN DEPLOYS"]
        direction TB
        
        subgraph Apps["Your Application Portfolio"]
            API["🔌 APIs"]
            WEB["🌐 Web Apps"]
            MOBILE["📱 Mobile"]
            WORKER["⚙️ Workers"]
            CRON["⏰ Jobs"]
        end
        
        subgraph Gates["Automated Quality Gates"]
            G1["🔍 CI Gate"]
            G2["🛡️ Pre-Deploy Gate"]
            G3["✅ Post-Deploy Gate"]
            G4["📊 Canary Gate"]
        end
        
        subgraph Protection["Production Protection"]
            ROLLOUT["Progressive Rollout"]
            ROLLBACK["Instant Rollback"]
            METRICS["Real-time Metrics"]
        end
    end
    
    Apps --> Gates
    Gates -->|All Pass| ROLLOUT
    Gates -->|Any Fail| ROLLBACK
    ROLLOUT --> METRICS
```

---

## Quality Gates: Your Safety Net

Every deployment passes through **four quality gates**. If any gate fails, the deployment stops automatically.

```mermaid
flowchart LR
    subgraph Commit["📝 Code"]
        A[Push]
    end
    
    subgraph Gate1["🔍 Gate 1: CI"]
        B[Lint]
        C[Unit Tests]
        D[Integration]
        E[Build]
    end
    
    subgraph Gate2["🛡️ Gate 2: Pre-Deploy"]
        F[Contract Tests]
        G[Security Scan]
    end
    
    subgraph Gate3["✅ Gate 3: Post-Deploy"]
        H[Smoke Tests]
        I[Health Checks]
    end
    
    subgraph Gate4["📊 Gate 4: Canary"]
        J[20% Traffic]
        K[Metrics Check]
        L{Pass?}
    end
    
    subgraph Result["Result"]
        M[🚀 Ship It!]
        N[🔙 Rollback]
    end
    
    Commit --> Gate1 --> Gate2 --> Gate3 --> Gate4
    L -->|✅ Yes| M
    L -->|❌ No| N

    style Gate1 fill:#c8e6c9
    style Gate2 fill:#fff9c4
    style Gate3 fill:#bbdefb
    style Gate4 fill:#f8bbd9
    style M fill:#a5d6a7
    style N fill:#ef9a9a
```

### Gate Details

| Gate | What It Catches | When It Runs | On Failure |
|------|-----------------|--------------|------------|
| **🔍 CI Gate** | Code bugs, linting errors, test failures | On every push | Block merge |
| **🛡️ Pre-Deploy** | Contract breaks, security vulnerabilities | Before K8s sync | Block deployment |
| **✅ Post-Deploy** | Runtime failures, misconfigurations | After sync | Alert team |
| **📊 Canary** | Performance issues, errors under load | During rollout | Auto rollback |

---

## Multi-Platform Support

One platform. Any app type. Same quality guarantees.

```mermaid
flowchart TB
    subgraph Platforms["Supported Platform Types"]
        direction LR
        API["🔌 APIs"]
        WEB["🌐 Web"]
        MOBILE["📱 Mobile"]
        WORKER["⚙️ Workers"]
        CRON["⏰ CronJobs"]
    end
    
    subgraph Languages["Polyglot Support"]
        direction LR
        NODE["Node.js"]
        PY["Python"]
        GO["Go"]
        JAVA["Java"]
        REACT["React"]
        FLUTTER["Flutter"]
    end
    
    subgraph OneSystem["One Unified System"]
        KUSTOMIZE["Kustomize Templates"]
        ARGO["ArgoCD"]
        ROLLOUTS["Argo Rollouts"]
    end
    
    Platforms --> Languages --> OneSystem
```

### Platform-Specific Quality Gates

| Platform | Quality Gate Chain | Deployment Target |
|----------|-------------------|-------------------|
| **🔌 API** | Unit → Integration → Contract → Smoke → Canary | Kubernetes |
| **🌐 Web** | Unit → E2E → Lighthouse → Smoke → Canary | Kubernetes + CDN |
| **📱 Mobile** | Unit → UI Tests → Beta → Store Review | App Store / Play Store |
| **⚙️ Worker** | Unit → Integration → Smoke | Kubernetes |
| **⏰ CronJob** | Unit → Dry Run → Monitoring | Kubernetes |

---

## Workshop Outline

### Part 1: The Zero Broken Deploys Foundation (30 minutes)
1. Why deployments fail (and how to prevent it)
2. The four quality gates architecture
3. Setting up the multi-platform demo environment
4. Understanding the CI pipeline structure

### Part 2: Building Your Quality Gates (30 minutes)
1. Implementing CI gates with GitHub Actions
2. Configuring ArgoCD sync hooks (PreSync/PostSync)
3. Building contract tests that catch breaking changes
4. Running smoke tests that verify real functionality

### Part 3: Progressive Delivery & Auto-Rollback (40 minutes)
1. Introduction to Argo Rollouts
2. Implementing canary deployments with traffic splitting
3. Creating AnalysisTemplates for automated testing
4. Configuring Prometheus-based metrics analysis
5. **Live demo:** Watch a bad deployment get auto-rolled back

### Part 4: Multi-Platform Production Readiness (20 minutes)
1. Adapting quality gates for different platform types
2. Mobile CI/CD integration patterns
3. Multi-environment promotion strategies
4. Best practices and common pitfalls

---

## Learning Outcomes

By the end of this workshop, participants will be able to:

1. **Eliminate deployment failures** using a layered quality gate approach

2. **Build a multi-platform GitOps system** that supports APIs, web apps, mobile apps, workers, and scheduled jobs

3. **Implement progressive delivery** with Argo Rollouts canary deployments

4. **Configure automatic rollbacks** that protect production when any quality gate fails

5. **Support polyglot applications** (Node.js, Python, Go, Java, TypeScript, Flutter)

6. **Apply platform-specific patterns** for different workload types

---

## Technical Requirements

### Participant Prerequisites
- Basic Kubernetes knowledge
- Familiarity with Git and CI/CD concepts
- Laptop with Docker installed
- GitHub account

### Infrastructure Provided
- Pre-configured Kubernetes cluster (kind/minikube)
- Sample applications for every platform type
- ArgoCD and Argo Rollouts pre-installed
- Prometheus for metrics collection

---

## Materials Provided

1. **GitHub Repository** - Complete "Zero Broken Deploys" platform demo
2. **Multi-platform Examples** - APIs (Node.js, Python, Go, Java), Web (React), Mobile (React Native, Flutter)
3. **Platform Templates** - Kustomize bases for API, Web, Worker, CronJob
4. **Quality Gate Configs** - Pre-built test suites for each gate
5. **Lab Exercises** - Hands-on activities with step-by-step solutions
6. **Architecture Diagrams** - Mermaid-based visual documentation
7. **Cheat Sheet** - Quick reference for all commands

---

## Why This Workshop?

> *"We used to average 2-3 broken deploys per week. After implementing these quality gates, we've had zero production incidents from deployments in 6 months."*

This workshop teaches the exact patterns used by teams that have achieved **zero broken deploys**—and shows you how to implement them in a single afternoon.

---

## Contact

**Email:** [your.email@example.com]
**LinkedIn:** [Your LinkedIn Profile]
**GitHub:** [Your GitHub Profile]

---

*Submitted for PlatformCon 2026*

**Zero Broken Deploys: Building Multi-Platform GitOps with Automated Quality Gates**
