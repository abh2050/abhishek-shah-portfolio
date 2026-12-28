import type { Project } from "./types";
export const projects: Project[] = [
  {
    "slug": "heterogeneous-llm-inference-on-aws",
    "title": "Heterogeneous LLM Inference",
    "category": "Inference",
    "kicker": "Keep long prompts away from live chat.",
    "summary": "One API in front of a GPU pool and a CPU pool. Long RAG prompts go to the CPU so that interactive chat stays fast.",
    "status": "Recorded AWS experiment",
    "stack": [
      "vLLM",
      "NVIDIA L4",
      "Intel Xeon AMX",
      "LiteLLM"
    ],
    "visuals": [
      "hetero-latency",
      "hetero-atlas"
    ],
    "metrics": [
      "hetero-ttft",
      "hetero-capacity",
      "hetero-engine"
    ],
    "cardFinding": "Single run per condition on one small model. The CPU pool helped by isolating work. It was slower and cost more per token than the GPU.",
    "problem": "A chat user notices every second before the first word appears. A RAG request carries a long prompt, and the GPU must process that whole prompt before it can answer. When both share one GPU, the long prompt makes every chat user wait. I wanted to know how much that costs and whether a slower CPU pool could absorb the work.",
    "contribution": "I deployed the same Qwen2.5 1.5B model with vLLM on an NVIDIA L4 instance and on an Intel Xeon instance, and I put a LiteLLM router in front of both. I measured engine throughput, GPU capacity, CPU capacity, router overhead, and mixed traffic. I then built Inference Atlas, a planner that estimates memory, latency, and cost for other models and hardware.",
    "architecture": "Clients call one OpenAI-compatible API. The router maps a model name to a pool: qwen-fast goes to the L4 for chat, and qwen-batch goes to the Xeon for RAG. Both pools run vLLM 0.29.0 with a 4,096 token limit. Traffic between them stays inside a private network.",
    "decisions": [
      {
        "title": "Route by service target",
        "body": "The router configuration names each pool after the workload it serves. An application asks for the fast or the batch route, and the operator can change the hardware behind that name without changing the application.",
        "path": "scripts/router.yaml",
        "source": "https://github.com/abh2050/heterogeneous-llm-inference-on-aws/blob/dbf21da8832c3329d0346479e5c1b139d4130ca0/scripts/router.yaml"
      },
      {
        "title": "Hold the chat traffic constant across all three runs",
        "body": "The script sends the same 1,500 chat requests, at the same rate and with the same seed, in every run. Only the destination of the RAG work changes. The difference in chat latency can then be attributed to the routing choice.",
        "path": "scripts/offload.sh",
        "source": "https://github.com/abh2050/heterogeneous-llm-inference-on-aws/blob/dbf21da8832c3329d0346479e5c1b139d4130ca0/scripts/offload.sh"
      }
    ],
    "protocol": "Chat requests used 256 input and 128 output tokens. RAG requests used 2,048 input and 256 output tokens. Chat ran at 24 requests per second, about 70 percent of the measured capacity. The service target was p99 first token within 1 second and p99 inter-token latency within 100 milliseconds.",
    "tradeoffs": [
      "The routed RAG job took 186 seconds on the CPU and 164 seconds on the overloaded GPU. The batch job waited longer so that chat users did not.",
      "Chat output cost about $0.055 per million tokens on the GPU and about $0.78 on the CPU, at the instance prices used in the run.",
      "Capping the engine at 16 concurrent sequences improved p99 inter-token latency to 16.9 ms and cut throughput from 5,011 to 1,063 tokens per second."
    ],
    "limitations": [
      "Each mixed traffic condition ran once, so the exact improvement needs repeated trials.",
      "The routed run measured 112 ms p99 inter-token latency and missed the 100 ms target.",
      "The router and both load generators shared a four vCPU host with the GPU server, which probably added delay.",
      "CPU sweeps were short, so the CPU capacity figures are upper bounds."
    ],
    "production": "Move the router and load generators to their own hosts, repeat each run at least three times, add authentication and quotas at the gateway, alert on p99 first token and queue depth, and test failover across zones.",
    "viewer": "https://abh2050.github.io/heterogeneous-llm-inference-on-aws/",
    "viewerLabel": "Interactive explainer",
    "evidencePath": "RUNLOG.md",
    "repository": "https://github.com/abh2050/heterogeneous-llm-inference-on-aws",
    "sha": "dbf21da8832c3329d0346479e5c1b139d4130ca0",
    "reviewed": "2026-12-27",
    "evidenceUrl": "https://github.com/abh2050/heterogeneous-llm-inference-on-aws/blob/dbf21da8832c3329d0346479e5c1b139d4130ca0/RUNLOG.md"
  },
  {
    "slug": "private-inference-on-intel",
    "title": "Private Inference on Xeon",
    "category": "Inference",
    "kicker": "Measure the node before buying the fleet.",
    "summary": "A timed, private LLM deployment on one Intel Xeon server. It records install effort, user capacity, estimated cost, and the effect of AMX.",
    "status": "Recorded cloud benchmark",
    "stack": [
      "Intel Xeon AMX",
      "vLLM",
      "Kubernetes",
      "KServe"
    ],
    "visuals": [
      "xeon-capacity",
      "xeon-architecture"
    ],
    "metrics": [
      "xeon-users",
      "xeon-cost",
      "xeon-install"
    ],
    "cardFinding": "Independent benchmark with one run per configuration on a 0.6B model. Costs are estimates. I ran it in November 2026, before I joined Intel.",
    "problem": "Some teams must keep models and data on their own servers. Before they buy hardware they need to know how long the install takes, how many users one server can hold, and what each token will cost. I could not find published numbers for this stack, so I measured them.",
    "contribution": "I wrote scripts that rent a Xeon server, install Intel AI for Enterprise Inference, run four experiments, and delete the server. I also wrote the load generator, which sends every request through the same gateway and sign-in path that a client would use.",
    "architecture": "Envoy Gateway ends the TLS connection and checks a Keycloak token. Envoy AI Gateway reads the model name and selects a route. vLLM serves the model on 8 pinned Xeon cores, and oneDNN runs the matrix math on the AMX units. Kubernetes runs everything on a single node.",
    "decisions": [
      {
        "title": "Change one variable to isolate AMX",
        "body": "The second experiment repeats the first with one environment variable that caps the instruction set in oneDNN. The model, cores, and prompts stay the same. A probe inside each pod confirmed that the cap took effect.",
        "path": "node/experiments.sh",
        "source": "https://github.com/abh2050/private-inference-on-intel/blob/4482fd63b7a936302c0c4463bcea2ed832d5c022/node/experiments.sh"
      },
      {
        "title": "Count failed requests in the results",
        "body": "The load generator records each failed request and includes it in the report. A run can only meet the target if every request succeeds.",
        "path": "node/bench.py",
        "source": "https://github.com/abh2050/private-inference-on-intel/blob/4482fd63b7a936302c0c4463bcea2ed832d5c022/node/bench.py"
      }
    ],
    "protocol": "The target was set before the run: p95 first token within 2 seconds, at least 10 output tokens per second per user, and no failed requests. Prompts were about 600 tokens and answers were 128 tokens. Load rose from 1 to 48 concurrent users.",
    "tradeoffs": [
      "AMX gave a single user 1.2 times the throughput and gave 16 users 3.1 times. Prompt processing dominates under load, and that is the work AMX speeds up.",
      "Throughput stopped rising at about 217 tokens per second. Past 24 users, extra load mostly lengthened the wait.",
      "A 3B model reached 5.2 tokens per second for one user on the same 8 cores. Interactive use at that size needs more cores or an accelerator."
    ],
    "limitations": [
      "The figures come from one server and one run per configuration, with 32 to 48 requests at each load level.",
      "The load generator ran on the same server as the model.",
      "The gateway used a self-signed certificate, and the client skipped verification by default.",
      "Air-gapped installation and Intel accelerators were not tested."
    ],
    "production": "Repeat the runs, test the model size that the workload needs, install a trusted certificate, rehearse an offline install, and size for peak load with spare capacity.",
    "viewer": "https://abh2050.github.io/private-inference-on-intel/",
    "viewerLabel": "Interactive results",
    "evidencePath": "results/2026-11-04-run1/summary.md",
    "repository": "https://github.com/abh2050/private-inference-on-intel",
    "sha": "4482fd63b7a936302c0c4463bcea2ed832d5c022",
    "reviewed": "2026-12-27",
    "evidenceUrl": "https://github.com/abh2050/private-inference-on-intel/blob/4482fd63b7a936302c0c4463bcea2ed832d5c022/results/2026-11-04-run1/summary.md"
  },
  {
    "slug": "enterprise-ai-control-plane",
    "title": "Enterprise AI Control Plane",
    "category": "AI Governance",
    "kicker": "A release has to earn its approval.",
    "summary": "A console that tracks AI applications, tests a model against release gates, reserves budget before each paid call, and records who decided.",
    "status": "Recorded Google Cloud deployment",
    "stack": [
      "Google Cloud",
      "Vertex AI",
      "BigQuery",
      "FastAPI"
    ],
    "visuals": [
      "cp-release",
      "cp-system"
    ],
    "metrics": [
      "cp-gates",
      "cp-f1",
      "cp-latency"
    ],
    "cardFinding": "Two LLM candidates were stopped by the gates and the simpler classifier stayed in place. The 40-app portfolio is synthetic. The cloud stack is torn down.",
    "problem": "A large company can run dozens of AI applications with different owners, costs, and approval trails. A good prototype does not show whether the application deserves funding or whether its model can handle sensitive cases. Leaders need one place to see the evidence and record the decision.",
    "contribution": "I built the React console, the FastAPI service, the evaluation pipeline, the budget ledger, and the Google Cloud deployment. I then ran a real decision through it: whether an LLM should replace a classifier that routes banking support messages.",
    "architecture": "People reach the console through Identity-Aware Proxy. Cloud Run serves the application and runs the evaluation, monitoring, and export jobs. Firestore holds live records, and a nightly job merges them into BigQuery. Vertex AI serves the candidate models.",
    "decisions": [
      {
        "title": "Reserve money before each model call",
        "body": "The ledger computes the highest cost of a call and reserves it in a transaction before the call goes out. If a response is lost, the reservation stays in place and the system does not retry on its own.",
        "path": "backend/control_plane/budget.py",
        "source": "https://github.com/abh2050/enterprise-ai-control-plane/blob/015f0b97cc5eac907eaa7b851e30220bceec6807/backend/control_plane/budget.py"
      },
      {
        "title": "Fix the gates before the evaluation",
        "body": "The release thresholds live in a versioned file. They include 0.95 recall on every sensitive intent. Each gate result stores the threshold, the observed value, and the outcome, so a reviewer can check the decision later.",
        "path": "configs/release_gates.yaml",
        "source": "https://github.com/abh2050/enterprise-ai-control-plane/blob/015f0b97cc5eac907eaa7b851e30220bceec6807/configs/release_gates.yaml"
      }
    ],
    "protocol": "All three configurations saw the same 1,540 Banking77 cases, with 20 cases for each of 77 intents. Policies were tuned on development data and frozen before the evaluation. Confidence intervals come from a paired bootstrap with 1,000 resamples.",
    "tradeoffs": [
      "Gemini 3.8 Flash was more precise on the cases it routed automatically, at 0.976 against 0.944. It also sent more cases to people and had lower overall quality.",
      "The business model projected $9,687 more net value per month for the LLM under assumed volumes and costs. The release was still withheld, because four sensitive intents missed the recall gate.",
      "Excluding those four intents did not rescue the release. The narrower scope passed 4 of 6 gates."
    ],
    "limitations": [
      "The 40-app portfolio is synthetic, and the shadow traffic is simulated.",
      "Every dollar value in the business case is an assumption.",
      "One person labeled the risk cases and the drift cases.",
      "The drift drill crossed its alert threshold by only 0.0006, so it says little about how reliable the monitoring is."
    ],
    "production": "Collect representative traffic, have independent reviewers label the sensitive cases, add a signal built for drift, fix the confused intents, and evaluate again.",
    "viewer": "https://abh2050.github.io/enterprise-ai-control-plane/",
    "viewerLabel": "Project site and demo",
    "evidencePath": "docs/release_recommendation.md",
    "repository": "https://github.com/abh2050/enterprise-ai-control-plane",
    "sha": "015f0b97cc5eac907eaa7b851e30220bceec6807",
    "reviewed": "2026-12-27",
    "evidenceUrl": "https://github.com/abh2050/enterprise-ai-control-plane/blob/015f0b97cc5eac907eaa7b851e30220bceec6807/docs/release_recommendation.md"
  },
  {
    "slug": "enterprise-rag-aws",
    "title": "Enterprise RAG on AWS",
    "category": "Enterprise AI",
    "kicker": "Permissions travel with the answer.",
    "summary": "Hybrid retrieval and document lifecycle controls, with authoritative access checks before evidence reaches a model.",
    "status": "Recorded AWS deployment",
    "stack": [
      "AWS Bedrock",
      "OpenSearch",
      "DynamoDB",
      "FastAPI"
    ],
    "visuals": [
      "rag-system",
      "rag-auth"
    ],
    "metrics": [
      "rag-eval",
      "rag-scenarios",
      "rag-lifecycle"
    ],
    "cardFinding": "Recorded AWS verification on synthetic documents. Dev stack now torn down.",
    "problem": "Knowledge workers need useful answers without letting stale permissions, cached responses, or replaced documents leak information. Search quality is only one part of that problem.",
    "contribution": "Built the research interface, API, hybrid retrieval, document-ingestion pipeline, bounded model gateway, and modular AWS infrastructure. The recorded dev deployment exercised actual Bedrock calls and managed data stores.",
    "architecture": "OpenSearch retrieves candidates; DynamoDB remains authoritative for permissions and the current document version. A checkpointed ingestion workflow stages revisions before publication. The model gateway checks classification, routes requests, and bounds retries and spend.",
    "decisions": [
      {
        "title": "Recheck access after retrieval",
        "body": "Search filters narrow the candidate set, but index metadata can lag behind a revocation. The retriever rechecks each candidate against DynamoDB before reranking or generation, and uses the authoritative sensitivity label.",
        "path": "packages/rag/erp_rag/retrieval.py",
        "source": "https://github.com/abh2050/enterprise-rag-aws/blob/e7a4f5b08c35ffa666e4c1d45b47208c6a96462a/packages/rag/erp_rag/retrieval.py"
      },
      {
        "title": "Keep fixture and live evaluation separate",
        "body": "Deterministic fixtures test control flow cheaply. They cannot establish model quality. The portfolio uses the live AWS evidence and does not turn mixed cached latency into a fresh-generation benchmark.",
        "path": "docs/verification/README.md",
        "source": "https://github.com/abh2050/enterprise-rag-aws/blob/e7a4f5b08c35ffa666e4c1d45b47208c6a96462a/docs/verification/README.md"
      }
    ],
    "protocol": "The live report records synthetic document and principal identities inside an AWS job. Separate deterministic fixture runs exist, but their dataset and inference paths differ; this is not a controlled model comparison.",
    "tradeoffs": [
      "Authoritative checks add datastore reads but make access revocation independent of search-index cleanup.",
      "Hybrid retrieval supports lexical identifiers and semantic queries; no controlled lexical-only versus hybrid quality uplift is claimed.",
      "The dev environment prioritized inspectability and cost over production high availability."
    ],
    "limitations": [
      "The AWS dev stack was destroyed after verification; the linked page is documentation, not an active model service.",
      "Real Entra sign-in, Graph overage, SharePoint, and Purview integrations remain unverified.",
      "The judge is uncalibrated. Valid citation references do not prove the answer is correct.",
      "Production load, full restore drills, and remediation of recorded container findings remain open."
    ],
    "production": "Validate identity and Microsoft integrations with a real tenant, calibrate against human-reviewed examples, exercise restore and concurrent load, address container findings, and agree on operational ownership and service objectives.",
    "viewer": "https://abh2050.github.io/enterprise-rag-aws/",
    "viewerLabel": "Project documentation",
    "evidencePath": "docs/verification/README.md",
    "repository": "https://github.com/abh2050/enterprise-rag-aws",
    "sha": "e7a4f5b08c35ffa666e4c1d45b47208c6a96462a",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/enterprise-rag-aws/blob/e7a4f5b08c35ffa666e4c1d45b47208c6a96462a/docs/verification/README.md"
  },
  {
    "slug": "yieldloop-wafer-triage-with-HIL",
    "title": "YieldLoop",
    "category": "Industrial ML",
    "kicker": "Know when to ask an engineer.",
    "summary": "Calibrated wafer classification with active learning, blind review, and evidence-constrained root-cause hypotheses.",
    "status": "Evaluated prototype",
    "stack": [
      "PyTorch",
      "FastAPI",
      "PostgreSQL",
      "React"
    ],
    "visuals": [
      "yieldloop-review",
      "yieldloop-loop"
    ],
    "metrics": [
      "yield-f1",
      "yield-accuracy",
      "yield-routing"
    ],
    "cardFinding": "Lot-separated holdout. Derived process events are not observed fab telemetry.",
    "problem": "Wafer-map volume exceeds engineering review capacity, while rare defect classes carry the most useful signal. Confident but incorrect suggestions can also bias the humans providing new labels.",
    "contribution": "Implemented the classifier, calibration, confidence-based routing, entropy-and-diversity sampler, keyboard review console, audit trail, and guarded hypothesis path. Reviewer labels return to training without crossing dataset splits.",
    "architecture": "A local CNN classifies wafer maps. Postgres stores review decisions, provenance, and the audit trail. The language-model path receives a retrieved evidence bundle rather than wafer images; grounding checks gate its returned hypotheses.",
    "decisions": [
      {
        "title": "Withhold predictions below the confidence floor",
        "body": "The routing function distinguishes auto-commit, visible-prediction review, and blind review. The low-confidence API omits prediction fields so the interface cannot accidentally expose them. Reviewer decisions record which regime was visible.",
        "path": "src/yieldloop/guardrails/thresholds.py",
        "source": "https://github.com/abh2050/yieldloop-wafer-triage-with-HIL/blob/a635a3f71abf2416b08cb1a7b9fc669f8dca16a3/src/yieldloop/guardrails/thresholds.py"
      },
      {
        "title": "Reject unsupported hypotheses whole",
        "body": "Every cited evidence ID must belong to the retrieved context. A hypothesis with an unresolved reference is dropped rather than repaired by removing its bad citation. If no hypothesis survives, the system abstains.",
        "path": "src/yieldloop/guardrails/grounding.py",
        "source": "https://github.com/abh2050/yieldloop-wafer-triage-with-HIL/blob/a635a3f71abf2416b08cb1a7b9fc669f8dca16a3/src/yieldloop/guardrails/grounding.py"
      }
    ],
    "protocol": "Training, calibration, and holdout are separated by lot. Temperature scaling is fit on validation. Active learning is compared with random acquisition at matched label budgets and a shared seed; the initial seed set is identical.",
    "tradeoffs": [
      "A small spatial CNN keeps iteration practical; calibrated confidence governs review load.",
      "Entropy plus embedding diversity avoids spending an entire labeling round on near-duplicates.",
      "Conservative grounding sacrifices coverage; it checks reference validity rather than causal truth."
    ],
    "limitations": [
      "WM811K supplies wafer maps and labels, not observed tool, chamber, recipe, or production-timestamp telemetry. Derived process events are explicitly marked.",
      "The hypothesis evaluation lacks reviewer resolutions, so root-cause precision is unmeasured.",
      "Reviewer decisions are too few and incomplete across visibility regimes to establish an anchoring effect.",
      "Recorded holdout performance does not establish generalization to another fab or acquisition process."
    ],
    "production": "Validate against site-specific wafer maps, collect enough independent reviewer decisions, evaluate actual root-cause outcomes, and agree on thresholds, reviewer ownership, and drift responses before production use.",
    "viewer": "https://abh2050.github.io/yieldloop-wafer-triage-with-HIL/",
    "viewerLabel": "Project diagrams",
    "evidencePath": "eval_report.md",
    "repository": "https://github.com/abh2050/yieldloop-wafer-triage-with-HIL",
    "sha": "a635a3f71abf2416b08cb1a7b9fc669f8dca16a3",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/yieldloop-wafer-triage-with-HIL/blob/a635a3f71abf2416b08cb1a7b9fc669f8dca16a3/eval_report.md"
  },
  {
    "slug": "edge-ai-inspection-gates",
    "title": "Edge AI Inspection Gates",
    "category": "Edge vision",
    "kicker": "Fast enough is only the first gate.",
    "summary": "Measured vision inference on Apple silicon, evaluated against recall, sustained latency, and quality-cost constraints.",
    "status": "Research experiment",
    "stack": [
      "ONNX Runtime",
      "Python",
      "CoreML",
      "Apple silicon"
    ],
    "visuals": [
      "edge-summary",
      "edge-latency"
    ],
    "metrics": [
      "edge-latency",
      "edge-recall",
      "edge-cost"
    ],
    "cardFinding": "Latency passed; frozen-threshold recall failed. Commercial release remains unqualified.",
    "problem": "An inspection model must meet the line cycle and catch enough defects without scrapping too many good parts. A fast microbenchmark alone cannot justify placing it on a production line.",
    "contribution": "Built the anomaly-detector export path, precision parity checks, hardware measurement harness, sustained-run protocol, expected-cost analysis, and read-only evidence dashboard. Measurements are preserved with artifact hashes.",
    "architecture": "Acceptance gates link dataset provenance, model export, accuracy, provider placement, sustained timing, and cost selection. The dashboard reads recorded results. The optional agent is outside inference timing and factory actuation.",
    "decisions": [
      {
        "title": "Measure placement instead of trusting provider availability",
        "body": "CoreML availability did not establish Neural Engine execution. Placement and power evidence left those rows diagnostic, preventing a provider label from becoming an unsupported acceleration claim.",
        "path": "docs/decisions/0007-coreml-diagnostic-provider.md",
        "source": "https://github.com/abh2050/edge-ai-inspection-gates/blob/84d9fc9c21e82f36634d0e27062590e2b6fdb565/docs/decisions/0007-coreml-diagnostic-provider.md"
      },
      {
        "title": "Separate a research threshold from qualification",
        "body": "The cost curve reuses cached test predictions. Its selected threshold is explicitly retrospective. A customer release requires new validation and untouched acceptance data.",
        "path": "docs/decisions/0003-evaluation-and-cost.md",
        "source": "https://github.com/abh2050/edge-ai-inspection-gates/blob/84d9fc9c21e82f36634d0e27062590e2b6fdb565/docs/decisions/0003-evaluation-and-cost.md"
      }
    ],
    "protocol": "Batch-one measurements cover preprocessing, synchronous inference, and postprocessing on decoded images. Warmup is excluded. Sustained runs use fixed pacing and report each minute’s p99, missed deadlines, and thermal observations.",
    "tradeoffs": [
      "Quantized and mixed-precision artifacts are measured independently; performance is not inferred from bit width.",
      "The maximum-F1 comparator and constrained cost rule selected equivalent points in this run, so no superiority claim is justified.",
      "The frozen validation threshold is a separate result from the retrospective research operating point."
    ],
    "limitations": [
      "Frozen-threshold recall misses the configured floor; the selected retrospective point has a high false-reject rate.",
      "Economics are illustrative assumptions, not customer-line measurements.",
      "Neural Engine execution was not observed. Results cover one host and one dataset category.",
      "MVTec AD is noncommercial research data. Customer data rights, independent validation, production signing, and shift-soak acceptance remain unresolved."
    ],
    "production": "Use customer-owned data, choose a threshold on independent validation, measure the full camera-to-actuator cycle, implement production signing, and pass untouched customer acceptance and shift-soak tests.",
    "viewer": "https://abh2050.github.io/edge-ai-inspection-gates/",
    "viewerLabel": "Results dashboard",
    "evidencePath": "docs/scorecard.md",
    "repository": "https://github.com/abh2050/edge-ai-inspection-gates",
    "sha": "84d9fc9c21e82f36634d0e27062590e2b6fdb565",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/edge-ai-inspection-gates/blob/84d9fc9c21e82f36634d0e27062590e2b6fdb565/docs/scorecard.md"
  },
  {
    "slug": "sentinel-ai",
    "title": "Sentinel AI",
    "category": "Agent reliability",
    "kicker": "Investigate. Validate. Let a human decide.",
    "summary": "Correlated telemetry becomes an inspectable investigation, sandbox-tested patch, and human-gated pull request.",
    "status": "Working demonstrator",
    "stack": [
      "FastAPI",
      "Python",
      "React",
      "Telemetry"
    ],
    "visuals": [
      "sentinel-incident",
      "sentinel-review"
    ],
    "metrics": [
      "sentinel-latency",
      "sentinel-policy",
      "sentinel-remediation"
    ],
    "cardFinding": "Default traffic, monitored service, and pull requests are simulated.",
    "problem": "A retrieval service can remain available while cost, latency, and answer quality deteriorate together. Engineers need the context behind the regression and a reviewable change—not just another alarm.",
    "contribution": "Implemented canonical telemetry ingestion, correlated anomaly detection, diagnosis, deterministic remediation, sandbox validation, policy checks, and a review interface. Real integration paths exist alongside explicit demonstration defaults.",
    "architecture": "Telemetry sources converge into a validated canonical stream. The investigation follows detection, diagnosis, remediation, validation, and PR creation. Each action checks policy; deployment approval remains outside agent authority.",
    "decisions": [
      {
        "title": "Enforce permission at the action boundary",
        "body": "The policy enforcer permits investigation and pull-request creation while refusing autonomous merge, deployment, and unknown actions. It records the decision. This does not replace authenticating the person making a human-authorized request.",
        "path": "sentinel_core/safety_policy.py",
        "source": "https://github.com/abh2050/sentinel-ai/blob/cdcce69650180b588c5f0a01851736248683c2f3/sentinel_core/safety_policy.py"
      },
      {
        "title": "Patch only the known configuration contract",
        "body": "The remediation implementation updates both field declarations and reset defaults. It returns no change when expected patterns are absent or the fix is already applied, avoiding a misleading empty pull request.",
        "path": "sentinel_core/agents/remediation_agent.py",
        "source": "https://github.com/abh2050/sentinel-ai/blob/cdcce69650180b588c5f0a01851736248683c2f3/sentinel_core/agents/remediation_agent.py"
      }
    ],
    "protocol": "The published incident contrasts healthy, injected-fault, and remediated behavior inside the demo simulator. Sandbox validation runs the actual test suite, but simulated before/after metrics do not establish performance against real production traffic.",
    "tradeoffs": [
      "Sequential stages make dependencies and approval boundaries clear.",
      "Read-only diagnosis tools constrain the effect of a mistaken model explanation.",
      "Deterministic patching is inspectable but intentionally narrower than arbitrary code repair."
    ],
    "limitations": [
      "The default RAG service, traffic, and incident injection are simulated; PRs are simulated unless GitHub is configured.",
      "Remediation supports a known parameter set, not arbitrary incident classes.",
      "Incident state and metric windows are in memory; the deployment guide requires a single instance.",
      "Application policy is not a substitute for authenticated users, least-privilege integration credentials, or protected branches."
    ],
    "production": "Connect actual telemetry, tune baselines to real traffic, persist incident state, enforce authenticated human review, and validate remediation against the target service before enabling real PR creation.",
    "viewer": null,
    "viewerLabel": null,
    "evidencePath": "DEPLOYMENT.md",
    "repository": "https://github.com/abh2050/sentinel-ai",
    "sha": "cdcce69650180b588c5f0a01851736248683c2f3",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/sentinel-ai/blob/cdcce69650180b588c5f0a01851736248683c2f3/DEPLOYMENT.md"
  },
  {
    "slug": "fault-triage-ai",
    "title": "Fault Triage AI",
    "category": "Industrial ML",
    "kicker": "Make the evidence stronger than the explanation.",
    "summary": "Deterministic process measurements and bounded agents, tested against simpler diagnosis and soft-sensor baselines.",
    "status": "Evaluated research system",
    "stack": [
      "Python",
      "scikit-learn",
      "Pydantic",
      "React"
    ],
    "visuals": [
      "fault-architecture",
      "fault-workflow"
    ],
    "metrics": [
      "fault-ranker",
      "fault-chain",
      "fault-sensor"
    ],
    "cardFinding": "The agent chain did not beat the deterministic diagnosis baseline.",
    "problem": "A process operator needs to know what changed, which fault is plausible, and whether a product-quality estimate remains trustworthy. A convincing explanation is useful only if its measurements and limits are inspectable.",
    "contribution": "Built a run-separated simulation-data pipeline, detection and diagnosis models, soft sensors, deterministic evidence tools, bounded investigation agents, evaluation records, and a static results explorer.",
    "architecture": "Offline training and deterministic tools produce measurements. Agents interpret tool outputs through typed contracts. Selected copied measurements are validated before the incident report is exported as static JSON for the browser. The system has no plant-control connection.",
    "decisions": [
      {
        "title": "Keep arithmetic in deterministic tools",
        "body": "Agents receive finished measurements. Reported detection delay, envelope distance, and residuals are checked against tool values. Mismatches fail the incident instead of becoming plausible prose.",
        "path": "docs/adr/0004-agents-do-not-compute.md",
        "source": "https://github.com/abh2050/fault-triage-ai/blob/cebf685a09eda62890d7af809bb02ab0e1e82721/docs/adr/0004-agents-do-not-compute.md"
      },
      {
        "title": "Split complete simulation runs",
        "body": "Neighboring process observations are correlated. Assigning entire run identifiers to a split prevents the model from seeing nearly the same trajectory during both training and evaluation.",
        "path": "docs/adr/0001-run-level-split.md",
        "source": "https://github.com/abh2050/fault-triage-ai/blob/cebf685a09eda62890d7af809bb02ab0e1e82721/docs/adr/0001-run-level-split.md"
      }
    ],
    "protocol": "Evaluation uses Tennessee Eastman process simulation runs held apart from training and calibration. Diagnosis is scored at the defined post-onset investigation window; end-of-run classification is a different task and cannot be substituted as its baseline.",
    "tradeoffs": [
      "The agent layer adds structured records and inspectability, but its final diagnosis accuracy is lower than the ranker.",
      "A physical constraint reduces relative out-of-envelope degradation while worsening in-envelope error. Neither soft sensor beats the mean baseline.",
      "Selective corroboration is a possible next experiment, not an implemented improvement."
    ],
    "limitations": [
      "Inputs are historical process simulation data, not production plant telemetry.",
      "The agent workflow did not improve diagnosis accuracy; the quality estimators did not beat a simple baseline.",
      "No live ingestion, plant-control integration, prospective operator trial, or operational saving is established.",
      "A hash chain helps detect changes but does not protect against rewriting the entire ledger."
    ],
    "production": "Establish useful estimator performance, validate on site-specific data, test selective agent involvement, and define an authenticated operator workflow with prospective evaluation before operational adoption.",
    "viewer": "https://abh2050.github.io/fault-triage-ai/",
    "viewerLabel": "Results explorer",
    "evidencePath": "docs/gates.md",
    "repository": "https://github.com/abh2050/fault-triage-ai",
    "sha": "cebf685a09eda62890d7af809bb02ab0e1e82721",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/fault-triage-ai/blob/cebf685a09eda62890d7af809bb02ab0e1e82721/docs/gates.md"
  },
  {
    "slug": "mlx-sft-pubmedqa",
    "title": "MLX SFT on PubMedQA",
    "category": "Model engineering",
    "kicker": "Train locally. Evaluate beyond the loss curve.",
    "summary": "On-device LoRA fine-tuning with held-out comparisons, checkpoint analysis, and explicit memory and class-level limitations.",
    "status": "Research experiment",
    "stack": [
      "MLX",
      "LoRA",
      "Qwen",
      "Apple silicon"
    ],
    "visuals": [
      "mlx-accuracy",
      "mlx-checkpoints"
    ],
    "metrics": [
      "mlx-base",
      "mlx-lora",
      "mlx-time"
    ],
    "cardFinding": "Test accuracy improved, but the maybe class remains unlearned.",
    "problem": "Can a small local language model learn a domain-specific classification task within a laptop memory budget—and do lower validation losses actually identify better task checkpoints?",
    "contribution": "Ran local supervised LoRA training, deterministic evaluation, checkpoint comparisons, and memory instrumentation. Published accuracy, class-level metrics, confusion matrices, loss curves, and the split contract.",
    "architecture": "Committed dataset splits feed a completion-masked training pipeline. MLX trains adapters locally; a deterministic generation-and-parsing evaluator scores answers. Checkpoint selection analysis uses validation, while final configurations receive held-out test evaluation.",
    "decisions": [
      {
        "title": "Track task accuracy separately from token loss",
        "body": "The output combines a decision and rationale. Token loss evaluates the sequence, while accuracy evaluates the decision. The recorded checkpoint sweep shows that the two signals need not select the same checkpoint.",
        "path": "results/checkpoint_sweep.json",
        "source": "https://github.com/abh2050/mlx-sft-pubmedqa/blob/33771f9271cb4110e049dbc50189c3902799fe64/results/checkpoint_sweep.json"
      },
      {
        "title": "Use completion masking and bounded memory",
        "body": "The training path masks prompt tokens and supports gradient accumulation and cache clearing. This makes the experiment feasible locally without treating memory measurements as portable hardware guarantees.",
        "path": "src/train.py",
        "source": "https://github.com/abh2050/mlx-sft-pubmedqa/blob/33771f9271cb4110e049dbc50189c3902799fe64/src/train.py"
      }
    ],
    "protocol": "PubMedQA examples are assigned to fixed training, validation, and test splits with a shared seed. Base and adapter configurations use greedy decoding and the same answer parser. Each final configuration is tested separately; the checkpoint sweep uses validation only.",
    "tradeoffs": [
      "Small-model training makes local experimentation practical but limits the reasoning capacity being evaluated.",
      "Increasing adapter capacity did not improve held-out accuracy in this experiment.",
      "A parser keeps scoring reproducible, but a changed prompt or response format needs validation."
    ],
    "limitations": [
      "The maybe class has zero F1 across recorded configurations. Higher aggregate accuracy does not mean all labels were learned.",
      "A single seed and a small test sample do not establish statistical significance or generalization.",
      "The task is biomedical question classification, not a validated clinical decision tool.",
      "Training and evaluation memory figures are specific to the recorded Apple hardware and software."
    ],
    "production": "Repeat across seeds, address class imbalance, measure uncertainty, and validate on a representative target dataset. Any clinical application would require a separate domain-specific evaluation and governance process.",
    "viewer": null,
    "viewerLabel": null,
    "evidencePath": "results/metrics.json",
    "repository": "https://github.com/abh2050/mlx-sft-pubmedqa",
    "sha": "33771f9271cb4110e049dbc50189c3902799fe64",
    "reviewed": "2026-10-01",
    "evidenceUrl": "https://github.com/abh2050/mlx-sft-pubmedqa/blob/33771f9271cb4110e049dbc50189c3902799fe64/results/metrics.json"
  }
];
