const crypto = require('node:crypto');

const reviewed = {
  'discussion-412467': {
    fingerprint: '8aa3b5e84ffff7064385469f8c68a03734f771d117508686b8171b89e467818b',
    explanation: 'This screenshot does not show a Microsoft Azure OpenAI request: its SDK-style thinking field is not the Azure OpenAI reasoning parameter. For Azure OpenAI reasoning deployments, Microsoft documents reasoning_effort (high for maximum reasoning) and notes that o-series models do not support temperature. The exact blanks cannot be validated unless the intended SDK and model are identified.',
    sources: [{ title: 'Microsoft Learn: Azure OpenAI reasoning models and supported parameters', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/reasoning' }]
  },
  'discussion-436013': {
    fingerprint: 'e03b4e084cfb1d6c66890e44a98981323570085e4fac349fdaeea838b4a52a73',
    explanation: 'Intended selections for the older Assistants API example are the assistants endpoint and the tools property for function tools. The screenshot does not form a valid JSON request as shown, and current Foundry agent examples use the /agents API with a tools array instead. Treat these as intended choices, not a verified working command.',
    sources: [
      { title: 'Microsoft Learn: Use function calling with Foundry agents', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/function-calling' },
      { title: 'Microsoft Learn: Azure OpenAI API version lifecycle', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle' }
    ]
  },
  'discussion-421554': {
    fingerprint: '56507b4446931194615c48b61c644f013faa68ae45f58bc56c3871689f078c2d',
    explanation: 'Sequence: create an Object Detection project, upload and tag images, then train the object detection model. Classification training is for assigning labels to whole images; this task must locate faulty components within each image.',
    sources: [{ title: 'Microsoft Learn: Build an object detector with Custom Vision', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/get-started-build-detector' }]
  },
  'discussion-421514': {
    fingerprint: '01c9228d171528b4d88717e71f3c3bb56bba07643e323b5be7052e11a40167aa',
    explanation: 'Choose DefaultAzureCredential() and agents.get(agent_name=myAgent). The SDK method retrieves the agent by name. To grant Agent1Dev Team access, separately assign the Foundry User role to its Entra security group at the project scope; the code snippet itself does not create that role assignment.',
    sources: [
      { title: 'Microsoft Learn: AgentsOperations.get', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-projects/azure.ai.projects.operations.agentsoperations' },
      { title: 'Microsoft Learn: Assign Foundry project access to a security group', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/create-projects' }
    ]
  },
  'discussion-421512': {
    fingerprint: 'b21e0ff6a143d6a0e01a030431a9265e5dac5f2aa5e2aa5bb59e154c54c2341c',
    explanation: 'Use videos.create(...) to submit the generation request and videos.retrieve(video.id) to poll its status. The code targets Azure OpenAI v1; Microsoft documents video generation as a v1 preview capability. Verify that the deployment supports video generation and use a supported OpenAI SDK version.',
    sources: [
      { title: 'Microsoft Learn: Azure OpenAI v1 API lifecycle and feature availability', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle' },
      { title: 'Microsoft Learn: Sora 2 video generation and Python SDK', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/video-generation' }
    ]
  },
  'discussion-421560': {
    fingerprint: 'e6df55b690ebbde1638ba99deef7c21ef61637239b184537ac291823fab2f264',
    explanation: 'Suggested values: 0 percent false positives and 25 percent true-positive recall. Precision is the fraction of detected objects that are correct; 100% precision means no false positives among predictions. Recall is true positives divided by all actual positives, and the exhibit reports 25%.',
    sources: [{ title: 'Microsoft Learn: Evaluate a Custom Vision object detector', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/get-started-build-detector' }]
  },
  'discussion-430778': {
    fingerprint: 'cf2f62ff00ec5524cb42647bfbeaa0a61703c807759dc58d4144d4be17d14f24',
    explanation: 'Choose Object Detection and General (compact). Object detection supplies defect locations; the compact General domain can be exported to run locally when internet connectivity is intermittent. Compact domains are optimized for edge constraints.',
    sources: [
      { title: 'Microsoft Learn: Custom Vision object detection domains', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/select-domain' },
      { title: 'Microsoft Learn: Export Custom Vision models for local use', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/export-your-model' }
    ]
  },
  'discussion-430729': {
    fingerprint: '8af7fc32a90c2c91003ed755c64be263679ea76d0eb3b4973bd3ec83aeac657f',
    explanation: 'Sequence: open the project in the Custom Vision portal; upload sample images of the new products; label the sample images; retrain the model; publish the model. These are the documented steps for extending and deploying an updated Custom Vision classifier.',
    sources: [{ title: 'Microsoft Learn: Image classification with Custom Vision', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/quickstarts/image-classification' }]
  },
  'discussion-424405': {
    fingerprint: '1b19816fb6beadc32d1a3d6573ca5d498acc719314a734fc2fd0845a4448d378',
    explanation: 'Use POST with visualFeatures=ImageType. Azure Vision 3.2 defines ImageType as the feature that returns clip-art and line-drawing information.',
    sources: [{ title: 'Microsoft Learn: Analyze Image v3.2 REST API', url: 'https://learn.microsoft.com/en-us/rest/api/computervision/analyze-image/analyze-image?view=rest-computervision-v3.2' }]
  },
  'discussion-424417': {
    fingerprint: 'bfe474529ceacdbbcd9a9dbd94ef4e83bc7df4f4b120b29ae0f63658e83d31b3',
    explanation: 'Suggested answers: No, Yes, Yes. A generic model response is not guaranteed to have high certainty. Adding context about AI models narrows the request, and a system instruction restricting responses to language models better specifies the desired domain. Prompt changes improve likelihood, not certainty.',
    sources: [{ title: 'Microsoft Learn: Prompt engineering techniques', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/prompt-engineering' }]
  },
  'discussion-424420': {
    fingerprint: '554dc34fd22f26cbb274d7e5762f72afa42f078d1853969330163d17c81bddf0',
    explanation: 'Choose Classification, Multiclass (single tag per image), and General (compact). Each image contains exactly one class, and the compact classification domain supports exporting a model for on-device iOS use, including CoreML.',
    sources: [
      { title: 'Microsoft Learn: Custom Vision classification domains', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/select-domain' },
      { title: 'Microsoft Learn: Export Custom Vision models for iOS', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/export-your-model' }
    ]
  },
  'discussion-421547': {
    fingerprint: '83f71a985380071ddffe008b034629595feb3cfa0197f33856523bb3805f9aed',
    explanation: 'Suggested answers: Yes, Yes, No. The confidence comparison includes values equal to 0.75. rectangle.x and rectangle.y are the top-left coordinates; width and height are dimensions, so the code does not calculate the bottom-right coordinates (x+w, y+h).',
    sources: [{ title: 'Microsoft Learn: Analyze Image brand detection response schema', url: 'https://learn.microsoft.com/en-us/rest/api/computervision/analyze-image/analyze-image?view=rest-computervision-v3.2' }]
  },
  'discussion-421545': {
    fingerprint: '5a4b9a59c92c1a5d5c9ec945129323b9b6589dbdc16e272343797868661a3037',
    explanation: 'Knowledge grounding: configure retrieval from approved data sources. Memory: enable agent memory backed by persistent storage. Retrieval grounds answers in curated policy material, while long-term memory carries user preferences between sessions.',
    sources: [
      { title: 'Microsoft Learn: Foundry Agent memory', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/concepts/what-is-memory' },
      { title: 'Microsoft Learn: File search for Foundry agents', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/file-search' }
    ]
  },
  'discussion-421544': {
    fingerprint: '559978c795e5fd629b7dd60ad16327f46da94403ec67eb2191706fe44087c849',
    explanation: 'The exhibit’s intended selections are category AzureKeyVault and AccountManagedIdentity. The 2025-04-01-preview Bicep reference currently names the auth type ManagedIdentity, so the exam’s AccountManagedIdentity label reflects an older naming convention. The selected identity still needs permission to read the required secrets.',
    sources: [
      { title: 'Microsoft Learn: Configure a project managed identity', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/create-projects' },
      { title: 'Microsoft Learn: Connection resource Bicep schema', url: 'https://learn.microsoft.com/en-us/azure/templates/microsoft.cognitiveservices/2025-04-01-preview/accounts/connections' },
      { title: 'Microsoft Learn: Key Vault secret access with Azure RBAC', url: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide' }
    ]
  },
  'discussion-421541': {
    fingerprint: '5fe83408c3286107549a1341212289a1216301b8bc93e75253da0f0d046aa99a',
    explanation: 'HTTP 429: implement exponential backoff with jitter before retrying. HTTP 400 file-size exceeded: split the oversized file into smaller files before uploading. Microsoft documents file-search upload limits and recommends chunking very large documents.',
    sources: [{ title: 'Microsoft Learn: File search limits and troubleshooting', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/file-search' }]
  },
  'discussion-421540': {
    fingerprint: 'ae8878d6f674d091610cda4e50c58cdf21314e1a06a5909a1a89796766112edb',
    explanation: 'Use hierarchical spans to capture nested operations across an agent run, and tool call attributes to record invocation arguments and results. OpenTelemetry spans nest to show the call sequence, and attributes attach key-value metadata to a span.',
    sources: [{ title: 'Microsoft Learn: Trace and observe Foundry agents', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/develop/trace-agents-sdk' }]
  },
  'discussion-421539': {
    fingerprint: 'faf58fca77849b6a366b4a502565fa5551f661e6c92b98027a74a6f2519c0ae7',
    explanation: 'Suggested answers: No, Yes, Yes. Fine-tuning dataset RAI checks are separate from the inference content-filter threshold, so lowering the configured filter does not itself fix failed dataset checks. A higher severity threshold flags fewer harmful outputs than a medium threshold; protected-material evaluation is a separate metric and is not changed by the severity threshold.',
    sources: [
      { title: 'Microsoft Learn: Risk and safety evaluator severity thresholds', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/risk-safety-evaluators' },
      { title: 'Microsoft Learn: Fine-tuning safety and data preparation', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/fine-tuning' }
    ]
  },
  'discussion-421538': {
    fingerprint: '8aaea95681cf46b3de375813aba1fc37330696485ebfb4ac0c4816588e4c2e94',
    explanation: 'Enable a system-assigned managed identity on the Foundry project, then assign that identity the Key Vault Secrets User role on the vault. This provides keyless secret-read access at the vault scope without granting secret management.',
    sources: [
      { title: 'Microsoft Learn: Foundry project managed identity', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/memory-usage' },
      { title: 'Microsoft Learn: Key Vault Secrets User role', url: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide' }
    ]
  },
  'discussion-421532': {
    fingerprint: 'b3f1604cc2aa36e6775fb95d44d722a67e5578645bdfc6643106de4b1f8719f5',
    explanation: 'For a generated natural-language description of each segment, use a string field value type and the generate field method. Video analyzers segment content and generated fields produce model-created text; a table or group describes structure rather than the generated text value.',
    sources: [{ title: 'Microsoft Learn: Create a custom analyzer', url: 'https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/tutorial/create-custom-analyzer' }]
  },
  'discussion-421523': {
    fingerprint: '31f5bb73e8ad872d4431236e4a67d7485bbe623953d29b56541104679e5e6304',
    explanation: 'Set memory scope to "{{$userId}}" and attach the memory search tool. Microsoft documents that this scope resolves the authenticated caller identity automatically and isolates each user’s persistent memories across conversations.',
    sources: [{ title: 'Microsoft Learn: Scope memory per authenticated user', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/memory-usage' }]
  },
  'discussion-421517': {
    fingerprint: '740667624ad4473cb5488dac8edf26e3063757de2a1271bce477f31433ad3d6e',
    explanation: 'Choose Groundedness and Relevance to measure support from the supplied context and whether the answer addresses the query. Choose Protected material to detect sensitive or copyrighted/proprietary material in responses.',
    sources: [
      { title: 'Microsoft Learn: RAG evaluators', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/rag-evaluators' },
      { title: 'Microsoft Learn: Risk and safety evaluators', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/risk-safety-evaluators' }
    ]
  },
  'discussion-421515': {
    fingerprint: 'd8904e6552ba3d96d078766a42249e60eac794587b7549bfc0b174646756276d',
    manualAnswer: 'A,D',
    explanation: 'Use Groundedness to fail unsupported claims and Document Retrieval to compare retrieved documents with the labeled expected context. The latter is the retrieval-stage evaluator that uses labeled relevance data.',
    sources: [{ title: 'Microsoft Learn: RAG evaluators and document retrieval', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/rag-evaluators' }]
  },
  'discussion-424418': {
    fingerprint: '5fd9f023373f14e8053b42867899190a6c892546c9341b2cfcf3c6abf98e2b36',
    explanation: 'Suggested answers: No, Yes, Yes. The /status endpoint checks the container API key without querying the Azure billing endpoint; the container supports logging; and /swagger exposes interactive endpoint documentation.',
    sources: [{ title: 'Microsoft Learn: Validate and run the sentiment container', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/sentiment-opinion-mining/how-to/use-containers' }]
  },
  'discussion-412443': {
    fingerprint: '96683fb810c634e1b9fca1268758bb46c6bc261a79836dace936f953aa660b3f',
    explanation: 'Set the approval step type to ask_question, then gate execute_refund with approval == "approved". The human-in-the-loop question pauses for input; the condition prevents the refund agent step from running unless approval is granted.',
    sources: [{ title: 'Microsoft Learn: Foundry workflow human approval and branching', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/concepts/workflow' }]
  },
  'discussion-412481': {
    fingerprint: 'a49663afceb71d015d3aecdccaf82185b7eb939845cb659c5dad6ac150e1bd4a',
    explanation: 'Enable prompt shields, specifically document attack detection, and set third-party document/screenshot content to be treated as untrusted. Treat retrieved or uploaded files as data rather than instructions and keep higher-trust system instructions outside that content.',
    sources: [{ title: 'Microsoft Learn: Azure AI prompt shields', url: 'https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection' }]
  },
  'discussion-412472': {
    fingerprint: '9e852856c08a8f875759deca64360e0184a70c342d736c72c515e0714e4178da',
    explanation: 'Run the Foundry evaluation in the pull-request workflow, publish its result as a required status check, and configure branch protection so merging is blocked unless the result meets the configured thresholds.',
    sources: [{ title: 'Microsoft Learn: Evaluate agents with CI/CD', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/develop/agent-evaluations' }]
  },
  'discussion-412469': {
    fingerprint: '172618f6443645e76661121c8e6ca41653a1b32bea537727366c590df4054b4a',
    explanation: 'Use Foundry memory for preferences that persist across conversations. Use file search for documents uploaded directly during a chat so the agent can ground answers in those files.',
    sources: [
      { title: 'Microsoft Learn: Foundry Agent memory', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/concepts/what-is-memory' },
      { title: 'Microsoft Learn: Foundry file search', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/file-search' }
    ]
  },
  'discussion-412464': {
    fingerprint: 'd17b415ffe3c19215172f62f4ab2127b3b5b78d717350004a0135d67f77185f3',
    explanation: 'Use code interpreter or a code execution tool for calculations, Bing grounding or a web-search tool for current public websites, and file search for documents uploaded directly to the agent.',
    sources: [
      { title: 'Microsoft Learn: Foundry agent tools', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/overview' },
      { title: 'Microsoft Learn: Foundry file search', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/file-search' }
    ]
  },
  'discussion-412462': {
    fingerprint: 'adfe78f9221fa05b614d2d2bdb704e3c745cc7740160262f1675f4007899975d',
    explanation: 'Configure the model call with required tool choice. This prevents the ticket-triage agent from replying without using a tool when execution requires one.',
    sources: [{ title: 'Microsoft Learn: Function calling with Foundry agents', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/function-calling' }]
  },
  'discussion-412452': {
    fingerprint: 'cc1fa9d59d2579f471ca0c7b05c7cbcc24e3097235fb72e444afcec2acbc29f7',
    explanation: 'Use a workflow with a retrieval step before response generation, publish the agent with its own managed identity, grant tools access through the least-privileged connection/role, and enable Foundry tracing for the workflow run.',
    sources: [
      { title: 'Microsoft Learn: Foundry publishing and agent identity', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/concepts/agent-id' },
      { title: 'Microsoft Learn: Trace Foundry agents', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/develop/trace-agents-sdk' }
    ]
  },
  'discussion-412447': {
    fingerprint: '84218890cbc8fe94def1a3edda1368adc8cb0e7019d4cdcabff9f889570eba64',
    explanation: 'Use groundedness or citation evidence to diagnose unsupported answers. Use the risk and safety evaluator to diagnose policy-violation content.',
    sources: [{ title: 'Microsoft Learn: Foundry risk, safety, and groundedness evaluators', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/rag-evaluators' }]
  },
  'discussion-424410': {
    fingerprint: '89e91afdae2f9ef4fea676964c70b3434a847756b64ce9ff4881347f3e89f6d6',
    explanation: 'For a supported connected Language container: provision an on-premises Kubernetes cluster with internet connectivity, pull the image from Microsoft Container Registry, then run it with the resource endpoint and API key for billing. The application must send document content to the on-premises container endpoint, not directly to the Azure cloud endpoint. Microsoft states the sentiment container sends billing information but not the analyzed text.',
    sources: [{ title: 'Microsoft Learn: Run a Language sentiment container', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/sentiment-opinion-mining/how-to/use-containers' }]
  },
  'discussion-421563': {
    fingerprint: '7190d1c5e14fce8850a64e9af405f2b2ddbea3f3602775c0ae265ed9fcfb88b6',
    explanation: 'Use an object projection for a full JSON representation. For extracted text, a table projection can store shaped text in rows and columns, but an object projection can also store it after shaping it into valid JSON. The question does not specify a downstream use that makes one text projection uniquely necessary. File projections are for normalized binary images, not plain text.',
    sources: [{ title: 'Microsoft Learn: Knowledge-store projections', url: 'https://learn.microsoft.com/en-us/azure/search/knowledge-store-projections-examples' }]
  },
  'discussion-421559': {
    fingerprint: '013697f1ae9a7ffddbfad1af7ab269dc7095c220ac13ae9b21f83b89171f93cb',
    explanation: 'Choose PUT and CognitiveServices from the options shown. The management API example creates a multi-service CognitiveServices account with PUT. Current Foundry resource examples also use the newer AIServices kind, which is not offered in this question.',
    sources: [
      { title: 'Microsoft Learn: Create an AI services account', url: 'https://learn.microsoft.com/en-us/rest/api/aiservices/accountmanagement/accounts/create' },
      { title: 'Microsoft Learn: Create a Foundry resource', url: 'https://learn.microsoft.com/en-us/azure/ai-services/multi-service-resource' }
    ]
  },
  'discussion-424415': {
    fingerprint: '1b52ea9ae850d7b60aba661d508f0a43693053139a3a3c022ea8dce1c13d3aae',
    explanation: 'Use Document Intelligence Read to extract text from the PDF documents, then Azure Language for sentiment analysis. Microsoft recommends the document-optimized Read model for scanned and digital documents.',
    sources: [
      { title: 'Microsoft Learn: OCR for documents', url: 'https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-ocr' },
      { title: 'Microsoft Learn: Sentiment analysis', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/sentiment-opinion-mining/overview' }
    ]
  },
  'discussion-424414': {
    fingerprint: 'c136917657f225fed788120df71c1720224fa51fff1807729ebbb44b1b8eaebf',
    explanation: 'Choose model catalog leaderboards and model cards for comparison, and a serverless API deployment to consume a supported model without hosting it in the subscription. Microsoft describes this serverless option for Foundry classic hub-based projects; availability depends on the model and project type.',
    sources: [{ title: 'Microsoft Learn: Serverless API deployments', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/deploy-models-serverless' }]
  },
  'discussion-430787': {
    fingerprint: '2924801a1a2fdd9cbd898c6b468cef8bd142fb20f80feb0561de9da511bedcdb',
    explanation: 'Choose AnalyzeTextOptions and client.analyze_text. The options accept text and blocklist_names; halt_on_blocklist_hit=False allows the other configured analyses to continue even when the blocklist matches.',
    sources: [
      { title: 'Microsoft Learn: AnalyzeTextOptions', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-contentsafety/azure.ai.contentsafety.models.analyzetextoptions' },
      { title: 'Microsoft Learn: ContentSafetyClient', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-contentsafety/azure.ai.contentsafety.contentsafetyclient' }
    ]
  },
  'discussion-430811': {
    fingerprint: '8e8e71cdf6c3baee4c2e3365109e7bbfc2afac4e403bc958e2e8da67ae428b8a',
    explanation: 'Choose the textanalytics/sentiment image from Microsoft Container Registry and the Language resource endpoint for Billing. The listed endpoint option uses http, although the scenario and Microsoft documentation specify https; use the documented HTTPS endpoint in a real command.',
    sources: [{ title: 'Microsoft Learn: Run the sentiment container', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/sentiment-opinion-mining/how-to/use-containers' }]
  },
  'discussion-430776': {
    fingerprint: 'dff2eb37b923b5a37113e539aa7a49c9305606df376783b05f2b3d7d7acbe2f3',
    explanation: 'Use Azure Vision for extracting text from road-sign images, then Azure Language for identifying and linking well-known locations. Microsoft recommends image OCR for street signs and documents entity linking for recognizable places.',
    sources: [
      { title: 'Microsoft Learn: OCR for images', url: 'https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-ocr' },
      { title: 'Microsoft Learn: Entity linking', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/entity-linking/overview' }
    ]
  },
  'discussion-421549': {
    fingerprint: '75257d351f3db27067279f08273cc2673e7b1dd296c323d3088e7c2bd1a5634a',
    explanation: 'Choose CognitiveServices and --encryption from the options shown. CognitiveServices is the multi-service account kind that supports a shared key and endpoint for multiple APIs; --encryption supplies the Key Vault key properties. A working customer-managed-key configuration also needs an appropriate managed identity and Key Vault permissions, which the pictured command does not show.',
    sources: [
      { title: 'Microsoft Learn: Azure CLI account creation', url: 'https://learn.microsoft.com/en-us/cli/azure/cognitiveservices/account' },
      { title: 'Microsoft Learn: Customer-managed key prerequisites', url: 'https://learn.microsoft.com/en-us/azure/ai-services/encryption/cognitive-services-encryption-keys-portal' }
    ]
  },
  'discussion-421550': {
    fingerprint: '1eb86b55588da41bbd052a73ff5f3c4bb3c694c487817ca43283fe767857c40a',
    explanation: 'Choose AnalyzeTextOptions(text=comment), then client.analyze_text(request). The response contains category analyses, and the existing code selects the self-harm category and reads its severity.',
    sources: [{ title: 'Microsoft Learn: Analyze text with Python', url: 'https://learn.microsoft.com/en-us/azure/ai-services/content-safety/quickstart-text' }]
  },
  'discussion-424413': {
    fingerprint: '758c6a6dfaba0e0f07b6cd5dfc86e77b219e4e89702b42bcaac78fb58c997f7d',
    explanation: 'Suggested answers: No, No, Yes. The code calls entity linking, not detect_language; the SDK defaults to English when no language is supplied. The entity URL points to a knowledge-base page such as Wikipedia, not necessarily a Bing search. Each match includes an offset and length in the document.',
    sources: [
      { title: 'Microsoft Learn: TextAnalyticsClient', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-textanalytics/azure.ai.textanalytics.textanalyticsclient' },
      { title: 'Microsoft Learn: LinkedEntity and matches', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-textanalytics/azure.ai.textanalytics.linkedentity' }
    ]
  },
  'discussion-435372': {
    fingerprint: 'b99f138c36984aa15641c70efb86123fed90acec8a882fe2fe13f91e90a2afae',
    explanation: 'Intended comparison: an embeddings request returns a vector, and a valid structured-output request can return schema-shaped JSON; it does not guarantee that risks exist. However, request_b as pictured omits the model and additionalProperties: false required for strict structured outputs, so it cannot be assumed to return the illustrated JSON as written.',
    sources: [
      { title: 'Microsoft Learn: Understand embeddings', url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/understand-embeddings' },
      { title: 'Microsoft Learn: Structured outputs', url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/structured-outputs' },
      { title: 'Microsoft Learn: Azure OpenAI v1 API', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle' }
    ]
  },
  'discussion-421558': {
    fingerprint: '078979249ea0e06121fdc5c58107cd61a4720f141d26d8cb977db82ae214cd25',
    explanation: 'Create a new query key, update the application to use it, and then delete the compromised query key. Query keys allow read-only access to the documents collection; changing the application before deleting the old key minimizes downtime.',
    sources: [{ title: 'Microsoft Learn: Azure AI Search API keys', url: 'https://learn.microsoft.com/en-us/azure/search/search-security-api-keys' }]
  },
  'discussion-430795': {
    fingerprint: '888319370a6a8d26edfc867045588e802c1f87b02f5a2687e9d4cb229b32349d',
    explanation: 'The available actions do not clearly describe three mandatory steps for the scenario. Microsoft documents running a connected custom speech-to-text container with the model ID and a volume; the model downloads on first run if not already present. Approval is required for a disconnected container, but the question does not say the host is disconnected.',
    sources: [
      { title: 'Microsoft Learn: Custom speech-to-text containers', url: 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-container-cstt' },
      { title: 'Microsoft Learn: Run speech containers', url: 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-container-howto' }
    ]
  },
  'discussion-434737': {
    fingerprint: 'e6582ff9f659f0516c3750ab844b7a42ece4e57c6ad0e528592c63ca35c00147',
    explanation: 'Suggested answers: No, Yes, Yes. The discount_code property is required but its value can be null, so a receipt need not have an actual discount code. The schema uses required properties and additionalProperties: false for both objects, and structured outputs follow the schema property order.',
    sources: [{ title: 'Microsoft Learn: Structured outputs schema requirements and key ordering', url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/structured-outputs' }]
  },
  'discussion-430709': {
    fingerprint: '798280114d376b90ea03a513c574df451fd5e1dd84f6eecb5e93aefa4076d61b',
    explanation: 'Choose a private endpoint for network access and Azure roles for index-specific query access. Also disable public network access on the search service: creating a private endpoint alone does not necessarily block the public endpoint. Assign Search Index Data Reader at each permitted index scope.',
    sources: [
      { title: 'Microsoft Learn: Create a private endpoint and disable public access', url: 'https://learn.microsoft.com/en-us/azure/search/service-create-private-endpoint' },
      { title: 'Microsoft Learn: Assign index-scoped search roles', url: 'https://learn.microsoft.com/en-us/azure/search/search-security-rbac' }
    ]
  },
  'discussion-433940': {
    fingerprint: '5d66c611bb3df2645037dfb7a66dc337d9368c5f7f4ed8755576c70ec1af8370',
    manualAnswer: 'D',
    explanation: 'Choose Priming. The system message supplies initial instructions and context that shape the model’s role, tone, and response style. It is not chain-of-thought prompting or few-shot learning because no worked examples are provided.',
    sources: [{ title: 'Microsoft Learn: Prompt engineering techniques', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/prompt-engineering' }]
  },
  'discussion-436170': {
    fingerprint: '52e4a56c90e2c018c2661c8047240696fddbb586575ebab3edab2941643ef384',
    manualAnswer: 'A',
    explanation: 'Choose text-embedding-ada-002. It is an embeddings model that converts text to vectors; cosine similarity compares those vectors. GPT-4 and GPT-35 Turbo are generative chat models, not embedding models.',
    sources: [
      { title: 'Microsoft Learn: Foundry models and embeddings', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/foundry-models/concepts/models-sold-directly-by-azure' },
      { title: 'Microsoft Learn: Embeddings and cosine similarity', url: 'https://learn.microsoft.com/en-us/azure/foundry-classic/openai/concepts/understand-embeddings' }
    ]
  },
  'discussion-434044': {
    fingerprint: 'e6228e0d90190106ddb6054127a58023681ae87d012e6f8a9c154925af1f2181',
    manualAnswer: 'A',
    explanation: 'Call TextAnalyticsClient.recognize_entities(). This uses Azure Language’s prebuilt named entity recognition to extract common categories such as people, organizations, locations, and date/time without training a custom model.',
    sources: [
      { title: 'Microsoft Learn: TextAnalyticsClient Python API', url: 'https://learn.microsoft.com/en-us/python/api/azure-ai-textanalytics/azure.ai.textanalytics.textanalyticsclient?view=azure-python' },
      { title: 'Microsoft Learn: Named entity recognition', url: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/named-entity-recognition/overview' }
    ]
  },
  'discussion-436151': {
    fingerprint: 'cdb2dba0cb8d4de2b2016e7de875abe104faed3ad2a9277ad98558f19d959eb3',
    manualAnswer: 'No, Yes, Yes',
    explanation: 'Suggested answers: No, Yes, Yes. The requested Tags and Description features do not identify a person; the tags feature returns detected concepts with confidence; and open(local_image, "rb") reads a local image file as binary data.',
    sources: [
      { title: 'Microsoft Learn: Image Analysis API 3.2', url: 'https://learn.microsoft.com/en-us/rest/api/computervision/analyze-image/analyze-image?view=rest-computervision-v3.2' },
      { title: 'Microsoft Learn: Image Analysis Python quickstart', url: 'https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/quickstarts-sdk/image-analysis-client-library-40?pivots=programming-language-python' }
    ]
  },
  'discussion-434056': {
    fingerprint: 'd7cc62e74234581acb63a22503deb4c633d1443e1226f9a74df5e9cf5644a2ea',
    manualAnswer: 'D,E',
    explanation: 'Choose Image descriptions to generate a caption, and Image type detection to distinguish photographs from drawings. The Vision ImageType feature identifies clip art and line drawings, while captions produce a sentence describing image content.',
    sources: [
      { title: 'Microsoft Learn: Analyze Image 3.2 ImageType feature', url: 'https://learn.microsoft.com/en-us/rest/api/computervision/analyze-image/analyze-image?view=rest-computervision-v3.2' },
      { title: 'Microsoft Learn: Image captions', url: 'https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/concept-describe-images-40' }
    ]
  },
  'discussion-434600': {
    fingerprint: '04f90409d9133d0df720fcc8a2662adc934910828072cdce031e6f5a1b7a02c9',
    manualAnswer: 'B',
    explanation: 'Best fit: add an application-level completeness evaluation/reflection step before returning the response, and retry or revise when required details are missing. This is a self-critique loop, not streaming, model-size reduction, or lowering max_tokens. The study guide names reflection and self-critique as techniques; the question’s “retry evaluation” wording is imprecise.',
    sources: [{ title: 'Microsoft Learn: AI-103 study guide and skills measured', url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103' }]
  },
  'discussion-430747': {
    fingerprint: 'b64b0a381febcb6203cc3d83aa3bf3b589e831222d3f0edab9e0673ac22770c2',
    manualAnswer: 'D',
    explanation: 'Use the Keys and Endpoint blade. Microsoft documents that a service resource’s endpoint and keys are in the resource’s Keys & Endpoint section under Resource Management.',
    sources: [{ title: 'Microsoft Learn: Authentication in Foundry Tools', url: 'https://learn.microsoft.com/en-us/azure/ai-services/authentication' }]
  },
  'discussion-435443': {
    fingerprint: '39cf8c2051d94ba2939b24139c6f6a4e15a4ce90d15d295573a4e8e6aff06522',
    explanation: 'The apparent intended answers are Yes, No, No: the example names three voices, only two locales, and requests an advertisement style for the last voice. However, the pictured SSML lacks required namespace declarations, so the request as shown is not valid SSML and its claimed audio output cannot be verified without correcting it. Style support also depends on the selected voice.',
    sources: [
      { title: 'Microsoft Learn: SSML structure and required namespaces', url: 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-structure' },
      { title: 'Microsoft Learn: SSML voices and speaking styles', url: 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-voice' }
    ]
  },
  'discussion-430726': {
    fingerprint: '2c364b411fc2b14b0544e8ccde5331df0b7f41ac1f9c6d3acb22041bb14c1d15',
    explanation: 'Use a Microsoft Entra bearer token for each authorized application, and use the deployment name to select its model deployment. Assign the appropriate resource-scoped role to the application identities; a shared API key would not distinguish the apps.',
    sources: [
      { title: 'Microsoft Learn: Azure OpenAI REST authentication and deployment names', url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/reference' },
      { title: 'Microsoft Learn: Azure OpenAI role-based access control', url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/role-based-access-control' }
    ]
  },
  'discussion-435381': {
    fingerprint: '82cf3e9df35c62f88178a449b4d340460ba468e56e69d4679adcef23563adfc6',
    explanation: 'Change the domain to General (compact), retrain the model, and then export it. Microsoft documents that export requires a compact domain and a retrained iteration. The question inconsistently describes the project as both object detection and classification; verify that the compact domain and export format support the actual project type.',
    sources: [{ title: 'Microsoft Learn: Export a Custom Vision model', url: 'https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/export-your-model' }]
  },
  'discussion-412450': {
    fingerprint: '15a6eb2eb791b71e6ffd6d80920fa29ff19bba6f185e80317353ede3cf077874',
    explanation: 'Best match among the listed choices: Model Availability Rate and Provisioned Utilization, plus the RequestResponse diagnostic log. Availability measures server errors, while provisioned utilization can indicate capacity-related throttling; availability alone does not capture HTTP 429, and provisioned utilization applies to provisioned deployments. A "no relevant information" response can also require investigation of the retrieval pipeline.',
    sources: [{ title: 'Microsoft Learn: Monitoring data reference for Azure OpenAI', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/openai/monitor-openai-reference' }]
  },
  'discussion-421525': {
    fingerprint: '0a8e8945ec38990d77fdc8b2304f7daa2cb05a73cf3fcaf9dede2d5f255d51ff',
    explanation: 'Use the Sequential template. Add a condition that routes high-risk updates to an Ask a question node for approval; low-risk updates can proceed without that approval.',
    sources: [{ title: 'Microsoft Learn: Build a workflow in Microsoft Foundry', url: 'https://learn.microsoft.com/en-us/azure/ai-foundry/agents/concepts/workflow' }]
  },
  'discussion-433809': {
    fingerprint: 'ad3e9b212a6c37d82610ff98bf7ac2f3e8e64db98ce13bcac3c8691a110638b0',
    explanation: 'Microsoft documents a custom domain and an appropriate Speech role assignment as prerequisites for Microsoft Entra authentication. The listed choices include the custom subdomain but do not clearly include the required role assignment, so a second selection cannot be verified from this documentation.',
    sources: [{ title: 'Microsoft Learn: Configure Microsoft Entra authentication for Speech', url: 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-configure-azure-ad-auth' }]
  }
};

function fingerprint(question) {
  const material = JSON.stringify({ text: question.text, images: question.images, choices: question.choices.map((choice) => ({ letter: choice.letter, text: choice.text })) });
  return crypto.createHash('sha256').update(material).digest('hex');
}

function attachResearch(question, catalog = reviewed) {
  const entry = catalog[question.id];
  if (!entry || entry.fingerprint !== fingerprint(question)) {
    if (!question.research) return question;
    const updated = { ...question };
    delete updated.research;
    return updated;
  }
  const research = { origin: 'microsoft-learn-review', explanation: entry.explanation, sources: entry.sources };
  const updated = { ...question, research };
  if (entry.manualAnswer) {
    updated.answer = `Microsoft Learn manual answer: ${entry.manualAnswer}`;
    updated.answerSource = 'manual';
  } else {
    updated.answer = 'Microsoft Learn research answer: see the Microsoft Learn-based analysis below.';
    updated.answerSource = 'manual';
  }
  const unchanged = JSON.stringify(question.research) === JSON.stringify(research)
    && question.answer === updated.answer
    && question.answerSource === updated.answerSource;
  return unchanged ? question : updated;
}

module.exports = { fingerprint, attachResearch };