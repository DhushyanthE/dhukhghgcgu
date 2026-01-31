// ingestSensorData/index.js
const AWS = require('aws-sdk');
const ddb = new AWS.DynamoDB.DocumentClient();
const sns = new AWS.SNS();
const crypto = require('crypto');

// Verify device signature (basic implementation)
function verifySignature(data) {
  const { deviceId, timestamp, readings, signature } = data;
  if (!signature) return false;
  
  const dataString = `${deviceId}-${timestamp}-${readings.temperature}`;
  const expectedSignature = crypto.createHash('sha256').update(dataString).digest('hex');
  
  return signature === expectedSignature;
}

exports.handler = async event => {
  try {
    // Parse payload from base64 if needed
    const payload = typeof event.payload === 'string' 
      ? JSON.parse(Buffer.from(event.payload, 'base64').toString())
      : event;
    
    const { deviceId, timestamp, readings, metadata, signature } = payload;
    
    // Basic validation
    if (!deviceId || !timestamp || !readings) {
      console.error('Invalid payload structure:', payload);
      return { statusCode: 400, body: 'Invalid payload structure' };
    }
    
    // Verify signature if present
    if (signature && !verifySignature(payload)) {
      console.warn(`Invalid signature for device ${deviceId}`);
      // Still process but mark as unverified
      payload.verified = false;
    } else {
      payload.verified = true;
    }
    
    // Add processing metadata
    const processedPayload = {
      ...payload,
      processingTimestamp: Date.now(),
      processingRegion: process.env.AWS_REGION
    };
    
    // 1) Write raw data to DynamoDB
    await ddb.put({
      TableName: process.env.TABLE_NAME,
      Item: {
        deviceId,
        timestamp,
        temperature: readings.temperature,
        humidity: readings.humidity || null,
        metadata: metadata || {},
        verified: payload.verified,
        processingTimestamp: processedPayload.processingTimestamp
      }
    }).promise();
    
    // 2) Publish to SNS for standard processing
    await sns.publish({
      TopicArn: process.env.SNS_TOPIC_ARN,
      Message: JSON.stringify(processedPayload)
    }).promise();
    
    // 3) Publish to quantum enhancement topic if enabled
    if (process.env.QUANTUM_ENABLED === 'true' && process.env.QUANTUM_SNS_TOPIC_ARN) {
      await sns.publish({
        TopicArn: process.env.QUANTUM_SNS_TOPIC_ARN,
        Message: JSON.stringify(processedPayload)
      }).promise();
    }
    
    return { 
      statusCode: 200,
      body: JSON.stringify({ 
        message: 'Data ingested successfully',
        deviceId,
        timestamp
      })
    };
  } catch (error) {
    console.error('Error processing sensor data:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Error processing sensor data' })
    };
  }
};
