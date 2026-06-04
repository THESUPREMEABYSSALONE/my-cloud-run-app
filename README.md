# Cloud Run Interactive Deployer (your-cli) 🚀

An advanced, interactive Node.js Command Line Interface (CLI) framework and serverless deployment pipeline designed to seamlessly deploy dynamic Express web applications straight to **Google Cloud Run** using a custom **Model Context Protocol (MCP)** client loop.

[![Live App Demo](https://img.shields.io/badge/Google_Cloud_Run-Live_Service-34A853?style=flat-square&logo=google-cloud&logoColor=white)](https://my-cloud-run-app-mfcduvfu4a-ew.a.run.app)
[![Ecosystem](https://img.shields.io/badge/Runtime-Node.js_v18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Source Control](https://img.shields.io/badge/Source_Control-Git-F05032?style=flat-square&logo=git&logoColor=white)](https://git-scm.com)

---

## 🛠️ System Architecture

This project is split into two major software components designed to bridge the gap between local development workflows and secure cloud computing infrastructure:

1. **The Automation Tooling (`your-cli`):** A custom Node.js binary built using asynchronous stream handling. It wraps background subprocess interfaces, abstracts cloud authentication protocols, manages standard inputs securely, and coordinates local project structures.
2. **The Serverless Backend System:** A modular Express web application engineered to scale instantly on Google Cloud's hyper-scale architecture, configured to map environment variables dynamically and clear health check conditions securely.
┌────────────────────────────────────────┐
              │          Local Terminal (IDE)          │
              │   User types: `your-cli deploy`        │
              └───────────────────┬────────────────────┘
                                  │
                     [Pipes stdin / Decoupled Streams]
                                  ▼
              ┌────────────────────────────────────────┐
              │    Asynchronous MCP Client Layer       │
              │   Interprets prompts & builds data    │
              └───────────────────┬────────────────────┘
                                  │
                    [Secure JSON-RPC Transmission]
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│                       GOOGLE CLOUD PLATFORM                      │
│                                                                  │
│  ┌───────────────────────┐             ┌──────────────────────┐  │
│  │ Google Cloud Build    │ ──────────► │ Google Cloud Run     │  │
│  │ (Automated Container) │             │ (Live App Engine)    │  │
│  └───────────────────────┘             └──────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
---

## ✨ Features & Technical Achievements

* **Decoupled Stream Processing:** Built using a customized standard I/O piping infrastructure that prevents background child processes from hijacking the parent terminal's standard input (`process.stdin`), ensuring zero interactive keyboard freezes.
* **Intelligent Configuration Discovery:** Automatically extracts active cloud projects, filters out unformatted metadata headers, and presents logical, index-based configuration choices.
* **Serverless Port Binding:** Express backend maps directly to serverless expectations by drinking from `process.env.PORT` dynamically, clearing strict container health checks within the startup timeout gate.
* **Zero-Configuration Containerization:** Leverages **Google Cloud Buildpacks** up in the cloud to seamlessly containerize raw application structures without the heavy overhead of local Docker daemons.

---

## 🚀 Installation & Local Workflow

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **Google Cloud SDK (gcloud)** authenticated locally to your GCP account

### 1. Installation
Clone the repository and install all required core automation and web packages:
```bash
git clone [https://github.com/THESUPREMEABYSSALONE/my-cloud-run-app.git](https://github.com/THESUPREMEABYSSALONE/my-cloud-run-app.git)
cd my-cloud-run-app
npm install
2. Local Testing
To spin up your local Express development server to confirm code functionality prior to cloud shipping:

Bash
npm run start
☁️ Production Deployment
To trigger the automated serverless pipeline, run the deployment binary directly from the root project folder:

Bash
your-cli deploy