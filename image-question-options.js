const { fingerprint } = require('./researched-answers');

const field = (label, options, correct = []) => ({
  label,
  options: options.map((text) => ({ text, correct: correct.includes(text) })),
});

const reviewedImageChoices = {
  'discussion-412467': {
    fingerprint: '8aa3b5e84ffff7064385469f8c68a03734f771d117508686b8171b89e467818b',
    gradeable: false,
    fields: [
      field('Temperature', ['0', '1']),
      field('Reasoning effort', ['low', 'medium', 'high']),
    ],
  },
  'discussion-421525': {
    fingerprint: '0a8e8945ec38990d77fdc8b2304f7daa2cb05a73cf3fcaf9dede2d5f255d51ff',
    fields: [
      field('Orchestration pattern', ['Sequential template', 'Group chat template', 'Human-in-the-loop template'], ['Sequential template']),
      field('Approval checkpoint', ['Basic chat node', 'Condition statement', 'Ask a question node'], ['Condition statement']),
    ],
  },
  'discussion-430726': {
    fingerprint: '2c364b411fc2b14b0544e8ccde5331df0b7f41ac1f9c6d3acb22041bb14c1d15',
    fields: [
      field('Provide access by using', ['API key', 'Bearer token', 'SAS token'], ['Bearer token']),
      field('Connect by using', ['API key', 'Deployment endpoint', 'Deployment name', 'Deployment type'], ['Deployment name']),
    ],
  },
  qqq1: {
    fingerprint: '3dbb56288f45f6310e665d99eecc4df5ebd55f65144fbd066f61ab96100e0ce6',
    fields: [
      field('Deployment type', ['Standard', 'Global Standard', 'Global Provisioned'], ['Standard']),
      field('Version update policy', ['Once the current version expires', 'Opt out of automatic model version upgrades', 'Upgrade once a new default version becomes available'], ['Opt out of automatic model version upgrades']),
    ],
  },
  qqq4: {
    fingerprint: 'de5e01e49204ac0b3b3113d5365c25b57589d32e04e3cfbfe90bea84403f3c1b',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['No']),
    ],
  },
  qqq5: {
    fingerprint: '0d895a1b9598f96efb9971e46692b12ca108d808f3c9d344f1ab4d4b6b8f90fc',
    fields: [
      field('Pipeline1', ['Single-file task in standard mode', 'Single-file task in pro mode', 'Multi-file task in pro mode'], ['Single-file task in standard mode']),
      field('Pipeline2', ['Single-file task in standard mode', 'Single-file task in pro mode', 'Multi-file task in pro mode'], ['Multi-file task in pro mode']),
    ],
  },
  qqq6: {
    fingerprint: '72bda061bb095f2d99098cf635905334214a79a6d7f6fbf46c02dd240dcdd61e',
    fields: [
      field('Credential', ['AzureKeyCredential', 'ClientSecretCredential', 'DefaultAzureCredential'], ['DefaultAzureCredential']),
      field('Responses method', ['compact', 'create', 'retrieve'], ['create']),
    ],
  },
  qqq7: {
    fingerprint: 'a4bac89cd91f4fc16fb75828e76a89b2ae5f12a5778fffa80b557fdbd7603bec',
    fields: [
      field('If/else condition', ['IsBlank(Local.Var01)', 'IsEmpty(Local.Var01)', 'Not(IsBlank(Local.Var01))'], ['Not(IsBlank(Local.Var01))']),
      field('Send message expression', ['{Local.Var01}', '{Upper(Local.Var01)}', '{Upper(Var01)}'], ['{Upper(Local.Var01)}']),
    ],
  },
  qqq8: {
    fingerprint: '458e08ca5989f75b32a3116fd29d60b871ab6858864532aec5a5942b5524e862',
    fields: [
      field('Guardrails', [
        'Select Tool call and set Action to Block.',
        'Select User input and Output and set Action to Annotate.',
        'Select User input and Tool response and set Action to Annotate.',
        'Select User input, Output, Tool response, and Tool call and set Action to Block.',
      ], ['Select User input, Output, Tool response, and Tool call and set Action to Block.']),
      field('Storage access', [
        'Storage account access keys',
        'A user-assigned identity with Storage Queue Data Contributor',
        'A system-assigned identity with Storage Blob Data Reader',
        'A system-assigned identity with Storage Blob Data Contributor',
      ], ['A system-assigned identity with Storage Blob Data Reader']),
    ],
  },
  'discussion-435381': {
    fingerprint: '82cf3e9df35c62f88178a449b4d340460ba468e56e69d4679adcef23563adfc6',
    fields: [
      field('Step 1: Domain', ['General', 'General (compact)'], ['General (compact)']),
      field('Step 2: Training', ['Retrain the model', 'Publish the existing iteration'], ['Retrain the model']),
      field('Step 3: Export', ['Export the model', 'Publish the model'], ['Export the model']),
    ],
  },
  'discussion-412450': {
    fingerprint: '15a6eb2eb791b71e6ffd6d80920fa29ff19bba6f185e80317353ede3cf077874',
    fields: [
      field('Metrics to enable', ['Model Availability Rate and Provisioned Utilization', 'Only Tokens Cache Match Rate', 'Only Total Requests filtered to status code 200', 'Time To Response and Total Tokens'], ['Model Availability Rate and Provisioned Utilization']),
      field('Diagnostic log', ['AllMetrics', 'audit', 'RequestResponse', 'trace'], ['RequestResponse']),
    ],
  },
  'discussion-435443': {
    fingerprint: '39cf8c2051d94ba2939b24139c6f6a4e15a4ce90d15d295573a4e8e6aff06522',
    gradeable: false,
    fields: [
      field('Statement 1', ['Yes', 'No']),
      field('Statement 2', ['Yes', 'No']),
      field('Statement 3', ['Yes', 'No']),
    ],
  },
  'discussion-434737': {
    fingerprint: 'e6582ff9f659f0516c3750ab844b7a42ece4e57c6ad0e528592c63ca35c00147',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
  'discussion-430709': {
    fingerprint: '798280114d376b90ea03a513c574df451fd5e1dd84f6eecb5e93aefa4076d61b',
    fields: [
      field('Prevent access from the internet', ['Configure an IP firewall', 'Create a private endpoint', 'Use Azure roles'], ['Create a private endpoint']),
      field('Limit access to query specific indexes', ['Create a private endpoint', 'Use Azure roles', 'Use key authentication'], ['Use Azure roles']),
    ],
  },
  'discussion-424413': {
    fingerprint: '758c6a6dfaba0e0f07b6cd5dfc86e77b219e4e89702b42bcaac78fb58c997f7d',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['No']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
  'discussion-435372': {
    fingerprint: 'b99f138c36984aa15641c70efb86123fed90acec8a882fe2fe13f91e90a2afae',
    gradeable: false,
    fields: [
      field('Statement 1', ['Yes', 'No']),
      field('Statement 2', ['Yes', 'No']),
      field('Statement 3', ['Yes', 'No']),
    ],
  },
  'discussion-436013': {
    fingerprint: 'e03b4e084cfb1d6c66890e44a98981323570085e4fac349fdaeea838b4a52a73',
    gradeable: false,
    fields: [
      field('Endpoint path', ['assistants', 'completions', 'embeddings', 'threads']),
      field('Function tool property', ['functions', 'tool_resources', 'tools']),
    ],
  },
  'discussion-421558': {
    fingerprint: '078979249ea0e06121fdc5c58107cd61a4720f141d26d8cb977db82ae214cd25',
    fields: [
      field('Step 1', ['Add a new query key', 'Regenerate the primary admin key', 'Regenerate the secondary admin key'], ['Add a new query key']),
      field('Step 2', ['Change the app to use the new key', 'Change the app to use the secondary admin key', 'Delete the compromised key'], ['Change the app to use the new key']),
      field('Step 3', ['Delete the compromised key', 'Regenerate the primary admin key', 'Regenerate the secondary admin key'], ['Delete the compromised key']),
    ],
  },
  'discussion-430795': {
    fingerprint: '888319370a6a8d26edfc867045588e802c1f87b02f5a2687e9d4cb229b32349d',
    gradeable: false,
    fields: [
      field('Step 1', ['Request approval for disconnected use', 'Pull the image from Microsoft Container Registry']),
      field('Step 2', ['Export model1 to Host1', 'Provision an internet-connected Kubernetes cluster']),
      field('Step 3', ['Run the container with model1', 'Download a different base image']),
    ],
  },
  'discussion-424410': {
    fingerprint: '89e91afdae2f9ef4fea676964c70b3434a847756b64ce9ff4881347f3e89f6d6',
    fields: [
      field('Step 1: Host', ['Provision an internet-connected on-premises Kubernetes cluster', 'Provision a cluster isolated from the internet'], ['Provision an internet-connected on-premises Kubernetes cluster']),
      field('Step 2: Image', ['Pull the image from Docker Hub', 'Pull the image from Microsoft Container Registry (MCR)'], ['Pull the image from Microsoft Container Registry (MCR)']),
      field('Step 3: Run', ['Run with an API key and Azure resource endpoint', 'Run with an App ID and client secret'], ['Run with an API key and Azure resource endpoint']),
    ],
  },
  'discussion-430776': {
    fingerprint: 'dff2eb37b923b5a37113e539aa7a49c9305606df376783b05f2b3d7d7acbe2f3',
    fields: [
      field('Extract the text', ['Azure Document Intelligence in Foundry Tools', 'Azure Language in Foundry Tools', 'Azure AI Search', 'Azure Vision in Foundry Tools'], ['Azure Vision in Foundry Tools']),
      field('Identify well-known locations', ['Azure Document Intelligence in Foundry Tools', 'Azure Language in Foundry Tools', 'Azure AI Search', 'Azure Vision in Foundry Tools'], ['Azure Language in Foundry Tools']),
    ],
  },
  'discussion-421549': {
    fingerprint: '75257d351f3db27067279f08273cc2673e7b1dd296c323d3088e7c2bd1a5634a',
    gradeable: false,
    fields: [
      field('Resource kind', ['AIServices', 'LanguageAuthoring', 'OpenAI']),
      field('CLI option', ['--api-properties', '--assign-identity', '--encryption']),
    ],
  },
  'discussion-421550': {
    fingerprint: '1eb86b55588da41bbd052a73ff5f3c4bb3c694c487817ca43283fe767857c40a',
    fields: [
      field('Request type and arguments', [
        'AnalyzeTextOptions(text=comment)',
        'AnalyzeTextOptions(categories=comment)',
        'AnalyzeImageOptions(text=comment)',
        'TextCategory.SELF_HARM(comment)',
      ], ['AnalyzeTextOptions(text=comment)']),
      field('Client method', ['client.analyze_image(request)', 'client.analyze_text(request)', 'client.moderate_text(request)', 'client.path(request)'], ['client.analyze_text(request)']),
    ],
  },
  'discussion-421563': {
    fingerprint: '7190d1c5e14fce8850a64e9af405f2b2ddbea3f3602775c0ae265ed9fcfb88b6',
    gradeable: false,
    fields: [
      field('JSON data projection', ['File projection', 'Object projection', 'Table projection'], ['Object projection']),
      field('Extracted text projection', ['File projection', 'Object projection', 'Table projection']),
    ],
  },
  'discussion-421559': {
    fingerprint: '013697f1ae9a7ffddbfad1af7ab269dc7095c220ac13ae9b21f83b89171f93cb',
    fields: [
      field('HTTP method', ['PATCH', 'POST', 'PUT'], ['PUT']),
      field('Resource kind', ['CognitiveServices', 'ComputerVision', 'TextAnalytics'], ['CognitiveServices']),
    ],
  },
  'discussion-424415': {
    fingerprint: '1b52ea9ae850d7b60aba661d508f0a43693053139a3a3c022ea8dce1c13d3aae',
    fields: [
      field('Extract text from PDFs', ['Azure AI Search', 'Azure Vision in Foundry Tools', 'Azure Document Intelligence in Foundry Tools'], ['Azure Document Intelligence in Foundry Tools']),
      field('Perform sentiment analysis', ['Azure AI Search', 'Azure Vision in Foundry Tools', 'Azure Document Intelligence in Foundry Tools', 'Azure Language in Foundry Tools'], ['Azure Language in Foundry Tools']),
    ],
  },
  'discussion-424414': {
    fingerprint: 'c136917657f225fed788120df71c1720224fa51fff1807729ebbb44b1b8eaebf',
    fields: [
      field('Model evaluation', ['Configure private endpoint access', 'Use deployment lists and license tabs', 'Use tool catalog connections and run traces', 'Use model catalog leaderboards and model cards'], ['Use model catalog leaderboards and model cards']),
      field('Deployment option', ['Bring your own model', 'Build a vector index', 'Use a serverless deployment', 'Use a managed compute deployment'], ['Use a serverless deployment']),
    ],
  },
  'discussion-430787': {
    fingerprint: '2924801a1a2fdd9cbd898c6b468cef8bd142fb20f80feb0561de9da511bedcdb',
    fields: [
      field('Request type and arguments', ['AddOrUpdateTextBlocklistItemsOptions', 'AnalyzeImageOptions', 'AnalyzeTextOptions(text=input_text, blocklist_names=[blocklist_name], halt_on_blocklist_hit=False)', 'TextBlocklist'], ['AnalyzeTextOptions(text=input_text, blocklist_names=[blocklist_name], halt_on_blocklist_hit=False)']),
      field('Client method', ['client.add_or_update_blocklist_items', 'client.analyze_image', 'client.analyze_text', 'client.list_text_blocklists'], ['client.analyze_text']),
    ],
  },
  'discussion-430811': {
    fingerprint: '8e8e71cdf6c3baee4c2e3365109e7bbfc2afac4e403bc958e2e8da67ae428b8a',
    fields: [
      field('Container image', ['textanalytics/keyphrase', 'textanalytics/sentiment'], ['textanalytics/sentiment']),
      field('Billing endpoint', ['http://contoso.cognitiveservices.azure.com', 'https://contoso.cognitiveservices.azure.com'], ['http://contoso.cognitiveservices.azure.com']),
    ],
  },
  'discussion-421554': {
    fingerprint: '56507b4446931194615c48b61c644f013faa68ae45f58bc56c3871689f078c2d',
    fields: [
      field('Step 1', ['Initialize the training dataset', 'Train the classifier model', 'Create an object detection project'], ['Create an object detection project']),
      field('Step 2', ['Upload and tag images', 'Train the object detection model'], ['Upload and tag images']),
      field('Step 3', ['Train the classifier model', 'Train the object detection model'], ['Train the object detection model']),
    ],
  },
  'discussion-421514': {
    fingerprint: '01c9228d171528b4d88717e71f3c3bb56bba07643e323b5be7052e11a40167aa',
    fields: [
      field('Credential', ['AzureKeyCredential()', 'DefaultAzureCredential()', 'None'], ['DefaultAzureCredential()']),
      field('Agent operation', ['create_version', 'get', 'get_version'], ['get']),
    ],
  },
  'discussion-421512': {
    fingerprint: 'b21e0ff6a143d6a0e01a030431a9265e5dac5f2aa5e2aa5bb59e154c54c2341c',
    fields: [
      field('Create video method', ['client.videos.create', 'client.videos.download_content', 'client.videos.list', 'client.videos.retrieve'], ['client.videos.create']),
      field('Poll status method', ['client.videos.create', 'client.videos.download_content', 'client.videos.list', 'client.videos.retrieve'], ['client.videos.retrieve']),
    ],
  },
  'discussion-421560': {
    fingerprint: 'e6df55b690ebbde1638ba99deef7c21ef61637239b184537ac291823fab2f264',
    fields: [
      field('Percentage of false positives', ['0', '25', '30', '50', '100'], ['0']),
      field('True positives divided by all actual positives', ['25', '30', '50', '100'], ['25']),
    ],
  },
  'discussion-430778': {
    fingerprint: 'cf2f62ff00ec5524cb42647bfbeaa0a61703c807759dc58d4144d4be17d14f24',
    fields: [
      field('Project type', ['Classification', 'Object detection'], ['Object detection']),
      field('Domain', ['General', 'General (compact)'], ['General (compact)']),
    ],
  },
  'discussion-430729': {
    fingerprint: '8af7fc32a90c2c91003ed755c64be263679ea76d0eb3b4973bd3ec83aeac657f',
    fields: [
      field('Step 1', ['Open the project in the Custom Vision portal', 'Open the workspace in Azure Machine Learning studio', 'Open the project in Vision Studio'], ['Open the project in the Custom Vision portal']),
      field('Step 2', ['Upload sample images of the new products', 'Label the sample images', 'Retrain the model', 'Publish the model'], ['Upload sample images of the new products']),
      field('Step 3', ['Upload sample images of the new products', 'Label the sample images', 'Retrain the model', 'Publish the model'], ['Label the sample images']),
      field('Step 4', ['Upload sample images of the new products', 'Label the sample images', 'Retrain the model', 'Publish the model'], ['Retrain the model']),
      field('Step 5', ['Upload sample images of the new products', 'Label the sample images', 'Retrain the model', 'Publish the model'], ['Publish the model']),
    ],
  },
  'discussion-424405': {
    fingerprint: '1b19816fb6beadc32d1a3d6573ca5d498acc719314a734fc2fd0845a4448d378',
    fields: [
      field('HTTP method', ['GET', 'PATCH', 'POST'], ['POST']),
      field('visualFeatures', ['description', 'imageType', 'objects', 'tags'], ['imageType']),
    ],
  },
  'discussion-424417': {
    fingerprint: 'bfe474529ceacdbbcd9a9dbd94ef4e83bc7df4f4b120b29ae0f63658e83d31b3',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
  'discussion-424420': {
    fingerprint: '554dc34fd22f26cbb274d7e5762f72afa42f078d1853969330163d17c81bddf0',
    fields: [
      field('Project type', ['Classification', 'Object Detection'], ['Classification']),
      field('Classification type', ['Multiclass (single tag per image)', 'Multilabel (multiple tags per image)'], ['Multiclass (single tag per image)']),
      field('Domain', ['Adult', 'Food', 'General', 'General (compact)', 'Landmarks', 'Landmarks (compact)', 'Retail', 'Retail (compact)'], ['General (compact)']),
    ],
  },
  'discussion-421547': {
    fingerprint: '83f71a985380071ddffe008b034629595feb3cfa0197f33856523bb3805f9aed',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['Yes']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['No']),
    ],
  },
  'discussion-421545': {
    fingerprint: '5a4b9a59c92c1a5d5c9ec945129323b9b6589dbdc16e272343797868661a3037',
    fields: [
      field('Knowledge grounding', ['Configure retrieval from approved data sources', 'Upload the policy documents directly to the agent', 'Embed the policy documents in the agent instructions'], ['Configure retrieval from approved data sources']),
      field('Memory', ['Use orchestration-managed session context', 'Enable agent memory that uses persistent storage', 'Retain preferences in client application state'], ['Enable agent memory that uses persistent storage']),
    ],
  },
  'discussion-421544': {
    fingerprint: '559978c795e5fd629b7dd60ad16327f46da94403ec67eb2191706fe44087c849',
    fields: [
      field('Connection category', ['AzureAIServices', 'AzureKeyVault', 'AzureOpenAI'], ['AzureKeyVault']),
      field('Authentication type shown in the exhibit', ['AccountKey', 'AccountManagedIdentity', 'ApiKey'], ['AccountManagedIdentity']),
    ],
  },
  'discussion-421541': {
    fingerprint: '5fe83408c3286107549a1341212289a1216301b8bc93e75253da0f0d046aa99a',
    fields: [
      field('HTTP 429', ['Increase tenant-wide quotas', 'Move large content to files and use file search', 'Use additional agent tools to reduce message size', 'Implement exponential backoff and jitter'], ['Implement exponential backoff and jitter']),
      field('HTTP 400 file-size exceeded', ['Increase quotas', 'Split oversized content into smaller files before uploading', 'Use file search without splitting'], ['Split oversized content into smaller files before uploading']),
    ],
  },
  'discussion-421540': {
    fingerprint: 'ae8878d6f674d091610cda4e50c58cdf21314e1a06a5909a1a89796766112edb',
    fields: [
      field('Capture nested operations', ['Hierarchical spans', 'KQL query filter', 'Sampling'], ['Hierarchical spans']),
      field('Record tool call arguments and results', ['Tool call attributes', 'Trace sampling policy'], ['Tool call attributes']),
    ],
  },
  'discussion-421539': {
    fingerprint: 'faf58fca77849b6a366b4a502565fa5551f661e6c92b98027a74a6f2519c0ae7',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
  'discussion-421538': {
    fingerprint: '8aaea95681cf46b3de375813aba1fc37330696485ebfb4ac0c4816588e4c2e94',
    fields: [
      field('Managed identity scope', ['Enable system-assigned identity at Foundry level', 'Enable system-assigned identity at project level', 'Create a service principal and store its secret'], ['Enable system-assigned identity at project level']),
      field('Key Vault authorization', ['Add API key to application settings', 'Add a Key Vault access policy', 'Assign Key Vault Secrets User role to the managed identity'], ['Assign Key Vault Secrets User role to the managed identity']),
    ],
  },
  'discussion-421532': {
    fingerprint: 'b3f1604cc2aa36e6775fb95d44d722a67e5578645bdfc6643106de4b1f8719f5',
    fields: [
      field('Field value type', ['string', 'array', 'number'], ['string']),
      field('Field method', ['extract', 'generate', 'classify'], ['generate']),
    ],
  },
  'discussion-421523': {
    fingerprint: '31f5bb73e8ad872d4431236e4a67d7485bbe623953d29b56541104679e5e6304',
    fields: [
      field('Memory scope', ['{{$conversationId}}', '{{$userId}}', '{{$user_id}}'], ['{{$userId}}']),
      field('Tools', ['[memory_tool]', '[memory_store_name]', 'MemorySearchTool("support_mem_store")'], ['[memory_tool]']),
    ],
  },
  'discussion-421517': {
    fingerprint: '740667624ad4473cb5488dac8edf26e3063757de2a1271bce477f31433ad3d6e',
    fields: [
      field('Measure query relevance and grounding', ['GPT similarity and F1 score', 'Groundedness and Relevance', 'Groundedness and ROUGE score'], ['Groundedness and Relevance']),
      field('Detect sensitive or proprietary material', ['Hateful and unfair content', 'Indirect attack', 'Protected material', 'Violent content'], ['Protected material']),
    ],
  },
  'discussion-424418': {
    fingerprint: '5fd9f023373f14e8053b42867899190a6c892546c9341b2cfcf3c6abf98e2b36',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
  'discussion-412443': {
    fingerprint: '96683fb810c634e1b9fca1268758bb46c6bc261a79836dace936f953aa660b3f',
    fields: [
      field('Approval step type', ['ask_question', 'basic_chat', 'data_transformation'], ['ask_question']),
      field('Refund condition', ['approval == "approved"', 'propose_refund.output != null', 'approval != "approved"'], ['approval == "approved"']),
    ],
  },
  'discussion-412481': {
    fingerprint: 'a49663afceb71d015d3aecdccaf82185b7eb939845cb659c5dad6ac150e1bd4a',
    fields: [
      field('Prompt shields action', ['Disable the shield', 'Set action to block', 'Set action to annotate'], ['Set action to block']),
      field('Additional mitigation', ['Enable Spotlighting', 'Create a custom blocklist', 'Use OCR to extract the image text first'], ['Enable Spotlighting']),
    ],
  },
  'discussion-412472': {
    fingerprint: '9e852856c08a8f875759deca64360e0184a70c342d736c72c515e0714e4178da',
    fields: [
      field('Authentication method', ['Personal access token (PAT)', 'User-assigned managed identity', 'Azure Login action using OIDC'], ['Azure Login action using OIDC']),
      field('When thresholds are not met', ['Lock the target branch', 'Send an alert', 'Fail the workflow'], ['Fail the workflow']),
    ],
  },
  'discussion-412469': {
    fingerprint: '172618f6443645e76661121c8e6ca41653a1b32bea537727366c590df4054b4a',
    fields: [
      field('Retain preferences across chats', ['Agent memory with persistent storage', 'Conversation history', 'Orchestration-managed session context'], ['Agent memory with persistent storage']),
      field('Ground in uploaded chat documents', ['Azure AI Search tool', 'Code interpreter tool', 'File search tool'], ['File search tool']),
    ],
  },
  'discussion-412464': {
    fingerprint: 'd17b415ffe3c19215172f62f4ab2127b3b5b78d717350004a0135d67f77185f3',
    fields: [
      field('Access up-to-date public websites', ['Code interpreter', 'Computer use', 'File search', 'Grounding with Bing Search', 'Microsoft Fabric'], ['Grounding with Bing Search']),
      field('Perform calculations', ['Code interpreter', 'Computer use', 'File search', 'Grounding with Bing Search', 'Microsoft Fabric'], ['Code interpreter']),
      field('Retrieve uploaded documents', ['Code interpreter', 'Computer use', 'File search', 'Grounding with Bing Search', 'Microsoft Fabric'], ['File search']),
    ],
  },
  'discussion-412462': {
    fingerprint: 'adfe78f9221fa05b614d2d2bdb704e3c745cc7740160262f1675f4007899975d',
    fields: [
      field('Function tool property', ['auto', 'required', 'response_format', 'tool_choice', 'tools', 'type'], ['tool_choice']),
      field('Tool choice value', ['auto', 'none', 'required'], ['required']),
    ],
  },
  'discussion-412452': {
    fingerprint: 'cc1fa9d59d2579f471ca0c7b05c7cbcc24e3097235fb72e444afcec2acbc29f7',
    fields: [
      field('Tool choice', ['auto', 'none', 'required'], ['required']),
      field('Tool authentication identity', ['Store API keys in prompts', 'Use shared project agent identity', 'Use a distinct agent identity bound to the client application'], ['Use a distinct agent identity bound to the client application']),
    ],
  },
  'discussion-412447': {
    fingerprint: '84218890cbc8fe94def1a3edda1368adc8cb0e7019d4cdcabff9f889570eba64',
    fields: [
      field('Unsupported responses', ['Groundedness evaluation metrics', 'Latency breakdown traces', 'Risk and safety metrics', 'Token usage analytics'], ['Groundedness evaluation metrics']),
      field('Policy violations', ['Groundedness evaluation metrics', 'Latency breakdown traces', 'Risk and safety metrics', 'Token usage analytics'], ['Risk and safety metrics']),
    ],
  },
  'discussion-436151': {
    fingerprint: 'cdb2dba0cb8d4de2b2016e7de875abe104faed3ad2a9277ad98558f19d959eb3',
    fields: [
      field('Statement 1', ['Yes', 'No'], ['No']),
      field('Statement 2', ['Yes', 'No'], ['Yes']),
      field('Statement 3', ['Yes', 'No'], ['Yes']),
    ],
  },
};

function attachImageChoices(question, catalog = reviewedImageChoices) {
  const entry = catalog[question.id];
  if (!entry || entry.fingerprint !== fingerprint(question)) return question;

  let letterIndex = 0;
  const gradeable = entry.gradeable !== false;
  const imageChoices = entry.fields.flatMap((field) => field.options.map((option) => {
    const letter = letterIndex < 26
      ? String.fromCharCode(65 + letterIndex++)
      : `A${String.fromCharCode(65 + letterIndex++ - 26)}`;
    return {
      letter,
      text: `${field.label}: ${option.text}`,
      correct: gradeable ? option.correct : false,
      images: [],
    };
  }));

  return JSON.stringify(question.imageChoices || null) === JSON.stringify(imageChoices)
    && question.imageChoicesGradeable === gradeable
    ? question
    : { ...question, imageChoices, imageChoicesGradeable: gradeable };
}

module.exports = { attachImageChoices, reviewedImageChoices };