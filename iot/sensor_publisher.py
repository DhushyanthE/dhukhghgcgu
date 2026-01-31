# sensor_publisher.py
import time, json, uuid, hashlib
from AWSIoTPythonSDK.MQTTLib import AWSIoTMQTTClient

CLIENT_ID   = "device-001"
ENDPOINT    = "xxxxxxxxxxxxx-ats.iot.us-east-1.amazonaws.com"
ROOT_CA     = "root-CA.crt"
PRIVATE_KEY = "private.key"
CERT_FILE   = "cert.pem"

# Enhanced security with device fingerprinting
def generate_device_fingerprint():
    """Generate a unique device fingerprint based on hardware identifiers"""
    try:
        # Try to get machine-specific identifiers (works on most Linux systems including Raspberry Pi)
        with open('/etc/machine-id', 'r') as f:
            machine_id = f.read().strip()
        
        # Add CPU info if available
        with open('/proc/cpuinfo', 'r') as f:
            cpu_info = f.read()
        
        # Create a hash of the combined identifiers
        fingerprint = hashlib.sha256((machine_id + cpu_info).encode()).hexdigest()
        return fingerprint
    except:
        # Fallback to a UUID if hardware identifiers aren't available
        return str(uuid.uuid4())

# Initialize MQTT client
mqtt = AWSIoTMQTTClient(CLIENT_ID)
mqtt.configureEndpoint(ENDPOINT, 8883)
mqtt.configureCredentials(ROOT_CA, PRIVATE_KEY, CERT_FILE)
mqtt.configureOfflinePublishQueueing(-1)  # Infinite offline queue
mqtt.configureDrainingFrequency(2)  # Draining: 2 Hz
mqtt.configureConnectDisconnectTimeout(10)  # 10 sec
mqtt.configureMQTTOperationTimeout(5)  # 5 sec

# Connect to AWS IoT
mqtt.connect()
print("Connected to AWS IoT Core")

# Device information
sensor_id = "device-001"
device_fingerprint = generate_device_fingerprint()
firmware_version = "1.0.3"
location = {"latitude": 37.7749, "longitude": -122.4194}  # Example: San Francisco

# Main loop
while True:
    try:
        # Generate sensor reading (simulated)
        temperature = 20 + 5 * (0.5 - time.time() % 1)
        humidity = 50 + 10 * (0.5 - (time.time() + 10) % 1)
        
        # Create data payload with enhanced metadata
        data = {
            "deviceId": sensor_id,
            "timestamp": int(time.time()),
            "readings": {
                "temperature": temperature,
                "humidity": humidity
            },
            "metadata": {
                "fingerprint": device_fingerprint,
                "firmwareVersion": firmware_version,
                "location": location,
                "batteryLevel": 85  # Simulated battery level
            }
        }
        
        # Add a simple signature (in a real implementation, use proper cryptographic signing)
        data_string = f"{data['deviceId']}-{data['timestamp']}-{data['readings']['temperature']}"
        data["signature"] = hashlib.sha256(data_string.encode()).hexdigest()
        
        # Publish to AWS IoT Core
        mqtt.publish(f"devices/{sensor_id}/data", json.dumps(data), 1)
        print(f"Published: {json.dumps(data)}")
        
        # Sleep for 5 seconds
        time.sleep(5)
    except Exception as e:
        print(f"Error in main loop: {e}")
        time.sleep(5)  # Wait before retrying
