// Test Workflow System
const http = require('http');
const https = require('https');

// Simple HTTP request function
function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const requestOptions = {
            hostname: urlObj.hostname,
            port: urlObj.port,
            path: urlObj.pathname + urlObj.search,
            method: options.method || 'GET',
            headers: options.headers || {}
        };

        const req = http.request(requestOptions, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve({ data: jsonData, status: res.statusCode });
                } catch (e) {
                    resolve({ data, status: res.statusCode });
                }
            });
        });

        req.on('error', reject);

        if (options.data) {
            req.write(JSON.stringify(options.data));
        }

        req.end();
    });
}

async function testWorkflowSystem() {
    console.log('🧪 Testing Kontour Coin Workflow System...\n');
    
    try {
        // Test 1: Check workflow orchestrator health
        console.log('1. Testing Workflow Orchestrator Health...');
        const healthResponse = await makeRequest('http://localhost:8000/health');
        console.log('✅ Health Check:', healthResponse.data);
        console.log('');

        // Test 2: Get workflow templates
        console.log('2. Testing Workflow Templates...');
        const templatesResponse = await makeRequest('http://localhost:8000/api/workflows/templates');
        console.log('✅ Templates loaded:', templatesResponse.data.total);
        templatesResponse.data.templates.forEach(template => {
            console.log(`   - ${template.name} (${template.steps.length} steps)`);
        });
        console.log('');
        
        // Test 3: Create a workflow
        console.log('3. Testing Workflow Creation...');
        const createData = {
            templateId: 'auto-trading',
            name: 'Test Auto Trading Workflow',
            parameters: {
                amount: '500',
                risk: 'low',
                tradingPair: 'BTC/USDC'
            }
        };
        
        const createResponse = await makeRequest('http://localhost:8000/api/workflows/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            data: createData
        });
        console.log('✅ Workflow created:', createResponse.data.workflow.id);
        const workflowId = createResponse.data.workflow.id;
        console.log('');

        // Test 4: Execute the workflow
        console.log('4. Testing Workflow Execution...');
        const executeResponse = await makeRequest(`http://localhost:8000/api/workflows/${workflowId}/execute`, {
            method: 'POST'
        });
        console.log('✅ Workflow execution started:', executeResponse.data.status);
        console.log('');
        
        // Test 5: Monitor workflow progress
        console.log('5. Monitoring Workflow Progress...');
        let completed = false;
        let attempts = 0;
        const maxAttempts = 30; // 30 seconds max
        
        while (!completed && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts++;
            
            const statusResponse = await makeRequest(`http://localhost:8000/api/workflows/${workflowId}`);
            const workflow = statusResponse.data.workflow;
            
            console.log(`   Progress: ${workflow.progress}% - Status: ${workflow.status}`);
            
            if (workflow.status === 'completed' || workflow.status === 'failed') {
                completed = true;
                console.log('✅ Workflow finished with status:', workflow.status);
                
                // Show step details
                console.log('   Steps executed:');
                workflow.steps.forEach((step, index) => {
                    console.log(`   ${index + 1}. ${step.name}: ${step.status}`);
                });
            }
        }
        
        if (!completed) {
            console.log('⚠️ Workflow still running after 30 seconds');
        }
        
        console.log('');
        
        // Test 6: List all workflows
        console.log('6. Testing Workflow Listing...');
        const listResponse = await makeRequest('http://localhost:8000/api/workflows');
        console.log('✅ Total workflows:', listResponse.data.total);
        console.log('');

        // Test 7: Test other services integration
        console.log('7. Testing Service Integration...');

        // Test wallet service
        try {
            const walletResponse = await makeRequest('http://localhost:3001/health');
            console.log('✅ Wallet Service:', walletResponse.data.status);
        } catch (error) {
            console.log('❌ Wallet Service: Not available');
        }

        // Test real-time service
        try {
            const realtimeResponse = await makeRequest('http://localhost:8035/health');
            console.log('✅ Real-time Service:', realtimeResponse.data.status);
        } catch (error) {
            console.log('❌ Real-time Service: Not available');
        }

        // Test website
        try {
            const websiteResponse = await makeRequest('http://localhost:3005/health');
            console.log('✅ Website:', websiteResponse.data.status);
        } catch (error) {
            console.log('❌ Website: Not available');
        }
        
        console.log('\n🎉 Workflow System Test Complete!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

// Run the test
testWorkflowSystem();
